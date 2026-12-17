#!/usr/bin/env python3
"""Generate the Cześć Amigo story narrations with Piper."""
import json, pathlib, re, subprocess, sys, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = ROOT / "story-library.js"
OUT = ROOT / "assets" / "audio" / "stories"
OUT.mkdir(parents=True, exist_ok=True)

# Voices with redistribution-friendly licenses: Gosia (MIT catalog entry) and
# Bass (Apache-2.0 model card). Each story keeps a consistent narrator.
VOICES = {
    "gosia": {
        "model": "https://huggingface.co/rhasspy/piper-voices/resolve/main/pl/pl_PL/gosia/medium/pl_PL-gosia-medium.onnx",
        "config": "https://huggingface.co/rhasspy/piper-voices/resolve/main/pl/pl_PL/gosia/medium/pl_PL-gosia-medium.onnx.json",
    },
    "bass": {
        "model": "https://huggingface.co/blackbartblues/piper-pl-bass-high/resolve/main/bass_high.onnx",
        "config": "https://huggingface.co/blackbartblues/piper-pl-bass-high/resolve/main/bass_high.onnx.json",
    },
}
ASSIGNMENT = {"A0": "gosia", "A1": "bass", "A2": "gosia", "B1": "bass", "B2": "gosia"}

source = SOURCE.read_text(encoding="utf-8")
match = re.search(r"const stories=(\[.*?\]);\s*\nconst \$", source, re.S)
if not match:
    raise SystemExit("Could not locate story data in story-library.js")
stories = json.loads(match.group(1))

models = ROOT / ".piper-models"
models.mkdir(exist_ok=True)
for voice_name, files in VOICES.items():
    for kind, url in files.items():
        target = models / (voice_name + (".onnx" if kind == "model" else ".onnx.json"))
        if not target.exists():
            print(f"Downloading {voice_name} {kind}...")
            urllib.request.urlretrieve(url, target)

for story in stories:
    level = story["level"]
    voice = ASSIGNMENT[level]
    text = " ".join(story["paragraphs"])
    model = models / f"{voice}.onnx"
    config = models / f"{voice}.onnx.json"
    target = OUT / f"story-{level.lower()}.wav"
    print(f"Generating {level} with {voice}...")
    subprocess.run([
        sys.executable, "-m", "piper", "--model", str(model),
        "--config", str(config), "--output_file", str(target)
    ], input=text, text=True, check=True)
print("Story audio generated.")
