"""ElevenLabs TTS (voice "Chris", the channel's narrator) → voice/out/<id>.wav (44.1 kHz mono, silence trimmed) + dur.json
usage: python tools/tts_eleven.py voice/lines.json voice/out [ids...]   (the API key is injected by the network proxy)"""
import json, os, sys, subprocess, urllib.request
import numpy as np, soundfile as sf
VOICE = 'iP95p4xoKVk53GoZ742B'   # Chris
lines, out = json.load(open(sys.argv[1])), sys.argv[2]; only = set(sys.argv[3:])
os.makedirs(out, exist_ok=True)
dj = os.path.join(out, 'dur.json'); dur = json.load(open(dj)) if os.path.exists(dj) else {}
for i, l in enumerate(lines):
    if only and l['id'] not in only: continue
    prev = lines[i - 1]['text'] if i else ''; nxt = lines[i + 1]['text'] if i + 1 < len(lines) else ''
    body = json.dumps({'text': l['text'], 'model_id': 'eleven_multilingual_v2', 'previous_text': prev, 'next_text': nxt,
                       'voice_settings': {'stability': .55, 'similarity_boost': .8, 'style': .15, 'use_speaker_boost': True, 'speed': l.get('speed', 1.0)}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128', body,
                                 {'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected', 'Accept': 'audio/mpeg'})
    mp3 = os.path.join(out, l['id'] + '.mp3'); open(mp3, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
    wav = os.path.join(out, l['id'] + '.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', '44100', wav], check=True)
    x, sr = sf.read(wav); a = np.abs(x); thr = a.max() * .02; idx = np.where(a > thr)[0]
    s, e = max(0, idx[0] - int(.03 * sr)), min(len(x), idx[-1] + int(.08 * sr)); x = x[s:e]
    sf.write(wav, x, sr); dur[l['id']] = round(len(x) / sr, 3); print(l['id'], dur[l['id']], 's')
json.dump(dur, open(dj, 'w'), indent=1)
