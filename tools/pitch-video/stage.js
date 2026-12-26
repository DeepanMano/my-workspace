// The whole video as a drawing: draw(seconds) shows the picture of that moment.
// render.mjs calls start() with the words and how long every line is spoken.

/** Time before and after the voice in every scene, in seconds. */
const LEAD = 0.35;
const TAIL = 0.45;
const CLOSE_TAIL = 2.2;
const FADE = 0.3;

const FULL = [0, 0, 1440, 810];
const BILL = [340, 90, 1100, 619];
const TOTAL = [950, 80, 490, 276];
const PAYMENT = [960, 435, 480, 270];

/*
 * What happens in the app. `at` is a part of the spoken time, 0 to 1.
 * shots: which picture is shown. look: the part of the screen to come closer to.
 * point: where the pointer goes, as a mark on a picture; press: it clicks there.
 */
const APP_SCENES = {
    bill: {
        shots: [[0, 'pc-empty'], [0.14, 'pc-typed-1'], [0.21, 'pc-typed-2'], [0.38, 'pc-added'], [0.48, 'pc-two'], [0.6, 'pc-scanning'], [0.68, 'pc-scanned']],
        look: [[0, [0, 60, 960, 540]], [0.3, [0, 60, 1130, 636]], [0.52, [390, 40, 1050, 590]], [0.74, TOTAL]],
        point: [[0, 'pc-empty', 'search', true], [0.27, 'pc-typed-2', 'product', true], [0.41, 'pc-added', 'add-one', true], [0.52, 'pc-two', 'scan', true]],
        // The scanner does the rest.
        hidePointer: 0.62,
    },
    pay: {
        shots: [[0, 'pc-scanned'], [0.44, 'pc-change'], [0.6, 'pc-finished']],
        look: [[0, PAYMENT], [0.6, [0, 40, 860, 484]], [0.82, [580, 40, 860, 484]]],
        point: [[0.02, 'pc-scanned', 'upi'], [0.33, 'pc-scanned', 'note', true], [0.49, 'pc-change', 'create', true]],
        hidePointer: 0.6,
    },
    offline: {
        shots: [[0, 'pc-offline-bill'], [0.3, 'pc-offline-waiting'], [0.84, 'pc-offline-sent']],
        look: [[0, BILL], [0.32, [0, 40, 1000, 563]], [0.66, [440, 40, 1000, 563]]],
        point: [[0, 'pc-offline-bill', 'create', true], [0.7, 'pc-offline-waiting', 'send', true]],
    },
    stock: {
        shots: [[0, 'pc-stock'], [0.6, 'pc-stock-low']],
        look: [[0, FULL]],
        point: [[0.48, 'pc-stock', 'low', true]],
    },
    labels: {
        shots: [[0, 'pc-labels'], [0.4, 'pc-labels-ready']],
        look: [[0, [0, 40, 900, 506]], [0.44, [420, 40, 1000, 563]]],
        point: [[0.12, 'pc-labels', 'all', true]],
        hidePointer: 0.55,
    },
    customers: {
        shots: [[0, 'pc-meena'], [0.24, 'pc-later'], [0.46, 'pc-customers']],
        look: [[0, [900, 312, 540, 304]], [0.46, [96, 0, 1040, 585]]],
        point: [[0.08, 'pc-meena', 'later', true], [0.33, 'pc-later', 'create', true]],
        hidePointer: 0.46,
    },
};

const LAYERS = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/></svg>`;
const LOGO = `<div class="logo"><span>${LAYERS(96)}</span>LedgerPop</div>`;
const POINTER = `<svg class="pointer" viewBox="0 0 24 24"><path d="M4 2l15.5 11.2-7 1L9 21z" fill="#1b151a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (value) => {
    const x = clamp(value);
    return x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
};
/** 0 before `from`, 1 after `from + length`, smooth between. */
const during = (t, from, length) => ease((t - from) / length);
const mix = (a, b, part) => a + (b - a) * part;

let scenes = [];

window.start = async (script, lang, voices) => {
    document.documentElement.lang = lang;
    let from = 0;
    scenes = script.map((scene, index) => {
        const last = index === script.length - 1;
        const length = LEAD + voices[scene.id] + (last ? CLOSE_TAIL : TAIL);
        const made = {
            id: scene.id,
            from,
            length,
            voice: voices[scene.id],
            words: scene[lang],
        };
        from += length;
        made.element = build(made);
        document.body.append(made.element);
        return made;
    });
    await Promise.all([...document.images].map((image) => image.decode()));
    await document.fonts.ready;
    return scenes.map(({ id, from, length }) => ({ id, from, length, voiceAt: from + LEAD }));
};

function build({ id, words }) {
    const element = document.createElement('section');
    const title = `<h2 class="${words.title.includes('\n') ? 'two' : ''}">${words.title}</h2>`;
    element.id = id;
    if (APP_SCENES[id]) {
        element.className = 'scene light app';
        element.innerHTML = `${title}<div class="window"><div class="camera">${APP_SCENES[id].shots
            .map(([, shot]) => `<img src="out/film/${SHOTS[shot].file}" alt="">`)
            .join('')}</div><div class="ring"></div>${POINTER}</div>`;
    } else if (id === 'hook') {
        element.className = 'scene dark';
        element.innerHTML = `${title}<div class="receipt">
            <p class="middle">PRACTICE STORES</p><p class="middle" style="font-size:22px;font-weight:400">Chennai</p><p class="rule"></p>
            <p><span>Basmati rice 5 kg</span></p><p><span>2 x 620.00</span><span>1,240.00</span></p>
            <p><span>Sunflower oil 1 L</span></p><p><span>1 x 148.00</span><span>148.00</span></p>
            <p class="rule"></p><p><span>CGST</span><span>33.05</span></p><p><span>SGST</span><span>33.05</span></p>
            <p class="rule"></p><p class="total"><span>TOTAL</span><span>1,388.00</span></p></div>`;
    } else if (id === 'anywhere') {
        element.className = 'scene light';
        element.innerHTML = `${title}${['laptop', 'tablet', 'phone']
            .map((name) => `<div class="device ${name}"><img src="out/film/${name}-en.png" alt=""><img src="out/film/${name}-ta.png" alt=""></div>`)
            .join('')}`;
    } else {
        element.className = 'scene dark';
        element.innerHTML = `<div class="centre">${LOGO}${title}${words.ask ? `<p class="ask">${words.ask}</p>` : ''}</div>`;
    }
    return element;
}

window.draw = (t) => {
    scenes.forEach((scene, index) => {
        const local = t - scene.from;
        // The next scene fades in on top, so this one stays until then.
        const shown = local >= 0 && local < scene.length + FADE;
        scene.element.style.visibility = shown ? 'visible' : 'hidden';
        if (!shown) return;
        scene.element.style.opacity = index ? during(local, 0, FADE) : 1;
        const part = (local - LEAD) / scene.voice;
        if (APP_SCENES[scene.id]) drawApp(scene, local, part);
        else DRAW[scene.id](scene.element, local, part, scene);
    });
};

const rise = (element, amount, distance = 40) => {
    element.style.opacity = amount;
    element.style.transform = `translateY(${(1 - amount) * distance}px)`;
};

const DRAW = {
    hook(element, local, part, { length }) {
        // Readable from the first frame, which many apps show as the preview.
        const receipt = element.querySelector('.receipt');
        const lines = [...receipt.children];
        lines.forEach((line, index) => {
            line.style.opacity = clamp((local - 0.3 - (index * (length - 1.6)) / lines.length) / 0.12);
        });
        receipt.style.transform = `translateY(${mix(-620, 0, during(local, 0, length - 0.9))}px)`;
    },
    brand(element, local) {
        const logo = element.querySelector('.logo');
        const amount = during(local, 0.1, 0.8);
        logo.style.opacity = amount;
        logo.style.transform = `scale(${mix(0.86, 1, amount)})`;
        rise(element.querySelector('h2'), during(local, 1.5, 0.7));
    },
    anywhere(element, local, part) {
        rise(element.querySelector('h2'), during(local, 0, 0.6), 24);
        element.querySelectorAll('.device').forEach((device, index) => {
            rise(device, during(local, 0.15 + index * 0.45, 0.8), 90);
            device.lastElementChild.style.opacity = during(part, 0.72, 0.1);
        });
    },
    close(element, local, part) {
        rise(element.querySelector('.logo'), during(local, 0.1, 0.7));
        rise(element.querySelector('h2'), during(part, 0.2, 0.18));
        rise(element.querySelector('.ask'), during(part, 0.62, 0.18));
    },
};

function drawApp(scene, local, part) {
    const { shots, look, point, hidePointer = 2 } = APP_SCENES[scene.id];
    const { element } = scene;
    rise(element.querySelector('h2'), during(local, 0.05, 0.6), 24);

    element.querySelectorAll('.camera img').forEach((image, index) => {
        image.style.opacity = index ? clamp(((part - shots[index][0]) * scene.voice) / 0.12) : 1;
    });

    // The camera needs 0.9 seconds from one place to the next.
    let [x, y, width] = look[0][1];
    for (const [at, to] of look.slice(1)) {
        const moved = during((part - at) * scene.voice, 0, 0.9);
        [x, y, width] = [mix(x, to[0], moved), mix(y, to[1], moved), mix(width, to[2], moved)];
    }
    const zoom = 1536 / width;
    x = Math.min(x, 1440 - width);
    y = Math.min(y, 810 - (width * 9) / 16);
    element.querySelector('.camera').style.transform = `scale(${zoom}) translate(${-x}px, ${-y}px)`;

    // The pointer needs 0.55 seconds, and then clicks.
    let place = [x + width * 0.62, y + width * 0.4];
    let clicked = -1;
    for (const [at, shot, mark, press] of point) {
        const [left, top, wide, high] = SHOTS[shot].marks[mark];
        const since = (part - at) * scene.voice;
        const moved = during(since, 0, 0.55);
        const target = [left + Math.min(wide * 0.6, 170), top + high * 0.55];
        place = [mix(place[0], target[0], moved), mix(place[1], target[1], moved)];
        if (press && since > 0.55) clicked = since - 0.55;
    }
    const at = [(place[0] - x) * zoom, (place[1] - y) * zoom];
    const pointer = element.querySelector('.pointer');
    pointer.style.transform = `translate(${at[0] - 6}px, ${at[1] - 4}px)`;
    pointer.style.opacity = 1 - during((part - hidePointer) * scene.voice, 0, 0.3);
    const ring = element.querySelector('.ring');
    ring.style.opacity = clicked >= 0 && clicked < 0.45 ? 1 - clicked / 0.45 : 0;
    ring.style.transform = `translate(${at[0]}px, ${at[1]}px) scale(${mix(0.3, 1.1, clamp(clicked / 0.45))})`;
}
