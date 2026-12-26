"""
Speaks Tamil with Maya2, which runs on Linux only. voices.py starts this in Ubuntu.

It reads one request a line, {"text": "...", "seeds": [0, 1]}, writes the takes
to maya2/takes/<seed>.wav and answers "done".
"""

import json
import os
import sys
from pathlib import Path

MAYA2 = Path(__file__).resolve().parent / "maya2"
MODELS = MAYA2 / "models"

# These must be set before Maya2 loads.
os.environ["CC"] = str(MAYA2 / "cc.sh")
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["MAYA3_MIMI_DIR"] = str(MODELS / "mimi")
os.environ["MAYA3_ECAPA_DIR"] = str(MODELS / "ecapa")
sys.path.insert(0, str(MAYA2 / "src"))

import soundfile  # noqa: E402
from maya3 import Maya3TTS  # noqa: E402


def main() -> None:
    takes = MAYA2 / "takes"
    takes.mkdir(exist_ok=True)
    model = Maya3TTS.from_pretrained(str(MODELS / "maya2-native"), max_seats=1)
    for line in sys.stdin:
        request = json.loads(line)
        for seed in request["seeds"]:
            speech = model.generate(request["text"], lang="ta", voice="Kayal", seed=seed)
            soundfile.write(takes / f"{seed}.wav", speech, 24_000)
        print("done", flush=True)
    model.close()


main()
