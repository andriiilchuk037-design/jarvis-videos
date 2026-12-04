#!/usr/bin/env node
// Cover for YouTube Shorts / TikTok (1080×1920) in the series style.
// node _робоча_кухня/covers/make-cover.js --out КАНАЛ_1_DAD_CAN_DO_IT/2_ОБКЛАДИНКИ/<slug>.png --title1 "HOW TO TIE A" --title2 "TIE" --rubric "Style" --pill "in 5 steps"  [--brand "Dad Can Do It!"] [--sub "simple, step by step"] \
//   [--video _робоча_кухня/<dir>/out/<dir>.mp4 --at 33.2]  (a frame of the finished result, the white card area is cropped automatically)
//   [--still some.png] [--papa] [--bg "#F07C4F" --bg2 "#F5A06A"]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const a = {}; const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) { const k = argv[i].replace(/^--/, ''); if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) a[k] = true; else a[k] = argv[++i]; }
(async () => {
  let still = a.still;
  if (a.video) { // crop the illustration card of the series layout (CARD x 110..890, y 495..1105; below the window dots) at time --at
    still = path.join(path.dirname(path.resolve(a.out)), '.still-' + path.basename(a.out));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(a.at || 30), '-i', a.video, '-frames:v', '1', '-vf', 'crop=760:545:120:560', still]);
  }
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'cover.html'));
  const o = { title1: a.title1, title2: a.title2, brand: a.brand, rubric: a.rubric || '', pill: a.pill, sub: a.sub, papa: !!a.papa, bg: a.bg, bg2: a.bg2, tie: !!a.tie, still: still ? 'file://' + path.resolve(still) : null };
  const d = await p.evaluate((x) => window.render(x), o);
  fs.writeFileSync(a.out, Buffer.from(d.split(',')[1], 'base64')); await b.close();
  if (a.video) fs.unlinkSync(still);
  console.log('cover →', a.out);
})();
