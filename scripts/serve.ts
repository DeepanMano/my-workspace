const root = new URL('../', import.meta.url);

const server = Bun.serve({
  port: Number(Bun.env.PORT || 3000),
  async fetch(request) {
    const url = new URL(request.url);
    const pathname = url.pathname === '/' ? '/dear_diary_digital_bookshelf_journaling_workspace.html' : url.pathname;
    const file = Bun.file(new URL(`.${pathname}`, root));

    if (!(await file.exists())) {
      return new Response('Not found', { status: 404 });
    }

    return new Response(file, {
      headers: { 'Cache-Control': 'no-store' },
    });
  },
});

console.log(`Dear Diary preview running at http://localhost:${server.port}`);
