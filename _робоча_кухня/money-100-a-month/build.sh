#!/bin/sh
# One command: "$100 a Month" (Money, Simply · Data Physicalization · 1080×1920)
#   sh build.sh   fonts (if missing) → voice (ElevenLabs "Chris", skipped if present) → speech check → events → picture → mix → master → .srt → poster
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
PY="$LIB/.venv/bin/python"
export PATH="$HERE/bin:$PATH"                       # ffmpeg 7+ (mux.sh needs it); falls back to the system one
NAME=money-100-a-month
SS=${SS:-1}                                          # internal supersampling: 1 on CPU-only machines, 2 with a GPU
ANGLE=${LEMO_ANGLE:-swiftshader}

(cd "$LIB" && { [ -f core/assets/polyhaven/photo_studio_loft_hall_2k.hdr ] || sh tools/fetch.sh hdri; })
[ -f "$HERE/fonts.css" ] || node "$HERE/tools/fonts.mjs" "$HERE"
[ -f "$HERE/voice/out/dur.json" ] || "$PY" "$HERE/tools/tts_eleven.py" "$HERE/voice/lines.json" "$HERE/voice/out"
HF_HUB_DISABLE_XET=1 "${ASR_PY:-$PY}" "$LIB/core/tts/asr_check.py" "$HERE/voice/asr_lines.json" "$HERE/voice/out" --lang en
node "$HERE/tools/export.mjs" "$HERE"

cd "$LIB"
"$PY" core/audio/sampler.py --need "$HERE/mix.py"
LEMO_ANGLE=$ANGLE node core/render/events.mjs "$HERE" --size 1080x1920 --q ss=$SS
LEMO_ANGLE=$ANGLE node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --q ss=$SS --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" 24 1
"$PY" core/render/srt.py "$HERE/out/cues_srt.json" "$HERE/subtitles_en.srt"
ffmpeg -v error -y -ss 31.9 -i "$HERE/$NAME.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/$NAME.mp4"
