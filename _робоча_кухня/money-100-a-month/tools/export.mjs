// timeline.js + voice durations → out/timeline.json (for mix.py) and out/cues_srt.json (subtitles, same split as film.js)
// usage: node tools/export.mjs <project>
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const dir = path.resolve(process.argv[2] || '.');
const TL = await import(pathToFileURL(path.join(dir, 'timeline.js')));
const dur = JSON.parse(fs.readFileSync(path.join(dir, 'voice/out/dur.json'), 'utf8'));
fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
fs.writeFileSync(path.join(dir, 'out/timeline.json'), JSON.stringify({ BPM: TL.BPM, BEAT: TL.BEAT, BAR: TL.BAR, DUR: TL.DUR, T: TL.T, VO: TL.VO.map(v => ({ ...v, d: dur[v.id] })) }, null, 1));
const SUBS = { l1: ['$100 a month.', '7% a year. 40 years.'], l2: ['1 coin = $1,000.', 'Copper: what you put in.', 'Gold: what it earns.'],
  l3: ['After 10 years: $17,000.'], l4: ['20 years: $52,000.', 'Now the gold is bigger than the copper.'], l5: ['30 years: $122,000.'],
  l6: ['40 years…'], l7: ['$262,000.'], l8: ['You put in $48,000.', 'Time added the rest.'], l9: ['Start early.'] };
const C = [];
for (const v of TL.VO) { const d = dur[v.id], parts = SUBS[v.id], tot = parts.reduce((a, p) => a + p.length, 0); let t0 = v.t;
  for (const p of parts) { const dd = d * p.length / tot; C.push({ t0, t1: t0 + dd, text: p }); t0 += dd; } }
for (let i = 0; i < C.length; i++) { const c = C[i], n = C[i + 1]; c.t1 = Math.min(Math.max(c.t1 + .45, c.t0 + 1.4), n ? n.t0 - .02 : TL.DUR); }
let bad = 0; TL.VO.forEach((v, i) => { const n = TL.VO[i + 1]; if (n && v.t + dur[v.id] + .2 > n.t) { console.error(`overlap ${v.id}→${n.id}`); bad++; } });
fs.writeFileSync(path.join(dir, 'out/cues_srt.json'), JSON.stringify(C.map(c => ({ t0: +c.t0.toFixed(3), t1: +c.t1.toFixed(3), text: c.text })), null, 1));
for (const v of TL.VO) console.log(v.id, v.t.toFixed(2), '→', (v.t + dur[v.id]).toFixed(2));
if (bad) process.exit(1);
