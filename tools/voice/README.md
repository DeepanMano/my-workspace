# Lesson voices

Turns the words of the in-app lessons of LedgerPop into speech, in English and Tamil. It runs on a developer's computer only. The app plays the finished MP3 files, so the server needs none of this.

| Language | Voice | Licence |
|---|---|---|
| English | [Chatterbox](https://huggingface.co/ResembleAI/chatterbox), speaking like `reference/voice.wav` | MIT |
| Tamil | [Maya2 Native](https://huggingface.co/maya-research/maya2-native), voice "Kayal" | Apache 2.0 |

`reference/voice.wav` was made by a computer (Kokoro, `af_heart`). It is not a recording of a person.

Chatterbox does not know Tamil, so the two languages have different voices. Maya2 speaks each Tamil line four times, and a listening model (Whisper) picks the clearest one. An unclear line gets up to twelve takes. If even the best one is unclear, the tool prints `Listen to this one`.

## Set up

You need Windows with Ubuntu in WSL (Maya2 runs on Linux only), Python 3.10, an NVIDIA card with 12 GB of free memory for Tamil, and about 30 GB of disk space. Run these in Git Bash, in this folder:

```bash
py -3.10 -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt
.venv/Scripts/python -m pip install --force-reinstall --no-deps torch==2.11.0 torchaudio==2.11.0 --index-url https://download.pytorch.org/whl/cu128
wsl -d Ubuntu -- bash maya2_setup.sh
```

[maya2_setup.sh](maya2_setup.sh) puts everything of Maya2 in `maya2/`, on this drive, and installs nothing in Ubuntu itself. It takes about 25 minutes. The other models download by themselves the first time.

If you move this folder, `pip` in `.venv/Scripts` stop working. Use `.venv/Scripts/python -m pip` or make `.venv` again.

## Use

```bash
.venv/Scripts/python speak.py                                  # lessons whose words changed
.venv/Scripts/python speak.py --only make-a-sale --lang ta     # one lesson, one language
.venv/Scripts/python speak.py --lang en --say "Hello"          # a sample, in samples/
```

Lessons are in `products/nexora/apps/web/src/learn/lessons/<lesson>/`, with one file of words per language. The top of [speak.py](speak.py) describes the file. Commit the `.mp3` and `.cues.json` files that it writes.

Maya2 needs about 3 minutes to start. If it stops, look in `maya2/last-run.log`.

## Writing for the voice

- Write numbers and symbols as words: "fifty rupees", not "₹50".
- In Tamil, write English words in Tamil letters: "பில்", not "bill".
- Keep sentences short, and join them into one flow. A whole step is spoken in one go.
