const source = new URL('../dear_diary_digital_bookshelf_journaling_workspace.html', import.meta.url);
const output = new URL('../dist/dear_diary_digital_bookshelf_journaling_workspace.html', import.meta.url);

await Bun.write(output, await Bun.file(source).text());
console.log(`Built ${output.pathname}`);
