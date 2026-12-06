const html = await Bun.file(new URL('../dear_diary_digital_bookshelf_journaling_workspace.html', import.meta.url)).text();
const inlineScripts = html
  .split('<script>')
  .slice(1)
  .map((part) => part.split('</script>')[0])
  .filter((script) => script.trim().length > 0);

for (const [index, script] of inlineScripts.entries()) {
  new Function(script);
  console.log(`inline script ${index + 1}: syntax ok`);
}

for (const marker of ['heroBooksGrid', 'bookcaseRowsContainer', 'journalModal', 'newEntryForm']) {
  if (!html.includes(`id="${marker}"`)) {
    throw new Error(`Missing required UI marker: ${marker}`);
  }
}

console.log('Dear Diary HTML validation passed');
