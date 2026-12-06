// OFL font subsets from the Google Fonts CSS2 API (Latin text only) → fonts/ + fonts.css. usage: node tools/fonts.mjs <project>
import fs from 'fs'; import path from 'path';
const dir = path.resolve(process.argv[2] || '.');
const chars = ' 0123456789.,:;+-=×÷·–—→%()/$!?\'"…ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
const fams = [['Inter', '200;300;400;500;600', 'Inter'], ['JetBrains Mono', '400;500', 'JBMono'], ['Fraunces', '600', 'Fraunces']];
fs.mkdirSync(path.join(dir, 'fonts'), { recursive: true });
let css = '';
for (const [fam, w, name] of fams) {
  const url = `https://fonts.googleapis.com/css2?family=${fam.replace(/ /g, '+')}:wght@${w}&text=${encodeURIComponent(chars)}`;
  const r = await fetch(url, { headers: { 'User-Agent': UA } }); if (!r.ok) throw new Error(`${fam}: ${r.status}`);
  let i = 0;
  for (const blk of (await r.text()).match(/@font-face\s*{[^}]*}/g)) {
    const wt = /font-weight:\s*(\d+)/.exec(blk)[1], src = /url\((.*?)\)/.exec(blk)[1], fn = `${name}-${wt}-${i++}.woff2`;
    fs.writeFileSync(path.join(dir, 'fonts', fn), Buffer.from(await (await fetch(src)).arrayBuffer()));
    css += `@font-face{font-family:'${name}';font-weight:${wt};font-display:block;src:url(fonts/${fn}) format('woff2')}\n`;
  }
}
fs.writeFileSync(path.join(dir, 'fonts.css'), css);
console.log(css);
