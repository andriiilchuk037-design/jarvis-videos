#!/usr/bin/env bash
# Installs Piper TTS and downloads the Russian voices used in the videos into ./voices
set -euo pipefail
cd "$(dirname "$0")/.."
pip install -q piper-tts
mkdir -p voices
for v in dmitri irina; do
  for ext in onnx onnx.json; do
    f="voices/ru_RU-$v-medium.$ext"
    [ -f "$f" ] || curl -sSfL -o "$f" "https://huggingface.co/rhasspy/piper-voices/resolve/main/ru/ru_RU/$v/medium/ru_RU-$v-medium.$ext"
  done
done
echo "voices ready in ./voices"
