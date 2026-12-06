// node season-brand.js <outdir>  -> avatar-800x800.png, banner-youtube-2560x1440.png
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, 'season-brand.html')); await p.waitForFunction(() => window.READY);
  for (const [k, f] of [['avatar', 'avatar-800x800.png'], ['banner', 'banner-youtube-2560x1440.png']]) {
    await p.evaluate(async (k) => await window.render(k), k);
    const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
    fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close(); console.log('ok');
})();
