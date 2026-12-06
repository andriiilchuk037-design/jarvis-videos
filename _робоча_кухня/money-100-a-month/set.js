// The physical set: a walnut slab with inlaid marks, four stacks of real coins (copper = deposits, gold = growth; every 10th coin has a
// blackened edge = the ruler), and a brass puck that lands last. Every coin's pose is a pure function of time.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { seg, eo, hash } from '/core/lib.js';
import { DECADES, PER_COIN, RULER_EVERY, T, LABELS } from './timeline.js';

export const CR = .17, CT = .026, SH = .12;                 // coin radius, coin thickness, slab height
export const SLAB = { x0: -1.62, x1: 1.62, z0: -.62, z1: 1.08 };
export const XS = [-1.05, -.35, .35, 1.05];
export const PUCK = { x: 0, z: .6, r: .36, h: .07 };

export const STACKS = DECADES.map((d, i) => {
  const n = Math.round(d.bal / PER_COIN), nc = Math.round(d.put / PER_COIN);
  return { i, ...d, n, nc, ng: n - nc, x: XS[i], z: 0 };
});
export const topY = (s, k) => SH + k * CT;                  // the top of a stack holding k coins

// —— the landing schedule ——
export const COINS = [], EVENTS = [];
for (const s of STACKS) {
  const b = T.build[s.i], L = T.buildLen[s.i];
  const casc = s.i === 3 ? s.nc : s.n;                        // stack 4: the copper part cascades, the gold is fed
  const first = s.i === 0 ? 1 : 0;                           // stack 1: coin 0 is the hook coin
  EVENTS.push({ t: +b.toFixed(3), type: 'riffle', n: casc - first, d: L, mixed: s.i < 3, nc: s.nc - first, stack: s.i });
  for (let k = 0; k < s.n; k++) {
    const gold = k >= s.nc, ruler = (k + 1) % RULER_EVERY === 0;
    let t0, land, mode;
    if (s.i === 0 && k === 0) { land = T.coin1; t0 = land - .42; mode = 'hook'; }
    else if (k < casc) { land = b + L * Math.pow((k + 1 - first) / (casc - first), .85); t0 = land - .11; mode = 'c'; }
    else {
      const j = k - casc, u = j / (s.ng - 1);
      land = T.feed[0] + (T.feed[1] - T.feed[0]) * Math.pow(u, .62); t0 = land - .34; mode = 'f';
      EVENTS.push({ t: +land.toFixed(3), type: 'feed', j, ruler });
    }
    if (ruler) EVENTS.push({ t: +land.toFixed(3), type: 'ruler', gold, h: (k + 1) / RULER_EVERY, stack: s.i });
    COINS.push({ s, k, gold, ruler, t0, land, mode,
      jx: (hash(s.i * 1000 + k) - .5) * .009, jz: (hash(s.i * 1000 + k + .5) - .5) * .009,
      shade: .92 + hash(s.i * 91 + k * 1.7) * .12 });
  }
}
EVENTS.push({ t: T.coin1, type: 'hook' });
export function landed(s, t) { let c = 0; for (const c0 of COINS) if (c0.s === s && c0.land <= t) c++; return c; }
export function landedGold(s, t) { let c = 0; for (const c0 of COINS) if (c0.s === s && c0.gold && c0.land <= t) c++; return c; }

function canvasTex(w, h, draw, srgb = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 16; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}

export async function buildSet(scene) {
  const hdr = await new RGBELoader().loadAsync('/core/assets/polyhaven/photo_studio_loft_hall_2k.hdr');
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = hdr; scene.environmentIntensity = .75; scene.environmentRotation = new THREE.Euler(0, 2.1, 0);

  // warm low key from the left (long soft shadows), two cool rims so the metal separates from the walnut, a soft top fill
  const key = new THREE.DirectionalLight('#fff0d8', 3.0);
  key.position.set(-6.5, 4.2, 3.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 7, bottom: -3, near: .5, far: 24 });
  key.shadow.bias = -.0001; key.shadow.normalBias = .003; key.shadow.radius = 3;
  const rim = new THREE.DirectionalLight('#b9d2ff', 2.0); rim.position.set(5.5, 3.6, -5.5);
  const rim2 = new THREE.DirectionalLight('#c8dcff', 1.0); rim2.position.set(5, 2.4, 6);
  const topL = new THREE.DirectionalLight('#eef2f8', .45); topL.position.set(1, 9, 2);
  scene.add(key, key.target, rim, rim2, topL);

  const TL = new THREE.TextureLoader();
  const tex = async (u, srgb) => { const t = await TL.loadAsync(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const [wD, wN, wR] = await Promise.all([tex('/core/assets/polyhaven/walnut_diff.jpg', true), tex('/core/assets/polyhaven/walnut_nor.jpg'), tex('/core/assets/polyhaven/walnut_rough.jpg')]);
  for (const t of [wD, wN, wR]) t.repeat.set(1.4, .75);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: '#bfb8ad', roughness: .95 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // the walnut slab
  const sw = SLAB.x1 - SLAB.x0, sd = SLAB.z1 - SLAB.z0, cx = (SLAB.x0 + SLAB.x1) / 2, cz = (SLAB.z0 + SLAB.z1) / 2;
  const walnut = new THREE.MeshStandardMaterial({ map: wD, normalMap: wN, roughnessMap: wR, roughness: 1, color: '#a48a76', normalScale: new THREE.Vector2(.6, .6) });
  const side = walnut.clone(); side.map = wD.clone(); side.map.repeat.set(3, .08); side.map.needsUpdate = true;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(sw, SH, sd), [side, side, walnut, walnut, side, side]);
  slab.position.set(cx, SH / 2, cz); slab.castShadow = slab.receiveShadow = true; scene.add(slab);

  // inlay (ash-coloured): a baseline under the stacks, a tick per stack, years, the rule, the deposit plan
  {
    const PX = 1400, C = { w: Math.round(sw * PX / 2), h: Math.round(sd * PX / 2) }, k = C.w / sw;
    const px = x => (x - SLAB.x0) * k, pz = z => (z - SLAB.z0) * k;
    const t = canvasTex(C.w, C.h, (x, w, h) => {
      x.strokeStyle = x.fillStyle = '#fff';
      x.lineWidth = 3; x.strokeRect(px(SLAB.x0 + .07), pz(SLAB.z0 + .07), (sw - .14) * k, (sd - .14) * k);
      x.lineWidth = 2.5; x.beginPath(); x.moveTo(px(-1.4), pz(.27)); x.lineTo(px(1.4), pz(.27)); x.stroke();
      x.textAlign = 'center'; x.textBaseline = 'middle';
      for (const s of STACKS) {
        x.lineWidth = 2.5; x.beginPath(); x.moveTo(px(s.x), pz(.21)); x.lineTo(px(s.x), pz(.33)); x.stroke();
        x.font = `500 ${Math.round(.085 * k)}px JBMono`; x.fillText(`${s.yrs} YRS`, px(s.x), pz(.43));
      }
      x.font = `500 ${Math.round(.05 * k)}px JBMono`; x.textAlign = 'left';
      x.fillText('$100 / MONTH · 7% / YEAR', px(-1.48), pz(.98));
      x.textAlign = 'right'; x.fillText('1 COIN = $1,000', px(1.48), pz(.98));
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const inlay = new THREE.Mesh(new THREE.PlaneGeometry(sw, sd), new THREE.MeshStandardMaterial({ color: '#eadfc8', alphaMap: t, transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
    inlay.rotation.x = -Math.PI / 2; inlay.position.set(cx, SH + .0006, cz); inlay.receiveShadow = true; scene.add(inlay);
  }

  // —— coins ——
  // reeded edge (bump stripes) and a raised rim on the faces; ruler coins: same face, blackened edge
  const reed = canvasTex(256, 8, (x, w, h) => { for (let i = 0; i < w; i++) { const v = 128 + 110 * Math.sin(i / w * Math.PI * 2 * 8); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, h); } });
  reed.repeat.set(12, 1);
  const face = canvasTex(512, 512, (x, w) => {
    x.fillStyle = '#7a7a7a'; x.fillRect(0, 0, w, w);
    const g = x.createRadialGradient(w / 2, w / 2, w * .40, w / 2, w / 2, w * .5); g.addColorStop(0, '#7a7a7a'); g.addColorStop(.35, '#e8e8e8'); g.addColorStop(.75, '#e8e8e8'); g.addColorStop(1, '#9a9a9a');
    x.fillStyle = g; x.beginPath(); x.arc(w / 2, w / 2, w * .5, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#b0b0b0'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, w / 2, w * .28, 0, Math.PI * 2); x.stroke();
  });
  const mk = (color, rough, edgeColor) => {
    const s = new THREE.MeshStandardMaterial({ color: edgeColor || color, metalness: 1, roughness: rough + .04, bumpMap: reed, bumpScale: .75 });
    const f = new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough, bumpMap: face, bumpScale: 2.0 });
    return [s, f, f];
  };
  const MATS = {
    copper: mk('#c97c52', .30), copperR: mk('#c97c52', .30, '#6e5446'),
    gold: mk('#e9c46c', .22), goldR: mk('#e9c46c', .22, '#75613f'),
  };
  const geo = new THREE.CylinderGeometry(CR, CR, CT * .955, 72, 1);
  const groups = { copper: [], copperR: [], gold: [], goldR: [] };
  for (const c of COINS) { const g = (c.gold ? 'gold' : 'copper') + (c.ruler ? 'R' : ''); c.g = g; c.idx = groups[g].length; groups[g].push(c); }
  const meshes = {};
  for (const g in groups) {
    const m = new THREE.InstancedMesh(geo, MATS[g], groups[g].length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    for (const c of groups[g]) m.setColorAt(c.idx, new THREE.Color(c.shade, c.shade, c.shade));
    m.instanceColor.needsUpdate = true; scene.add(m); meshes[g] = m;
  }

  // —— the last object: a brass puck, the total engraved ——
  const pt = canvasTex(1024, 1024, (x, w) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); x.strokeStyle = x.fillStyle = '#3a2a14';
    x.lineWidth = 6; x.beginPath(); x.arc(512, 512, 478, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 2; x.beginPath(); x.arc(512, 512, 452, 0, Math.PI * 2); x.stroke();
    for (let a = 0; a < 40; a++) { const g = a / 40 * Math.PI * 2, r1 = a % 10 === 0 ? 410 : 430; x.lineWidth = a % 10 === 0 ? 5 : 2.5; x.beginPath(); x.moveTo(512 + 452 * Math.sin(g), 512 + 452 * Math.cos(g)); x.lineTo(512 + r1 * Math.sin(g), 512 + r1 * Math.cos(g)); x.stroke(); }
    x.textAlign = 'center';
    x.font = '500 58px JBMono'; x.fillText(LABELS.puckTop, 512, 340);
    x.font = '300 168px Inter'; x.fillText(LABELS.puckMid, 512, 580);
    x.font = '500 40px JBMono'; x.fillText('IN $48,000 · ADDED $214,481', 512, 690);
  }, true);
  pt.wrapS = pt.wrapT = THREE.ClampToEdgeWrapping;
  const brass = new THREE.MeshStandardMaterial({ color: '#cfae78', metalness: 1, roughness: .3 });
  const brassTop = new THREE.MeshStandardMaterial({ color: '#d9bb86', map: pt, metalness: 1, roughness: .28 });
  const puck = new THREE.Mesh(new THREE.CylinderGeometry(PUCK.r, PUCK.r, PUCK.h, 160), [brass, brassTop, brass]);
  puck.castShadow = puck.receiveShadow = true; scene.add(puck);

  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), ZERO = new THREE.Vector3();
  function pose(c, t) {
    const { s, k } = c;
    if (t < c.t0) { M4.compose(P.set(0, -5, 0), Q.identity(), ZERO); return M4; }
    let y = SH + CT * (k + .5), dx = 0, tilt = 0, tz = 0;
    const u = seg(t, c.t0, c.land);
    if (c.mode === 'hook') {                                         // gravity, one small damped bounce
      y += 1.1 * (1 - u * u);
      if (t > c.land) { const b = t - c.land; y += .03 * Math.exp(-b * 8) * Math.abs(Math.sin(b * 22)); tilt = .05 * Math.exp(-b * 7) * Math.sin(b * 30); }
    } else if (c.mode === 'c') y += .12 * (1 - eo(u));
    else {                                                            // fed: arrives from upper right, unwinding a tilt — "placed", not dropped
      const f = Math.pow(1 - u, 5), j = k;
      y += .55 * f; tz = 0; dx = 0; var dz = -.22 * f; tilt = (hash(j * 5.1) - .5) * .5 * f; tz = (hash(j * 2.3) - .5) * .3 * f;
    }
    P.set(s.x + c.jx + dx, y, s.z + c.jz + (typeof dz === 'number' ? dz : 0)); Q.setFromEuler(E.set(tilt, hash(s.i * 33 + k) * 6.28, tz)); M4.compose(P, Q, ONE); return M4;
  }
  function update(t, puckYaw) {
    for (const c of COINS) meshes[c.g].setMatrixAt(c.idx, pose(c, t));
    for (const g in meshes) meshes[g].instanceMatrix.needsUpdate = true;
    const t0 = T.puck - .5, u = seg(t, t0, T.puck);
    puck.visible = t > t0;
    let y = SH + PUCK.h / 2 + 2.4 * (1 - u * u);
    if (t > T.puck) { const b = t - T.puck; y += .014 * Math.exp(-b * 9) * Math.abs(Math.sin(b * 26)); }
    puck.position.set(PUCK.x, y, PUCK.z); puck.rotation.set(0, puckYaw + (1 - eo(u)) * .8, 0);
  }
  return { update };
}
