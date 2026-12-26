// Films the app in its practice shop: one sharp picture for every moment, and
// where the buttons are, in out/film/. The shop in it is invented.
//
//   node film.mjs [http://localhost:5173]      the web app, started with vite
import { mkdirSync, writeFileSync } from 'node:fs';
import { openPage, sleep } from './chrome.mjs';

const APP = process.argv[2] ?? 'http://localhost:5173';
const OUT = `${import.meta.dirname}/out/film`;
mkdirSync(OUT, { recursive: true });

const id = (name) => `[data-reference-id="${name}"]`;

// Without it, a change to the app's code loads the page again halfway.
const NO_LIVE_UPDATES = `window.WebSocket = class extends EventTarget {
    send() {}
    close() {}
};`;

async function openShop(prefix, size) {
    const page = await openPage(`${APP}/practice.html#/billing`, {
        ...size,
        before: NO_LIVE_UPDATES,
    });
    const shots = {};
    let marks = {};
    let width = size.width;

    /** The visible element for a selector, or the button or link with a text. */
    const find = (what) => `(() => {
        const what = ${JSON.stringify(what)};
        const all = what.startsWith('text=')
            ? [...document.querySelectorAll('button, a, [role=radio], [role=tab], label')]
                  .filter((each) => each.textContent.trim().startsWith(what.slice(5)))
            : [...document.querySelectorAll(what)];
        return all.find((each) => each.checkVisibility({ visibilityProperty: true })
            && each.getClientRects().length > 0);
    })()`;

    const shop = {
        page,
        /** Remembers where something is, for the pointer and the camera. */
        async mark(name, what = name) {
            await page.waitFor(find(what), what);
            marks[name] = await page.run(`(() => {
                const box = ${find(what)}.getBoundingClientRect();
                return [box.x, box.y, box.width, box.height].map(
                    (length) => Math.round((length * ${size.width}) / ${width}));
            })()`);
        },
        async shot(name) {
            await sleep(450);
            const file = `${prefix}-${name}.png`;
            writeFileSync(`${OUT}/${file}`, await page.picture());
            shots[`${prefix}-${name}`] = { file, ...size, marks };
            marks = {};
        },
        /** Another window width with the same shape, in the same picture size. */
        async resize(to) {
            width = to;
            await page.send('Emulation.setDeviceMetricsOverride', {
                width,
                height: Math.round((width * size.height) / size.width),
                deviceScaleFactor: (size.scale * size.width) / width,
                mobile: false,
            });
            await sleep(400);
        },
        async press(what) {
            await page.waitFor(find(what), what);
            await page.run(`${find(what)}.click()`);
            await sleep(350);
        },
        async type(what, text) {
            await page.waitFor(find(what), what);
            await page.run(`(() => { const field = ${find(what)}; field.focus(); field.select(); })()`);
            await page.send('Input.insertText', { text });
            await sleep(450);
        },
        async enter() {
            for (const type of ['keyDown', 'keyUp'])
                await page.send('Input.dispatchKeyEvent', {
                    type,
                    key: 'Enter',
                    code: 'Enter',
                    windowsVirtualKeyCode: 13,
                    text: type === 'keyDown' ? '\r' : undefined,
                });
            await sleep(500);
        },
        shots,
    };
    await page.waitFor(find(id('product-GRO-101')), 'the products');
    await page.run('document.fonts.ready.then(() => true)');
    return shop;
}

async function filmComputer() {
    const shop = await openShop('pc', { width: 1440, height: 810, scale: 8 / 3 });
    const { mark, shot, press, type, page } = shop;
    const scanBox = 'input[placeholder^="Scan barcode"]';
    try {
        // A bill: by typing, then with the scanner.
        await mark('search', id('product-search'));
        await shot('empty');
        await type(id('product-search'), 'ri');
        await shot('typed-1');
        await type(id('product-search'), 'rice');
        await mark('product', id('product-GRO-101'));
        await shot('typed-2');
        await press(id('product-GRO-101'));
        await mark('add-one', id('add-one-GRO-101'));
        await shot('added');
        await press(id('add-one-GRO-101'));
        await mark('scan', scanBox);
        await shot('two');
        await type(id('product-search'), '');
        await type(scanBox, 'GRO-104');
        await shot('scanning');
        await shop.enter();
        await page.waitFor(`document.querySelector('${id('add-one-GRO-104')}')`);
        await mark('upi', 'text=UPI');
        await mark('split', 'text=Split');
        await mark('note', id('cash-1500'));
        await shot('scanned');

        // The payment.
        await press(id('cash-1500'));
        await mark('create', id('create-invoice'));
        await shot('change');
        await press(id('create-invoice'));
        await mark('finished', id('finished-sale'));
        await mark('dismiss', id('dismiss-sale'));
        await shot('finished');

        // A sale while the internet is away.
        await press(id('dismiss-sale'));
        await page.run('navigator.onLine = false');
        await press(id('product-GRO-103'));
        await press(id('product-BEV-101'));
        await mark('create', id('create-invoice'));
        await shot('offline-bill');
        await press(id('create-invoice'));
        await mark('waiting', '.offline-sales');
        await mark('send', 'text=Send now');
        await shot('offline-waiting');
        await page.run('navigator.onLine = true');
        await press('text=Send now');
        await page.waitFor(`!document.querySelector('.offline-sales')`);
        await press('text=Dismiss');
        await shot('offline-sent');

        // A bill to pay later.
        await press(id('product-GRO-102'));
        await type(id('customer-phone'), '5550012345');
        await mark('later', 'text=Pay later');
        await shot('meena');
        await press('text=Pay later');
        await mark('create', id('create-invoice'));
        await shot('later');
        await press(id('create-invoice'));
        await page.waitFor(`document.querySelector('${id('finished-sale')}')`);
        await press(id('dismiss-sale'));

        await press('text=Customers');
        // A smaller window, so that the tables are easy to read in a video.
        await shop.resize(1080);
        await shot('customers');

        await press('text=Inventory');
        await shop.resize(900);
        // The names stay in place while the table moves to the stock.
        const showStock = `document.querySelectorAll('.screen:not(.screen-behind) *')
            .forEach((each) => (each.scrollLeft = 9999))`;
        await page.run(showStock);
        await mark('low', 'text=Low or out');
        await shot('stock');
        await press('text=Low or out');
        await page.run(showStock);
        await shot('stock-low');
        await shop.resize(1440);

        await press('text=Labels');
        await mark('all', 'text=Add all');
        await shot('labels');
        await press('text=Add all');
        await sleep(600);
        await shot('labels-ready');
    } finally {
        await page.close();
    }
    return shop.shots;
}

async function filmSmall(prefix, size) {
    const shop = await openShop(prefix, size);
    const { shot, press, page } = shop;
    try {
        await press(id('product-GRO-101'));
        await press(id('product-GRO-104'));
        await page.run('window.scrollTo(0, 0)');
        await shot('en');
        // Only the development server can hand out one file of the app.
        await page.run(
            `import('/src/shared/i18n/index.ts').then((words) => words.setLanguage('ta'))`
        );
        await sleep(800);
        await page.run('document.fonts.ready.then(() => true)');
        await shot('ta');
    } finally {
        await page.close();
    }
    return shop.shots;
}

const films = await Promise.all([
    filmComputer(),
    filmSmall('laptop', { width: 1280, height: 800, scale: 2 }),
    filmSmall('tablet', { width: 820, height: 1093, scale: 2 }),
    filmSmall('phone', { width: 390, height: 844, scale: 3 }),
]);
const shots = Object.assign({}, ...films);
// A script and not JSON, because the page opens it from the disk.
writeFileSync(`${OUT}/shots.js`, `window.SHOTS = ${JSON.stringify(shots, null, 1)};\n`);
console.log(`${Object.keys(shots).length} pictures in ${OUT}`);
