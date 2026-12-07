# Transcribe every clip in src/ with word timestamps → transcripts/<name>.json (+ .txt)
import json, os, sys, glob, subprocess
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
os.makedirs('transcripts', exist_ok=True)
for f in sorted(glob.glob('src/*.mp4')):
    n = os.path.basename(f)[:-4]; out = f'transcripts/{n}.json'
    if os.path.exists(out): continue
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(audio, word_timestamps=True, vad_filter=True)
    words, lines = [], []
    for s in segs:
        lines.append(f'[{s.start:5.1f}-{s.end:5.1f}] {s.text.strip()}')
        words += [{'w': w.word.strip(), 't': round(w.start, 2), 'end': round(w.end, 2)} for w in (s.words or [])]
    json.dump({'words': words}, open(out, 'w'))
    open(f'transcripts/{n}.txt', 'w').write('\n'.join(lines))
    print('==', n); print('\n'.join(lines)); sys.stdout.flush()
