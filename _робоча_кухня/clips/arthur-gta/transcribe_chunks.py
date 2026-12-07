# Chunked transcription for very long VODs (avoids OOM): transcribe_chunks.py <src audio> <out prefix> [chunk_s]
import sys, os, json, subprocess, numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]; CH = int(sys.argv[3]) if len(sys.argv) > 3 else 1800
dur = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src]).decode())
m = WhisperModel(os.environ.get('WM','base.en'), device='cpu', compute_type='int8', cpu_threads=4)
segs, lines = [], []
for off in range(0, int(dur)+1, CH):
    raw = subprocess.run(['ffmpeg','-v','error','-ss',str(off),'-t',str(CH),'-i',src,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32)/32768
    if len(a) < 16000: continue
    ss, _ = m.transcribe(a, language='en', word_timestamps=True, vad_filter=True)
    for s in ss:
        st = s.start+off
        segs.append({'s':st,'e':s.end+off,'t':s.text.strip(),'w':[[w.word,w.start+off,w.end+off] for w in (s.words or [])]})
        h=int(st//3600); mi=int(st%3600//60); se=int(st%60); lines.append(f'[{h}:{mi:02d}:{se:02d}] {s.text.strip()}')
    print(f'chunk {off} done', flush=True)
    open(out+'.txt','w').write('\n'.join(lines)); json.dump(segs, open(out+'.json','w'))
print('DONE', flush=True)
