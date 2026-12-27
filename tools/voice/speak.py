"""
Speaks the lessons of the LedgerPop web app.

    speak.py                          every lesson whose words changed
    speak.py --only make-a-sale       one lesson
    speak.py --say "Hello" --lang en  a sample, in samples/

A lesson is a folder with one file of words per language, such as en.json:

    { "title": "...", "steps": { "<step>": { "title", "text", "say" } } }

Beside it this writes en.mp3 and en.cues.json, with the start and end in
seconds of every step.
"""

import argparse
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import soundfile
import torch

from voices import HERE, REFERENCE, SAMPLE_RATE, VOICES

LEDGERPOP = HERE.parents[1] / "products" / "nexora"
LESSONS = LEDGERPOP / "apps" / "web" / "src" / "learn" / "lessons"
GAP_SECONDS = 0.35


def spoken_hash(voice: str, lines: dict[str, str]) -> str:
    """Changes when the audio must be made again."""
    content = json.dumps([voice, lines], ensure_ascii=False).encode()
    return hashlib.sha256(content + REFERENCE.read_bytes()).hexdigest()[:16]


def main() -> None:
    # The Windows console cannot print Tamil by default.
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", help="the folder name of one lesson")
    parser.add_argument("--lang", choices=VOICES)
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--say", help="speak this text as a sample")
    parser.add_argument("--device", default="cuda" if torch.cuda.is_available() else "cpu")
    args = parser.parse_args()

    if args.say:
        lang = args.lang or "en"
        (HERE / "samples").mkdir(exist_ok=True)
        file = HERE / "samples" / f"{lang}.mp3"
        soundfile.write(file, VOICES[lang](args.device).speak(args.say), SAMPLE_RATE)
        print(file)
        return

    if args.only and not (LESSONS / args.only).is_dir():
        raise SystemExit(f"There is no lesson {args.only} in {LESSONS}")

    # One language at a time, so that only one voice is in memory.
    for lang in [args.lang] if args.lang else VOICES:
        voice = None
        for words in sorted(LESSONS.glob(f"{args.only or '*'}/{lang}.json")):
            steps = json.loads(words.read_text(encoding="utf-8"))["steps"]
            lines = {step: content["say"] for step, content in steps.items()}
            audio_file = words.with_suffix(".mp3")
            cues_file = words.with_suffix(".cues.json")
            wanted = spoken_hash(VOICES[lang].name, lines)
            if not args.force and audio_file.exists() and cues_file.exists():
                if json.loads(cues_file.read_text(encoding="utf-8"))["hash"] == wanted:
                    continue
            voice = voice or VOICES[lang](args.device)
            audio, cues = speak_lesson(voice, lines)
            soundfile.write(audio_file, audio, SAMPLE_RATE)
            cues_file.write_text(
                json.dumps({"hash": wanted, "steps": cues}, indent=4) + "\n",
                encoding="utf-8",
            )
            print(f"{words.parent.name} {lang}: {len(audio) / SAMPLE_RATE:.0f} seconds")
        del voice
        torch.cuda.empty_cache()


def speak_lesson(voice, lines: dict[str, str]) -> tuple[np.ndarray, dict]:
    gap = np.zeros(int(GAP_SECONDS * SAMPLE_RATE), dtype=np.float32)
    parts: list[np.ndarray] = []
    cues: dict[str, list[float]] = {}
    at = 0
    for step, line in lines.items():
        speech = voice.speak(line)
        cues[step] = [round(at / SAMPLE_RATE, 3), round((at + len(speech)) / SAMPLE_RATE, 3)]
        parts += [speech, gap]
        at += len(speech) + len(gap)
    return np.concatenate(parts), cues


if __name__ == "__main__":
    main()
