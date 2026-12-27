// Reads the logs Claude Code already keeps on this computer and writes one HTML page.
// It makes no network or model calls, so running it uses no tokens.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const SELF = fileURLToPath(import.meta.url);
const HERE = path.dirname(SELF);
const CACHE_VERSION = 3;

/** Reads the complete lines of a log from `offset`. Records are keyed by request. */
function readLog(job) {
  const { file, offset } = job;
  const fd = fs.openSync(file, 'r');
  const chunk = Buffer.allocUnsafe(8 << 20);
  let carry = [];
  let pos = offset;
  let done = offset;
  try {
    for (let n; (n = fs.readSync(fd, chunk, 0, chunk.length, pos)) > 0; pos += n) {
      let start = 0;
      for (let nl; (nl = chunk.indexOf(10, start)) !== -1 && nl < n; start = nl + 1) {
        let line = chunk.subarray(start, nl);
        if (carry.length) { line = Buffer.concat([...carry, line]); carry = []; }
        done = pos + nl + 1;
        readLine(line, job);
      }
      if (start < n) carry.push(Buffer.from(chunk.subarray(start, n)));
    }
  } finally { fs.closeSync(fd); }
  return done;
}

function readLine(line, job) {
  const { recs, titles, cwds, owners } = job;
  const isUsage = line.includes('"usage":{') && line.includes('"type":"assistant"');
  const isTitle = !isUsage && line.length < 5000 && (line.includes('"type":"ai-title"') || line.includes('"type":"custom-title"'));
  const isOwner = !isUsage && !isTitle && line.length < 5000 && line.includes('"type":"session-owner"');
  if (!isUsage && !isTitle && !isOwner) return;
  let o;
  try { o = JSON.parse(line.toString('utf8')); } catch { return; }
  if (o.type === 'session-owner') { job.owner = owners[o.sessionId] = o.accountUuid; return; }
  if (o.type === 'custom-title') { titles[o.sessionId] = { t: o.customTitle, own: true }; return; }
  if (o.type === 'ai-title') { if (!titles[o.sessionId]?.own) titles[o.sessionId] = { t: o.aiTitle }; return; }
  const u = o.message?.usage;
  if (o.type !== 'assistant' || !u || o.message.model === '<synthetic>') return;
  if (o.cwd) cwds[o.cwd] = (cwds[o.cwd] || 0) + 1;
  const write = u.cache_creation_input_tokens || 0;
  const w1h = u.cache_creation?.ephemeral_1h_input_tokens || 0;
  const tokens = [u.input_tokens || 0, Math.max(0, write - w1h), w1h, u.cache_read_input_tokens || 0,
    u.output_tokens || 0, u.server_tool_use?.web_search_requests || 0];
  // One request is logged once per content block, so keep the highest count and never add them.
  const key = `${o.message.id}|${o.requestId || ''}`;
  const old = recs[key];
  if (old) { old.k = old.k.map((v, i) => Math.max(v, tokens[i])); return; }
  recs[key] = { t: Date.parse(o.timestamp), m: o.message.model, s: o.sessionId, u: job.owner, x: o.forkedFrom ? 1 : 0, a: o.isSidechain ? 1 : 0,
    f: u.speed === 'fast' ? 1 : 0, g: u.inference_geo === 'us' ? 1 : 0, k: tokens };
}

if (!isMainThread) {
  for (const job of workerData) {
    try { job.offset = readLog(job); } catch (e) { job.error = e.message; }
    parentPort.postMessage(job);
  }
} else {
  await main();
}

function findLogs(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) findLogs(p, out);
    else if (e.name.endsWith('.jsonl')) out.push(p);
  }
  return out;
}

/** Every Claude Code folder on this computer: .claude, plus any other such as .claude-vscode. */
function findConfigDirs() {
  const home = os.homedir();
  const dirs = fs.readdirSync(home).filter((n) => n.startsWith('.claude')).map((n) => path.join(home, n));
  if (process.env.CLAUDE_CONFIG_DIR) dirs.push(path.resolve(process.env.CLAUDE_CONFIG_DIR));
  return [...new Set(dirs)].filter((d) => fs.existsSync(path.join(d, 'projects')));
}

/** Saves the name of each signed-in account, so it is still known after a sign-out. */
function readAccounts(dirs, accounts) {
  for (const f of [path.join(os.homedir(), '.claude.json'), ...dirs.map((d) => path.join(d, '.claude.json'))]) {
    let a;
    try { a = JSON.parse(fs.readFileSync(f, 'utf8')).oauthAccount; } catch { continue; }
    if (!a?.accountUuid) continue;
    const plan = (a.organizationType || '').replace(/^claude_/, '');
    accounts[a.accountUuid] = a.emailAddress + (plan ? ` (${plan[0].toUpperCase()}${plan.slice(1)})` : '');
  }
}

async function main() {
  const began = Date.now();
  const dirs = findConfigDirs();
  const dataDir = path.join(HERE, 'data');
  const cacheFile = path.join(dataDir, 'cache.json');
  fs.mkdirSync(dataDir, { recursive: true });

  let cache = { version: CACHE_VERSION, files: {}, accounts: {} };
  if (fs.existsSync(cacheFile)) {
    const saved = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
    if (saved.version === CACHE_VERSION) cache = saved;
    // After a format change, read the logs again but keep the ones that no longer exist.
    else for (const [f, c] of Object.entries(saved.files)) if (!fs.existsSync(f)) cache.files[f] = { owners: {}, ...c };
  }

  readAccounts(dirs, cache.accounts);

  // Logs that Claude Code has since deleted stay in the cache, so history is kept.
  const jobs = [];
  for (const file of dirs.flatMap((d) => findLogs(path.join(d, 'projects')))) {
    const st = fs.statSync(file);
    const c = cache.files[file];
    if (c && c.size === st.size && c.mtime === st.mtimeMs) continue;
    const grew = c && st.size > c.size;
    jobs.push({ file, size: st.size, mtime: st.mtimeMs, offset: grew ? c.offset : 0,
      recs: c?.recs || {}, titles: c?.titles || {}, owners: c?.owners || {}, owner: grew ? c.owner : undefined, cwds: grew ? c.cwds : {} });
  }
  const failed = [];
  if (jobs.length) {
    const count = Math.min(6, Math.max(1, os.cpus().length - 2), jobs.length);
    const groups = Array.from({ length: count }, () => ({ bytes: 0, jobs: [] }));
    for (const j of jobs.sort((a, b) => (b.size - b.offset) - (a.size - a.offset))) {
      const g = groups.reduce((x, y) => (y.bytes < x.bytes ? y : x));
      g.jobs.push(j); g.bytes += j.size - j.offset;
    }
    console.log(`Reading ${jobs.length} new or changed logs...`);
    await Promise.all(groups.map((g) => new Promise((ok, no) => {
      const w = new Worker(SELF, { workerData: g.jobs });
      w.on('message', ({ file, error, ...rest }) => { if (error) failed.push(`${file}: ${error}`); else cache.files[file] = rest; });
      w.on('error', no);
      w.on('exit', (code) => (code ? no(new Error(`Worker stopped with code ${code}`)) : ok()));
    })));
  }
  if (failed.length) console.warn(`Could not read ${failed.length} logs:\n${failed.join('\n')}`);

  // With --monthly, only the first run of each month opens the page.
  const month = new Date().toLocaleDateString('en-CA').slice(0, 7);
  const monthly = process.argv.includes('--monthly');
  const open = !process.argv.includes('--no-open') && !(monthly && cache.openedMonth === month);
  if (monthly && open) cache.openedMonth = month;
  fs.writeFileSync(`${cacheFile}.tmp`, JSON.stringify(cache));
  fs.renameSync(`${cacheFile}.tmp`, cacheFile);

  const data = summarize(cache);
  const html = fs.readFileSync(path.join(HERE, 'template.html'), 'utf8')
    .replace('/*DATA*/null', () => JSON.stringify(data).replace(/</g, '\\u003c'));
  const out = path.join(dataDir, 'dashboard.html');
  fs.writeFileSync(out, html);
  console.log(`${data.requests.toLocaleString()} requests, $${data.total.toFixed(2)} at API prices, ${((Date.now() - began) / 1000).toFixed(1)}s\n${out}`);
  if (data.unpriced.length) console.warn(`No price for: ${data.unpriced.join(', ')}. Add them to prices.json.`);
  if (open) {
    const [cmd, args] = process.platform === 'win32' ? ['explorer.exe', [out]]
      : [process.platform === 'darwin' ? 'open' : 'xdg-open', [out]];
    spawn(cmd, args, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref();
  }
}

function summarize({ files, accounts }) {
  const prices = JSON.parse(fs.readFileSync(path.join(HERE, 'prices.json'), 'utf8'));
  const seen = new Set();
  const rows = new Map();
  const sessions = {};
  const titles = {};
  const names = {};
  const owners = {};
  const unpriced = new Set();
  let total = 0;

  const entries = Object.entries(files).map(([file, c]) => {
    const folder = file.split(`${path.sep}projects${path.sep}`)[1].split(path.sep)[0];
    const recs = Object.entries(c.recs);
    return { folder, id: folder.toLowerCase(), c, recs, first: recs.reduce((m, [, r]) => Math.min(m, r.t), Infinity) };
  }).sort((a, b) => a.first - b.first);

  // A project folder is its path with symbols turned into dashes. Match it back to the real path.
  for (const { folder, id, c } of entries) {
    Object.assign(owners, c.owners);
    names[id] ??= { label: folder, exact: false };
    for (const cwd of Object.keys(c.cwds)) {
      if (!names[id].exact && cwd.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase() === id) names[id] = { label: cwd, exact: true };
    }
    for (const [s, t] of Object.entries(c.titles)) if (!titles[s]?.own) titles[s] = t;
  }

  // A forked session copies earlier requests, maybe into another account. Count the originals first.
  for (const copies of [0, 1]) for (const { id, recs } of entries) {
    for (const [key, r] of recs) {
      if ((r.x || 0) !== copies || seen.has(key)) continue;
      seen.add(key);
      const model = r.m.replace(/\[.*\]$/, '').replace(/-\d{8}$/, '');
      const [input, w5, w1, read, output, web] = r.k;
      const long = prices.longPrompt[model];
      let p = prices.models[model];
      if (long && input + w5 + w1 + read > long.over) p = long.prices;
      if (!p) { unpriced.add(model); p = [0, 0, 0, 0, 0]; }
      const x = (r.f ? prices.fastMultiplier : 1) * (r.g ? prices.usOnlyMultiplier : 1) / 1e6;
      const cost = [input * p[0] * x, (w5 * p[1] + w1 * p[2]) * x, read * p[3] * x, output * p[4] * x, web * prices.webSearchPer1000 / 1000];
      total += cost.reduce((a, b) => a + b);
      sessions[r.s] ??= { p: id };
      const d = new Date(r.t);
      const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      // Subagent logs do not name the account, so use the one from their session.
      const user = r.u || owners[r.s] || '';
      const k = [day, r.s, model, r.a, user].join('|');
      let row = rows.get(k);
      if (!row) rows.set(k, row = { d: day, s: r.s, m: model, a: r.a, u: user, n: 0, k: [0, 0, 0, 0], c: [0, 0, 0, 0, 0] });
      row.n++;
      [input, w5 + w1, read, output].forEach((v, i) => { row.k[i] += v; });
      cost.forEach((v, i) => { row.c[i] += v; });
    }
  }
  for (const s in sessions) sessions[s].t = titles[s]?.t || '';
  const round = (v) => Math.round(v * 1e6) / 1e6;
  return { made: Date.now(), total, requests: seen.size, unpriced: [...unpriced], checked: prices.checked,
    accounts,
    projects: Object.fromEntries(Object.entries(names).map(([k, v]) => [k, v.label])),
    sessions, rows: [...rows.values()].map((r) => ({ ...r, c: r.c.map(round) })) };
}
