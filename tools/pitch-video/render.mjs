// Makes the video out of the pictures and voices: out/ledgerpop-<lang>.mp4
//
//   node render.mjs en                 the whole video
//   node render.mjs en --look 8        one check sheet, a picture every 8/10 s
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { openPage } from './chrome.mjs';

const FPS = 30;
const BROWSERS = 5;
const here = import.meta.dirname;
const [lang = 'en', look, tenths] = process.argv.slice(2);
const { scenes } = JSON.parse(readFileSync(`${here}/script.json`, 'utf8'));
const voiceFile = (id) => `${here}/out/voice/${lang}/${id}.wav`;

const voices = Object.fromEntries(
    scenes.map(({ id }) => [
        id,
        // A guess, to look at the pictures before the voice is made.
        look && !existsSync(voiceFile(id))
            ? 5
            : Number(
                  execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voiceFile(id)])
              ),
    ])
);

async function openStage(width = 1920) {
    const page = await openPage(pathToFileURL(`${here}/stage.html`).href, {
        width: 1920,
        height: 1080,
        scale: width / 1920,
    });
    await page.waitFor('window.start');
    const plan = await page.run(`start(${JSON.stringify(scenes)}, '${lang}', ${JSON.stringify(voices)})`);
    return { page, plan };
}

async function drawFrames(times, folder, width) {
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    let next = 0;
    let plan;
    await Promise.all(
        Array.from({ length: BROWSERS }, async () => {
            const stage = await openStage(width);
            plan = stage.plan;
            const all = times(plan);
            try {
                while (next < all.length) {
                    const frame = next++;
                    await stage.page.run(`draw(${all[frame]})`);
                    writeFileSync(`${folder}/${String(frame).padStart(5, '0')}.jpg`, await stage.page.picture(95));
                }
            } finally {
                await stage.page.close();
            }
        })
    );
    return plan;
}

const lengthOf = (plan) => plan.at(-1).from + plan.at(-1).length;
const every = (step) => (plan) =>
    Array.from({ length: Math.floor(lengthOf(plan) / step) }, (_, index) => (index * step).toFixed(4));

function ffmpeg(...args) {
    return new Promise((done, fail) =>
        spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' }).on('exit', (code) =>
            code ? fail(Error(`ffmpeg stopped with ${code}`)) : done()
        )
    );
}

if (look) {
    const folder = `${here}/out/look-${lang}`;
    await drawFrames(every(Number(tenths ?? 10) / 10), folder, 640);
    await ffmpeg('-i', `${folder}/%05d.jpg`, '-vf', 'tile=4x8:padding=6', '-frames:v', '3', `${here}/out/look-${lang}-%d.png`);
} else {
    const folder = `${here}/out/frames-${lang}`;
    const plan = await drawFrames(every(1 / FPS), folder);
    const video = `${here}/out/ledgerpop-${lang}.mp4`;
    const delays = plan.map(({ voiceAt }, index) => `[${index + 1}]aresample=48000,adelay=${Math.round(voiceAt * 1000)}[v${index}]`);
    const inputs = plan.flatMap(({ id }) => ['-i', voiceFile(id)]);
    await ffmpeg(
        '-framerate', String(FPS), '-i', `${folder}/%05d.jpg`, ...inputs,
        '-filter_complex',
        // The usual loudness of videos on the web.
        `${delays.join(';')};${plan.map((_, index) => `[v${index}]`).join('')}amix=${plan.length}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,apad,aresample=48000[a]`,
        '-map', '0:v', '-map', '[a]', '-t', String(lengthOf(plan)),
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
        '-c:a', 'aac', '-b:a', '160k', '-ac', '2', '-movflags', '+faststart', video
    );
    rmSync(folder, { recursive: true });
    console.log(`${video}: ${lengthOf(plan).toFixed(1)} seconds`);
}
