// Finds text that breaks the main STE-style rules. Usage: node ste-check.mjs <file.html|file.md>
// Exit code 1 = at least one LONG or CONTRACTION result. Other results are hints.
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
    console.error('Usage: node ste-check.mjs <file.html|file.md>');
    process.exit(2);
}
let text = readFileSync(file, 'utf8');
const entities = { amp: '&', lt: '<', gt: '>', nbsp: ' ', quot: '"', '#39': "'", rsquo: "'" };
if (/\.html?$/i.test(file)) {
    text = text
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<(script|style|head|pre|svg)\b[\s\S]*?<\/\1>/gi, '\n')
        .replace(/<\/?(p|h[1-6]|li|ul|ol|td|th|tr|div|section|header|footer|figcaption|label|button|dt|dd|br|main|table|summary)\b[^>]*>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&([a-z0-9#]+);/gi, (m, e) => entities[e.toLowerCase()] ?? ' ');
} else {
    text = text
        .replace(/^---\n[\s\S]*?\n---\n/, '')
        .replace(/```[\s\S]*?```/g, '\n')
        .replace(/^\s*(#+|[-*]|\d+\.)\s+/gm, '\n')
        .replace(/\|/g, '\n')
        .replace(/(\S)\n(?=\S)/g, '$1 ');
}

const wordy = /\b(utili[sz]e[sd]?|leverag\w+|in order to|prior to|subsequent to|commence\w*|facilitat\w+|ensur\w+|numerous|in the event that|due to the fact|has the ability to|at this point in time|with regard to|in terms of|worth noting|important to note|robust|seamless\w*|comprehensive|cutting-edge|significantly|and\/or|potentially|spin up|out of the box)\b/gi;
const passive = /\b(is|are|was|were|be|been|being)\s+(?:\w+ly\s+)?(\w+ed|done|made|given|shown|kept|built|sent|held|written|taken|lost|paid|set)\b/gi;
const contraction = /\b\w+(?:n't|'re|'ve|'ll|'d|'m)\b|\b(?:it|that|there|what|let|here)'s\b/gi;

const found = { LONG: 0, CONTRACTION: 0, WORDY: 0, PASSIVE: 0 };
const report = (kind, detail, sentence) => {
    found[kind]++;
    console.log(`${kind.padEnd(12)}${detail}\n            ${sentence.slice(0, 160)}`);
};
let sentences = 0;
for (const block of text.replace(/[\u2018\u2019]/g, "'").split(/\n+/)) {
    for (const raw of block.split(/(?<=[.!?:])\s+(?=["(]?[A-Z0-9₹$])/)) {
        const s = raw.replace(/\s+/g, ' ').trim();
        const words = s.split(' ').filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
        if (words < 3) continue;
        sentences++;
        if (words > 25) report('LONG', `${words} words, maximum 25 (20 for an instruction)`, s);
        for (const m of s.matchAll(contraction)) report('CONTRACTION', m[0], s);
        for (const m of s.matchAll(wordy)) report('WORDY', m[0], s);
        for (const m of s.matchAll(passive)) report('PASSIVE', m[0], s);
    }
}
console.log(`\n${sentences} sentences. ` + Object.entries(found).map(([k, n]) => `${k}: ${n}`).join(', '));
process.exit(found.LONG + found.CONTRACTION ? 1 : 0);
