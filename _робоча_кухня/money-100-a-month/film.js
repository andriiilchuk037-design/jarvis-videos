// "$100 a Month" — Money, Simply · Data Physicalization · 1080×1920
// render(t): coins → camera → depth of field → 2D overlay (readings, verdict, counter, subtitles, end card). EV feeds the mix; TEXTS feeds readcheck.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, eo, eio, lerp, track } from '/core/lib.js';
import { DUR, T, VO, LABELS, fmt } from './timeline.js';
import { buildSet, STACKS, COINS, EVENTS, landed, landedGold, topY, CR, CT, SH, PUCK } from './set.js';

const W = innerWidth || 1080, H = innerHeight || 1920;
const BG = new THREE.Color('#c4beb4');
const INK = '#1c1d20', INK2 = 'rgba(28,29,32,.62)', ACC = '#d4521c', PAPER = '#efebe4';
const SW_COPPER = '#c27a52', SW_GOLD = '#e2bd66';

await Promise.all(['200 150px Inter', '300 84px Inter', '400 40px Inter', '500 40px Inter', '600 40px Inter', '400 24px JBMono', '500 24px JBMono', '600 100px Fraunces'].map(f => document.fonts.load(f)));
await document.fonts.ready;

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
const QS = new URLSearchParams(location.search), SS = +(QS.get('ss') || 2);
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = BG.clone(); scene.fog = new THREE.Fog(BG.clone(), 26, 60);
const camera = new THREE.PerspectiveCamera(34, W / H, .03, 90);
const post = makePost(renderer, scene, camera, W, H, { ssaa: SS, ao: true, aoRadius: .08, aoThickness: .3, aoScale: 1.6, aoAmt: .7 });
post.bloom.strength = .06; post.bloom.threshold = 1.6;
post.vig.uniforms.amt.value = .26; post.vig.uniforms.warm.value = .2; post.vig.uniforms.contrast.value = .16;
const set = await buildSet(scene);

// ———————————————— camera: one continuous take ————————————————
// key = [camX, camY, camZ, tgtX, tgtY, tgtZ, aperture]; the focus sits on the target
const S = STACKS, top = (i, n = S[i].n) => topY(S[i], n);
const CAMK = [
  // S1 macro on the first coin landing; slow push
  [0.0, [-.52, .34, 1.6, -1.05, .19, 0, 26]],
  [3.8, [-.62, .32, 1.36, -1.05, .19, 0, 26]],
  // S2 the unit rule: three-quarter on the first stack (stack right of centre, plate upper left), dolly along its edge
  [5.6, [-.30, .78, 2.75, -1.25, .40, 0, 18]],
  [9.9, [-.38, .82, 2.85, -1.25, .42, 0, 17]],
  // S3 decade 1 held with its reading on the right (creep)
  [12.6, [-.55, .95, 3.2, -.78, .46, 0, 15]],
  // S4 lateral track: stack 2 builds, gold passes copper
  [14.6, [.35, 1.55, 5.1, -.42, .82, 0, 11]],
  [19.4, [.42, 1.6, 5.2, -.40, .84, 0, 11]],
  // S5 track + crane to stack 3
  [21.8, [1.5, 2.55, 6.8, -.05, 1.62, 0, 8]],
  [24.8, [1.6, 2.6, 6.9, .0, 1.66, 0, 8]],
  // S6 the crane (see setCamera): rides the top of stack 4
  [26.2, [3.8, 1.95, .62, 1.05, 1.5, .22, 14]],
  [31.6, [3.8, 7.3, .62, 1.05, 6.7, .22, 14]],
  // S7 pull back to the whole installation
  [32.8, [4.0, 7.2, 2.4, .9, 6.1, .25, 11]],
  [35.0, [3.6, 6.2, 12.8, .12, 3.45, .2, 4]],
  // S8 slow orbit
  [DUR, [1.6, 6.6, 13.6, .08, 3.5, .2, 4]],
];
const CAM = track(CAMK);
const S4 = S[3];
// the tower's top as a smooth function of time (average over a short window, so the crane glides instead of stepping)
const smoothTop = t => { let a = 0; for (let i = 0; i < 8; i++) a += landed(S4, t - i * .06); return topY(S4, a / 8); };
const fwd = new THREE.Vector3(), V = new THREE.Vector3(), TG = new THREE.Vector3();
function setCamera(t) {
  const c = CAM(t);
  V.set(c[0], c[1], c[2]); TG.set(c[3], c[4], c[5]);
  const w = seg(t, 25.6, 26.6) * (1 - seg(t, T.crane, T.crane + 1.2));
  if (w > 0) {
    const ty = Math.max(smoothTop(t), SH + 1.3);
    const cv = new THREE.Vector3(S4.x + 2.75, ty + .45, .62), ct = new THREE.Vector3(S4.x, ty - .2, .22);
    V.lerp(cv, eio(w)); TG.lerp(ct, eio(w));
  }
  camera.position.copy(V); camera.lookAt(TG); camera.updateMatrixWorld();
  camera.getWorldDirection(fwd);
  post.dof.focus = Math.max(.15, TG.clone().sub(camera.position).dot(fwd)); post.dof.aper = c[6]; post.dof.maxCoc = 14;
}
const proj = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z]; };

// ———————————————— 2D overlay ————————————————
const ov = document.getElementById('ov'); ov.width = W; ov.height = H; const g = ov.getContext('2d');
let TXT = [], REPORT = true;
function text(id, s, x, y, font, color, a = 1, align = 'left', report = s, pass = false) {
  if (a <= .01) return 0;
  g.globalAlpha = a; g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y);
  const w = g.measureText(s).width, sz = parseFloat(font.split(' ')[1]);
  const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  if (REPORT && a > .5) TXT.push({ id, text: report, x0, y0: y - sz, x1: x0 + w, y1: y + sz * .25, ...(pass ? { pass: true } : {}) });
  g.globalAlpha = 1; return w;
}
const width = (s, font) => { g.font = font; return g.measureText(s).width; };
function line(pts, a, color = INK, w = 1.6) { if (a <= .01) return; g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.globalAlpha = 1; }
function dot(x, y, a, color = INK, r = 4.5) { if (a <= .01) return; g.globalAlpha = a; g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
function plate(x, y, w, h, a) { if (a <= .01) return; g.globalAlpha = a * .84; g.fillStyle = PAPER; g.beginPath(); g.roundRect(x, y, w, h, 6); g.fill(); g.globalAlpha = 1; }
function swatch(x, y, col, a, s = 20) { if (a <= .01) return; g.globalAlpha = a; g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 1; g.fillRect(x, y - s, s, s); g.strokeRect(x + .5, y - s + .5, s - 1, s - 1); g.globalAlpha = 1; }
const stackTop = (s, t) => new THREE.Vector3(s.x, topY(s, landed(s, t)) + .002, s.z);

// a stack reading: dot on the stack's top, leader to a paper plate: years, value, and the split (copper put in / gold earned)
function reading(s, t, a, side, id, opt = {}) {
  const k = eo(a), [ax, ay] = proj(stackTop(s, t));
  const fY = '500 26px JBMono', fV = opt.hero ? '200 150px Inter' : '300 92px Inter', fS = '500 26px JBMono';
  const val = opt.value ?? fmt(s.bal), rep = fmt(s.bal);
  const l1 = `${fmt(s.put)} put in`, l2 = opt.earned != null ? `${fmt(opt.earned)} earned` : `${fmt(s.bal - s.put)} earned`;
  const tw = Math.max(width(opt.hero ? rep : val, fV), width(l1, fS) + 34, width(l2, fS) + 34);
  const hV = opt.hero ? 150 : 92, ph = 52 + hV + 96;
  let x0 = side < 0 ? ax - 70 - tw : ax + 70; x0 = clamp(x0, 64, W - 64 - tw);
  let y0 = clamp(ay - (opt.lift ?? 140) - ph / 2, opt.minY ?? 230, H - 760 - ph);
  plate(x0 - 22, y0 - 12, tw + 44, ph + 12, a);
  const lx = side < 0 ? x0 + tw + 22 : x0 - 22, ly = y0 + 40 + hV * .5;
  dot(ax, ay, a, opt.hero ? ACC : INK); line([[ax, ay], [lerp(ax, lx, k), lerp(ay, ly, k)]], a * .85, opt.hero ? ACC : INK);
  text(id + 'y', `${s.yrs} YEARS`, x0, y0 + 30, fY, INK2, a);
  text(id + 'v', val, x0 - 4, y0 + 40 + hV * .82, fV, opt.hero ? ACC : INK, a, 'left', rep);
  const yy = y0 + 52 + hV + 30;
  swatch(x0, yy + 2, SW_COPPER, a); text(id + 'c', l1, x0 + 32, yy, fS, INK, a);
  swatch(x0, yy + 44, SW_GOLD, a); text(id + 'g', l2, x0 + 32, yy + 42, fS, INK, a);
}
function verdict(id, s, a) {
  if (a <= .01) return; const f = '600 44px Inter', x = 70, y = 300, w = width(s, f);
  plate(x - 22, y - 62, w + 44, 94, a); line([[x, y + 18], [x + w * eo(a), y + 18]], a, ACC, 2.4); text(id, s, x, y, f, ACC, a);
}
// brackets on one coin's edge: the unit rule, then the two materials
function unitRule(t, a) {
  if (a <= .01) return;
  const s = S[0], edge = (k) => proj(new THREE.Vector3(s.x - CR - .004, SH + CT * k, s.z + .02));
  const br = (k, col) => { const A = edge(k), B = edge(k + 1), x = Math.min(A[0], B[0]) - 16;
    line([[x + 10, A[1]], [x, A[1]], [x, B[1]], [x + 10, B[1]]], a, col, 2); return [x, (A[1] + B[1]) / 2]; };
  const [cx, cy] = br(4, INK), [gx, gy] = br(15, INK);
  const fR = '500 50px Inter', fM = '500 30px Inter';
  const px = 64, py = clamp(Math.min(cy, gy) - 420, 300, 900), wR = width(LABELS.rule, fR), wM = Math.max(width(LABELS.copper, fM), width(LABELS.gold, fM)) + 40;
  const pw = Math.max(wR, wM);
  plate(px - 20, py - 66, pw + 40, 210, a);
  text('rule', LABELS.rule, px, py, fR, INK, a);
  const b = seg(t, T.unit[0] + .6, T.unit[0] + .95) * a;
  swatch(px, py + 58, SW_COPPER, b, 24); text('cu', LABELS.copper, px + 38, py + 56, fM, INK, b);
  swatch(px, py + 112, SW_GOLD, b, 24); text('au', LABELS.gold, px + 38, py + 110, fM, INK, b);
  line([[px + pw + 20, py - 18], [cx, cy]], a * .8, INK, 1.4); line([[px + 30, py + 124], [gx, gy]], b * .8, INK, 1.4);
  dot(cx, cy, a); dot(gx, gy, b);
}

// subtitles: one line each, timed from the real voice durations
let DURS = {}; try { const r = await fetch('voice/out/dur.json'); if (r.ok) DURS = await r.json(); } catch (e) {}
let LINES = []; try { const r = await fetch('voice/lines.json'); if (r.ok) LINES = await r.json(); } catch (e) {}
const SUBS = { l1: ['$100 a month.', '7% a year. 40 years.'], l2: ['1 coin = $1,000.', 'Copper: what you put in.', 'Gold: what it earns.'],
  l3: ['After 10 years: $17,000.'], l4: ['20 years: $52,000.', 'Now the gold is bigger than the copper.'], l5: ['30 years: $122,000.'],
  l6: ['40 years…'], l7: ['$262,000.'], l8: ['You put in $48,000.', 'Time added the rest.'], l9: ['Start early.'] };
const CUES = [];
for (const v of VO) {
  const d = DURS[v.id] || 2.5, parts = SUBS[v.id], tot = parts.reduce((a, p) => a + p.length, 0); let t0 = v.t;
  for (const p of parts) { const dd = d * p.length / tot; CUES.push({ t0, t1: t0 + dd, text: p }); t0 += dd; }
}
for (let i = 0; i < CUES.length; i++) { const c = CUES[i], n = CUES[i + 1]; c.t1 = Math.min(Math.max(c.t1 + .45, c.t0 + 1.4), n ? n.t0 - .02 : DUR); }
window.CUES = CUES;
const FS = '500 42px Inter', SUB_X = 70, SUB_Y = 1330, SUB_SAFE = W - 2 * SUB_X - 60;
function subtitles(t) {
  for (const c of CUES) {
    const a = seg(t, c.t0 - .06, c.t0 + .08) * (1 - seg(t, c.t1 - .1, c.t1));
    if (a <= .01) continue;
    const w = width(c.text, FS);
    g.globalAlpha = a * .8; const gr = g.createLinearGradient(SUB_X - 30, 0, SUB_X + w + 110, 0);
    gr.addColorStop(0, 'rgba(236,232,224,.94)'); gr.addColorStop(.78, 'rgba(236,232,224,.8)'); gr.addColorStop(1, 'rgba(236,232,224,0)');
    g.fillStyle = gr; g.fillRect(SUB_X - 30, SUB_Y - 52, w + 140, 76); g.globalAlpha = 1;
    line([[SUB_X - 14, SUB_Y - 42], [SUB_X - 14, SUB_Y + 14]], a, INK, 2.4);
    const save = REPORT; REPORT = false; text('sub', c.text, SUB_X, SUB_Y, FS, INK, a); REPORT = save;
  }
}
window.SUBCHECK = { safe: SUB_SAFE, cues: CUES.map(c => ({ text: c.text, w: Math.round(width(c.text, FS)), ok: width(c.text, FS) <= SUB_SAFE })) };

function overlay(t) {
  g.clearRect(0, 0, W, H); TXT = [];
  // the hook: "$100 / month" pinned to the first coin
  {
    const a = seg(t, .75, 1.05) * (1 - seg(t, 4.3, 4.6));
    if (a > .01) {
      const [ax, ay] = proj(new THREE.Vector3(S[0].x, SH + CT, 0)), x = 70, y = 520;
      plate(x - 22, y - 120, width('$100', '200 150px Inter') + width(' / month', '500 34px JBMono') + 56, 160, a);
      const w = text('h1', '$100', x, y, '200 150px Inter', INK, a);
      text('h2', ' / month', x + w + 6, y - 8, '500 34px JBMono', INK2, a);
      dot(ax, ay, a); line([[ax, ay], [lerp(ax, x + 120, eo(a)), lerp(ay, y + 40, eo(a))]], a * .8);
    }
  }
  unitRule(t, seg(t, T.unit[0], T.unit[0] + .3) * (1 - seg(t, T.unit[1] - .25, T.unit[1])));
  const ra = i => seg(t, T.read[i][0], T.read[i][0] + .35) * (1 - seg(t, T.read[i][1] - .3, T.read[i][1]));
  reading(S[0], t, ra(0), 1, 'r1', { lift: 260 });
  reading(S[1], t, ra(1), 1, 'r2', { lift: 300, minY: 430 });
  reading(S[2], t, ra(2), -1, 'r3', { lift: 200, minY: 260 });
  // stack 4: the counter rolls with the coins landed, then lands on the exact total
  {
    const a = ra(3);
    if (a > .01) {
      const n = landed(S4, t), done = t >= T.land4;
      reading(S4, t, a, -1, 'r4', { hero: done, value: done ? fmt(S4.bal) : fmt(n * 1000), earned: done ? null : Math.max(0, n - S4.nc) * 1000, lift: -40, minY: 260 });
    }
  }
  verdict('vd', LABELS.verdict, seg(t, T.turn, T.turn + .3) * (1 - seg(t, T.verdictOut - .3, T.verdictOut)));
  // the source line (from the first reading on, and on the end card)
  text('src', LABELS.source, 64, 150, '400 24px JBMono', INK2, seg(t, T.read[0][0], T.read[0][0] + .5), 'left', LABELS.source, true);
  // the last object: the puck's two lines, leader to the puck
  {
    const a = seg(t, T.puck + .25, T.puck + .6);
    if (a > .01) {
      const [px, py] = proj(new THREE.Vector3(PUCK.x, SH + PUCK.h, PUCK.z)), x = 70, y = 1080;
      const f = '600 46px Inter', w = Math.max(width(LABELS.puckLine1, f), width(LABELS.puckLine2, f));
      plate(x - 22, y - 62, w + 44, 136, a);
      text('pk1', LABELS.puckLine1, x, y, f, INK, a); text('pk2', LABELS.puckLine2, x, y + 60, f, ACC, a);
      line([[x + w + 22, y + 10], [lerp(x + w + 22, px, eo(a)), lerp(y + 10, py, eo(a))]], a, ACC, 1.8); dot(px, py, a, ACC);
    }
  }
  // end card
  {
    const a = seg(t, T.end, T.end + .35), b = seg(t, T.end + .2, T.end + .55), c = seg(t, T.end + .4, T.end + .75), x = 70, y = 470, r = v => 18 * (1 - eo(v));
    text('t1', LABELS.title, x, y + r(a), '600 112px Fraunces', INK, a);
    line([[x, y + 50], [x + 420 * eo(b), y + 50]], b, ACC, 2.4);
    text('t2', LABELS.channel, x, y + 112, '500 44px Inter', INK, b);
    text('t3', LABELS.disclaimer, x, y + 164, '400 26px JBMono', INK2, c);
  }
  subtitles(t);
}

window.DUR = DUR;
window.render = t => { set.update(t, -Math.PI / 2); setCamera(t); post.composer.render(); overlay(t); };
window.TEXTS = t => { window.render(t); return TXT; };
window.EV = [...EVENTS,
  { t: T.suck1, type: 'suck', d: T.turn - T.suck1 }, { t: T.turn, type: 'turn' },
  { t: T.suck2, type: 'suck', d: T.land4 - T.suck2 }, { t: T.land4, type: 'tower' },
  { t: T.suck3, type: 'suck', d: T.puck - T.suck3 }, { t: T.puck, type: 'puck' }, { t: T.end, type: 'end' },
  ...STACKS.slice(0, 3).map(s => ({ t: +(T.build[s.i] + T.buildLen[s.i]).toFixed(3), type: 'stackdone', stack: s.i })),
  { t: 5.4, type: 'whoosh', d: .9, v: .35 }, { t: 13.6, type: 'whoosh', d: 1.2, v: .5 }, { t: 19.6, type: 'whoosh', d: 1.6, v: .55 },
  { t: 25.2, type: 'whoosh', d: 1.0, v: .5 }, { t: T.crane, type: 'whoosh', d: 2.8, v: .7 },
].sort((a, b) => a.t - b.t);
window.render(0);
window.READY = true;
