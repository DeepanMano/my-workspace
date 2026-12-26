"""
Speaks script.json with the voices of tools/voice. Writes one sound file per
scene and language, out/voice/<lang>/<scene>.wav. Only changed lines are made.

    ../voice/.venv/Scripts/python speak.py [en] [ta]
"""

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "voice"))

import soundfile  # noqa: E402
import torch  # noqa: E402
from voices import SAMPLE_RATE, VOICES  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")
scenes = json.loads((HERE / "script.json").read_text(encoding="utf-8"))["scenes"]

# One language at a time, so that only one voice is in memory.
for lang in sys.argv[1:] or VOICES:
    folder = HERE / "out" / "voice" / lang
    folder.mkdir(parents=True, exist_ok=True)
    voice = None
    for scene in scenes:
        line = scene[lang]["say"]
        sound, spoken = folder / f"{scene['id']}.wav", folder / f"{scene['id']}.txt"
        if sound.exists() and spoken.exists():
            if spoken.read_text(encoding="utf-8") == line:
                continue
        voice = voice or VOICES[lang]("cuda" if torch.cuda.is_available() else "cpu")
        audio = voice.speak(line)
        soundfile.write(sound, audio, SAMPLE_RATE)
        spoken.write_text(line, encoding="utf-8")
        print(f"{lang} {scene['id']}: {len(audio) / SAMPLE_RATE:.1f} seconds", flush=True)
    del voice
    torch.cuda.empty_cache()
