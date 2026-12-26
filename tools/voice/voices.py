"""The voices of the lessons, one per language."""

import json
import re
import subprocess
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np
import soundfile
import torch

HERE = Path(__file__).parent
REFERENCE = HERE / "reference" / "voice.wav"
SAMPLE_RATE = 24_000
# A fixed seed keeps a line sounding the same between runs.
SEED = 7


def trim(audio: np.ndarray) -> np.ndarray:
    """Cuts the silence at both ends, and leaves a short breath."""
    loud = np.flatnonzero(np.abs(audio) > 0.004)
    if not loud.size:
        raise ValueError("The voice made only silence")
    breath = int(0.06 * SAMPLE_RATE)
    return audio[max(0, loud[0] - breath) : loud[-1] + breath]


class English:
    name = "chatterbox"

    def __init__(self, device: str):
        from chatterbox.tts import ChatterboxTTS

        self.model = ChatterboxTTS.from_pretrained(device=device)
        self.model.prepare_conditionals(str(REFERENCE), exaggeration=0.5)

    def speak(self, text: str) -> np.ndarray:
        torch.manual_seed(SEED)
        speech = self.model.generate(text, exaggeration=0.5, cfg_weight=0.5)
        return trim(speech.squeeze(0).cpu().numpy())


class Listener:
    """Writes down what it hears, to find takes with wrong or extra words."""

    MODEL = "openai/whisper-large-v3-turbo"

    def __init__(self, device: str):
        from transformers import WhisperForConditionalGeneration, WhisperProcessor

        cache = HERE / "models" / "listener"
        self.device = device
        self.processor = WhisperProcessor.from_pretrained(self.MODEL, cache_dir=cache)
        self.model = WhisperForConditionalGeneration.from_pretrained(
            self.MODEL, cache_dir=cache, dtype=torch.float16
        ).to(device)

    def scores(self, takes: list[np.ndarray], text: str) -> list[float]:
        """How close each take is to the text, from 0 to 1."""
        import librosa

        sound = self.processor(
            [librosa.resample(t, orig_sr=SAMPLE_RATE, target_sr=16_000) for t in takes],
            sampling_rate=16_000,
            return_tensors="pt",
        ).input_features.to(self.device, torch.float16)
        with torch.inference_mode():
            heard = self.model.generate(sound, language="ta", task="transcribe")
        return [
            SequenceMatcher(None, letters(text), letters(words), autojunk=False).ratio()
            for words in self.processor.batch_decode(heard, skip_special_tokens=True)
        ]


def letters(text: str) -> str:
    return re.sub(r"[\s.,?!]", "", text)


class Tamil:
    """
    Chatterbox does not know Tamil, so Maya2 speaks it with its voice "Kayal".
    Maya2 needs Linux, so it runs in Ubuntu (WSL), see maya2_say.py.

    It sometimes says a wrong word, so it speaks every line a few times and the
    listener picks the clearest take. An unclear line gets more takes.
    """

    name = "maya2-kayal"
    FOLDER = HERE / "maya2"
    TAKES = 4
    MOST_TAKES = 12
    # The listener also misspells clear speech, so a perfect 1 is rare.
    CLEAR = 0.85

    def __init__(self, device: str):
        if not (self.FOLDER / "models").exists():
            raise SystemExit(f"{self.FOLDER} is not set up, see README.md")
        self.log = self.FOLDER / "last-run.log"
        with self.log.open("w") as log:
            self.maya2 = subprocess.Popen(
                ["wsl", "-d", "Ubuntu", "--cd", str(HERE), "--"]
                + ["maya2/.venv/bin/python", "maya2_say.py"],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=log,
                encoding="utf-8",
            )
        self.listener = Listener(device)

    def speak(self, text: str) -> np.ndarray:
        takes: list[np.ndarray] = []
        scores: list[float] = []
        while len(takes) < self.MOST_TAKES and max(scores, default=0) < self.CLEAR:
            more = self._takes(text, range(len(takes), len(takes) + self.TAKES))
            takes += more
            scores += self.listener.scores(more, text)
        best = int(np.argmax(scores))
        if scores[best] < self.CLEAR:
            print(f"Listen to this one, {scores[best]:.2f}: {text}")
        return takes[best]

    def _takes(self, text: str, seeds: range) -> list[np.ndarray]:
        self.maya2.stdin.write(json.dumps({"text": text, "seeds": list(seeds)}) + "\n")
        self.maya2.stdin.flush()
        # Maya2 may print other lines first.
        for line in self.maya2.stdout:
            if line.strip() == "done":
                break
        else:
            raise SystemExit(f"Maya2 stopped, see {self.log}")
        files = [self.FOLDER / "takes" / f"{seed}.wav" for seed in seeds]
        return [trim(soundfile.read(file, dtype="float32")[0]) for file in files]


VOICES = {"en": English, "ta": Tamil}
