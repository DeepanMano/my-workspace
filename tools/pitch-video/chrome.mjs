// Drives a hidden Chrome through its debugging port.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME =
    process.env.CHROME ??
    'C:/Program Files/Google/Chrome/Application/chrome.exe';

export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

export async function openPage(url, { width, height, scale = 1, before }) {
    const profile = mkdtempSync(join(tmpdir(), 'pitch-video-'));
    const chrome = spawn(
        CHROME,
        [
            '--headless=new',
            '--remote-debugging-port=0',
            `--user-data-dir=${profile}`,
            '--no-first-run',
            '--hide-scrollbars',
            '--allow-file-access-from-files',
            'about:blank',
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] }
    );
    const port = await new Promise((done, fail) => {
        let said = '';
        chrome.stderr.on('data', (data) => {
            said += data;
            const found = said.match(/127\.0\.0\.1:(\d+)/);
            if (found) done(found[1]);
        });
        chrome.on('exit', () => fail(Error(`Chrome stopped: ${said}`)));
    });
    const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const socket = new WebSocket(
        pages.find(({ type }) => type === 'page').webSocketDebuggerUrl
    );
    await new Promise((done) => (socket.onopen = done));

    const waiting = new Map();
    let last = 0;
    socket.onmessage = ({ data }) => {
        const { id, result, error } = JSON.parse(data);
        if (!id) return;
        const { done, fail } = waiting.get(id);
        waiting.delete(id);
        if (error) fail(Error(error.message));
        else done(result);
    };
    const send = (method, params = {}) =>
        new Promise((done, fail) => {
            waiting.set(++last, { done, fail });
            socket.send(JSON.stringify({ id: last, method, params }));
        });

    const run = async (expression) => {
        const { result, exceptionDetails } = await send('Runtime.evaluate', {
            expression,
            awaitPromise: true,
            returnByValue: true,
        });
        if (exceptionDetails)
            throw Error(exceptionDetails.exception?.description);
        return result.value;
    };
    const waitFor = async (expression, what = expression) => {
        for (let tries = 0; tries < 60; tries++) {
            // Only true or false comes back: a page element cannot be sent.
            if (await run(`Boolean(${expression})`).catch(() => false)) return;
            await sleep(200);
        }
        throw Error(`Not on the page: ${what}`);
    };

    await send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: scale,
        mobile: false,
    });
    await send('Page.enable');
    // Runs in the page before any script of its own.
    if (before)
        await send('Page.addScriptToEvaluateOnNewDocument', { source: before });
    await send('Page.navigate', { url });

    return {
        send,
        run,
        waitFor,
        /** A JPEG when `quality` is given, else a PNG. */
        async picture(quality) {
            const { data } = await send('Page.captureScreenshot', {
                format: quality ? 'jpeg' : 'png',
                quality,
                optimizeForSpeed: !quality,
            });
            return Buffer.from(data, 'base64');
        },
        async close() {
            const stopped = new Promise((done) => chrome.once('exit', done));
            await send('Browser.close').catch(() => chrome.kill());
            await stopped;
            rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
        },
    };
}
