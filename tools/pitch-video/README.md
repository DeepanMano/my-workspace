# Pitch video

Makes the one-minute LedgerPop (Nexora) video for shop owners, in English and Tamil. It films the real app in its practice shop, so every name, number and product in it is invented.

| File | Use |
| --- | --- |
| `script.json` | The words: a headline (`title`) and a spoken line (`say`) for each scene, in both languages |
| `film.mjs` | Takes the pictures of the app |
| `speak.py` | Speaks the lines with the [lesson voices](../voice/README.md) |
| `stage.html`, `stage.js` | How it looks and moves: which picture, camera and pointer at each moment |
| `render.mjs` | Makes the MP4 (1920×1080, 30 pictures a second) |

You need Node 22, Chrome, `ffmpeg`, and the voices of `tools/voice` set up.

## Make it

1. Start the shop app: `npx vite --port 5217` in `products/nexora/apps/web`.
2. `node film.mjs http://localhost:5217`
3. `../voice/.venv/Scripts/python speak.py en ta` (Tamil needs about 3 minutes to start; only changed lines are spoken again)
4. `node render.mjs en` and `node render.mjs ta`

The results are `out/ledgerpop-en.mp4` and `out/ledgerpop-ta.mp4`. `out/` is not in git.

## Change it

- **Words:** edit `script.json`, then do steps 3 and 4. The scene lengths follow the voice.
- **The app looks different now:** do steps 1, 2 and 4.
- **Movement:** edit `stage.js`, then look before you render: `node render.mjs en --look 7` puts a picture of every 0.7 seconds on the sheets `out/look-en-*.png`.

If a voice line prints "Listen to this one", the listening model did not understand it well. Listen to it, and change the words if it is unclear.
