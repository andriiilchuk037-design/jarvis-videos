#!/usr/bin/env python3
"""Підганяє озвучку під рухи і перевіряє накладання (v3-шаблон).
usage: python3 vo-retime.py <project_dir> [--check]
1) у score.js переписує `st[i].m1 - X` / `st[i].m2 - X` на X = тривалість фрази + 0.05 (з out/voice.json),
   тож фраза закінчується рівно в момент приземлення руху;
2) перевіряє: між фразами ≥ 0.15 с і жодна фраза не налазить на «штамп» кроку/фіналу (st.t, outro).
Після retime запусти `node song.js` ще раз, потім `--check`."""
import json, re, sys, os, subprocess
p = sys.argv[1]; check_only = '--check' in sys.argv
v = json.load(open(os.path.join(p, 'out/voice.json')))['lines']
dur = {l['text']: l['end'] - l['t'] for l in v}
if not check_only:
    sp = os.path.join(p, 'score.js'); s = open(sp).read()
    pat = re.compile(r"(\{ at: st\[\d\]\.m[12] - )([\d.]+)(, text: )(['\"])((?:\\.|(?!\4).)*)\4")
    n = [0]
    def rep(m):
        t = m.group(5).replace("\\'", "'")
        if t not in dur: print('⚠ немає в voice.json:', t); return m.group(0)
        n[0] += 1; return '%s%.2f%s%s%s%s' % (m.group(1), dur[t] + 0.05, m.group(3), m.group(4), m.group(5), m.group(4))
    s = pat.sub(rep, s); open(sp, 'w').write(s); print('retimed', n[0], 'lines → тепер: node song.js && python3 vo-retime.py', p, '--check')
    sys.exit(0)
S = json.loads(subprocess.check_output(['node', '-e', "const S=require('./score.js');console.log(JSON.stringify({st:S.steps.map(s=>s.t),outro:S.S.outro[0]}))"], cwd=p))
stamps = S['st'] + [S['outro']]
bad = 0
for a, b in zip(v, v[1:]):
    if b['t'] < a['end'] + 0.15: print('✗ накладання %.2f→%.2f: "%s" | "%s"' % (a['end'], b['t'], a['text'], b['text'])); bad += 1
for l in v:
    for st in stamps:
        if l['t'] < st - 0.05 and l['end'] > st - 0.1: print('✗ фраза "%s" (%.2f–%.2f) налазить на штамп %.2f — скороти її' % (l['text'], l['t'], l['end'], st)); bad += 1
print('✓ озвучка чиста' if not bad else '✗ %d проблем(и)' % bad); sys.exit(1 if bad else 0)
