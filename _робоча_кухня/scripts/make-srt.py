#!/usr/bin/env python3
"""Clean .srt from a project's out/voice.json (keeps punctuation and dashes, splits long lines).
usage: python3 make-srt.py <project_dir> <out.srt>"""
import json, sys, re

def stamp(s):
    ms = max(0, round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'

lines = json.load(open(sys.argv[1] + '/out/voice.json'))['lines']
cues = []
for l in lines:
    text, words = l['text'].strip(), l.get('words') or []
    parts = [text]
    if len(text) > 42:
        cands = [m.end() for m in re.finditer(r'(\s—\s|[,.!?]\s)', text)]
        if cands:
            cut = min(cands, key=lambda c: abs(c - len(text) / 2))
            parts = [text[:cut].strip(), text[cut:].strip()]
    if len(parts) == 2 and words:
        n1 = len(re.findall(r'[\w\']+', parts[0]))
        tsplit = words[min(n1, len(words) - 1)]['t']
        cues += [(l['t'], tsplit, parts[0]), (tsplit, l['end'] + 0.3, parts[1])]
    else:
        cues.append((l['t'], l['end'] + 0.4, text))
for i in range(len(cues) - 1):
    a, b, t = cues[i]; cues[i] = (a, min(b, cues[i + 1][0]), t)
open(sys.argv[2], 'w').write('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{t}\n' for i, (a, b, t) in enumerate(cues)))
print('srt →', sys.argv[2], len(cues), 'cues')
