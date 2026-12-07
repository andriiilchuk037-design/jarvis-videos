import json, sys, subprocess, numpy as np, os
from faster_whisper import WhisperModel
src = sys.argv[1]; out = sys.argv[2]
m = WhisperModel(os.environ.get('WM','small.en'), device='cpu', compute_type='int8', cpu_threads=os.cpu_count())
pcm = subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar','16000','-f','s16le','-'], capture_output=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32)/32768
segs, _ = m.transcribe(audio, word_timestamps=True, vad_filter=True)
res = []
with open(out + '.txt', 'w') as f:
    for s in segs:
        res.append({'s': round(s.start,2), 'e': round(s.end,2), 't': s.text.strip(), 'w': [[w.word.strip(), round(w.start,2), round(w.end,2)] for w in (s.words or [])]})
        h=int(s.start//3600); mm=int(s.start%3600//60); ss=int(s.start%60)
        f.write(f'[{h}:{mm:02}:{ss:02}] {s.text.strip()}\n'); f.flush()
json.dump(res, open(out + '.json', 'w'))
print('done', len(res))
