// 9:16 teaser cut from the long video: paper background + headline, the 16:9 video in the middle,
// big captions under it, a "full video" pill, and an end card for the last seconds.
// usage: node teaser/make-teaser.js [startSec endSec]  → out/teaser.mp4
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'out', 'teaser'); fs.mkdirSync(OUT, { recursive: true });
const sc = require('../score');
const A = +(process.argv[2] || 158.4), B = +(process.argv[3] || 207.6), END_AT = +(process.argv[4] || 205.4);
const SRC = path.join(ROOT, 'out', 'how-much-is-a-billion.mp4');
const V = { y: 575, h: 608 };
// caption cues inside [A, B]
const cues = [];
// split a sentence into ≤ 2-line chunks (~40 chars), time shared by length
const chunks = (text) => { const out = ['']; for (const w of text.split(' ')) { const L = out[out.length - 1]; if (L && ((L + ' ' + w).length > 40 || /[.,?!]$/.test(L) && L.length > 18)) out.push(w); else out[out.length - 1] = (L + ' ' + w).trim(); } return out; };
for (const c of sc.CHAPTERS) c.lines.forEach((l, i) => {
  const t0 = c.L[i], t1 = c.E[i]; if (!(t0 >= A - 0.05 && t1 <= END_AT + 0.3)) return;
  const parts = chunks(Array.isArray(l) ? l[0] : l), total = parts.reduce((s, p) => s + p.length, 0); let t = t0;
  parts.forEach((p, k) => { const d = (t1 - t0) * p.length / total; cues.push({ t0: t - A, t1: (k === parts.length - 1 ? Math.min(t1 + 0.35, END_AT) : t + d) - A, text: p }); t += d; });
});
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto('file://' + path.join(__dirname, 'overlay.html')); await pg.waitForFunction(() => window.READY);
  const shot = async (mode, text, file) => { await pg.evaluate(([m, t, v]) => window.draw(m, t, { video: v }), [mode, text, V]); await pg.locator('canvas').screenshot({ path: file, omitBackground: true }); };
  await shot('bg', '', path.join(OUT, 'bg.png'));
  await shot('end', '', path.join(OUT, 'end.png'));
  for (let i = 0; i < cues.length; i++) await shot('cap', cues[i].text, path.join(OUT, `cap${i}.png`));
  await br.close();
  const D = B - A, inputs = ['-loop', '1', '-i', path.join(OUT, 'bg.png'), '-ss', String(A), '-t', String(D), '-i', SRC, '-loop', '1', '-i', path.join(OUT, 'end.png')];
  cues.forEach((_, i) => inputs.push('-loop', '1', '-i', path.join(OUT, `cap${i}.png`)));
  let f = `[1:v]scale=1080:${V.h},setsar=1[v];[0:v][v]overlay=0:${V.y}:shortest=1[b0]`;
  let last = 'b0';
  cues.forEach((q, i) => { f += `;[${last}][${i + 3}:v]overlay=0:0:enable='between(t,${q.t0.toFixed(2)},${q.t1.toFixed(2)})'[c${i}]`; last = `c${i}`; });
  const e0 = (END_AT - A).toFixed(2);
  f += `;[2:v]format=rgba,fade=in:st=${e0}:d=0.3:alpha=1[e];[${last}][e]overlay=0:0:enable='gte(t,${e0})'[vo]`;
  f += `;[1:a]afade=in:d=0.12,afade=out:st=${(D - 1).toFixed(2)}:d=1[ao]`;
  const dst = path.join(ROOT, 'out', 'teaser.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', f, '-map', '[vo]', '-map', '[ao]', '-t', String(D), '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', dst], { stdio: 'inherit' });
  fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify(cues, null, 1));
  console.log(`wrote out/teaser.mp4 (${D.toFixed(1)} s, ${cues.length} captions)`);
})();
