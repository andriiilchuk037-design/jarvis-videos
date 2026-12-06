// THE FILM — Season Zero · S1E01 «Zero to Town» (pilot), 9:16.
// Style «Desert Postcard»: golden-hour desert, flat shapes with long shadows, counters as licence plates.
// Every visual is a pure function of t; reveals are keyed to voice lines (ch.L[i]) and to word times in out/voice.json.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, ST = S.STORY;
  const P = {
    sky0: '#FFD9A0', sky1: '#FF9B6A', sky2: '#E2607A', sky3: '#5B3F8C', sun: '#FFF1C9',
    mesa: '#B4553F', mesaD: '#8E3F33', mesaF: '#D9785A', sand: '#F0C88E', sandD: '#DDA56C', sandL: '#F7DAA8',
    road: '#5A4250', dirt: '#B98A5E', dirtD: '#8F6542', gravel: '#B9AFA6', gravelD: '#8E847C',
    ink: '#2A1B2E', teal: '#169C97', tealD: '#0F726F', cream: '#FFF6E6', blue: '#1E4FA8', red: '#C8343B', redL: '#FF5A4E',
    gold: '#FFC23D', water: '#3FA7E0', waterL: '#8FD3F5', ruin: '#9C8F93', ruinD: '#7B6F74', win: '#FFD36B', yellow: '#F2B632', steel: '#A9B4BF',
  };
  const RF = 'Rubik', BF = 'Bungee';
  const GY = 1170; // ground line (screen)
  let VOICE = null, CAP = [];

  // ---------- small helpers ----------
  const popK = (t, t0, d = 0.32) => ease.outBack(clamp((t - t0) / d), 2.2);
  const stampK = (t, t0, d = 0.2) => { const a = clamp((t - t0) / d); return a <= 0 ? 0 : 1 + 0.4 * (1 - ease.outCubic(a)); };
  const fadeIn = (t, t0, d = 0.3) => clamp((t - t0) / d);
  const win = (t, a, b, d = 0.3) => clamp((t - a) / d) * (1 - clamp((t - b) / d));
  const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const text = (ctx, str, x, y, o = {}) => G.text(ctx, str, x, y, { fam: RF, weight: 900, color: P.ink, align: 'center', boil: 0, ...o });
  const btext = (ctx, str, x, y, o = {}) => G.text(ctx, str, x, y, { fam: BF, weight: 400, color: P.ink, align: 'center', boil: 0, ...o });
  const fitB = (ctx, str, maxW, size) => Math.min(size, (size * maxW) / G.measure(ctx, str, size, BF, 400));
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 5) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
  function poly(ctx, pts, fill) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
  function sticker(ctx, x, y, w, h, r, fill, sh = 8, lw = 5) { rr(ctx, x + sh, y + sh, w, h, r, 'rgba(42,27,46,0.55)'); rr(ctx, x, y, w, h, r, fill, P.ink, lw); }
  function chip(ctx, str, x, y, fill, size = 34, color = P.ink, font = RF) {
    const w = G.measure(ctx, str, size, font, font === BF ? 400 : 900);
    sticker(ctx, x - w / 2 - 22, y - size * 1.05, w + 44, size * 1.55, size * 0.75, fill, 6, 4);
    (font === BF ? btext : text)(ctx, str, x, y, { size, color });
  }
  function popChip(ctx, t, t0, str, x, y, fill, size = 34, color = P.ink, rot = 0, tEnd = Infinity, font = RF) {
    if (t < t0) return; const a = 1 - clamp((t - tEnd) / 0.3); if (a <= 0) return;
    const k = popK(t, t0); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); chip(ctx, str, 0, 0, fill, size, color, font); ctx.restore();
  }
  function bigSticker(ctx, t, t0, str, x, y, fill, size = 90, color = P.cream, rot = -0.03, a = 1) {
    if (t < t0 || a <= 0.01) return;
    const k = stampK(t, t0), fs = fitB(ctx, str, 860, size), w = G.measure(ctx, str, fs, BF, 400);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    sticker(ctx, -w / 2 - 34, -fs * 0.92, w + 68, fs * 1.32, 24, fill, 10, 6); btext(ctx, str, 0, 0, { size: fs, color }); ctx.restore();
  }
  function stamp(ctx, t, t0, str, x, y, color = P.red, size = 80, rot = -0.1, a = 1) {
    if (t < t0 || a <= 0.01) return;
    const k = stampK(t, t0, 0.18), w = G.measure(ctx, str, size, BF, 400);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    rr(ctx, -w / 2 - 28, -size * 0.92, w + 56, size * 1.25, 16, 'rgba(255,246,230,0.92)', color, 9);
    btext(ctx, str, 0, 0, { size, color }); ctx.restore();
  }
  function cross(ctx, x, y, s, k) { // red X drawn in two strokes
    if (k <= 0) return; ctx.save(); ctx.strokeStyle = P.red; ctx.lineWidth = 16 * s; ctx.lineCap = 'round';
    const a = clamp(k * 2), b = clamp(k * 2 - 1);
    ctx.beginPath(); ctx.moveTo(x - 50 * s, y - 50 * s); ctx.lineTo(x - 50 * s + 100 * s * a, y - 50 * s + 100 * s * a);
    if (b > 0) { ctx.moveTo(x + 50 * s, y - 50 * s); ctx.lineTo(x + 50 * s - 100 * s * b, y - 50 * s + 100 * s * b); }
    ctx.stroke(); ctx.restore();
  }
  function arrow(ctx, x1, y1, x2, y2, color = P.ink, lw = 7) {
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1); ctx.translate(x2, y2); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-18, -14); ctx.lineTo(-18, 14); ctx.closePath(); ctx.fill(); ctx.restore();
  }

  // ---------- the world ----------
  function sky(ctx, t, dim = 0) {
    const g = ctx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, P.sky3); g.addColorStop(0.45, P.sky2); g.addColorStop(0.8, P.sky1); g.addColorStop(1, P.sky0);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, GY + 2);
    const sx = 560, sy = GY - 300 - 6 * Math.sin(t * 0.3), r = 200;
    const gl = ctx.createRadialGradient(sx, sy, r * 0.6, sx, sy, r * 2.8); gl.addColorStop(0, 'rgba(255,241,201,0.5)'); gl.addColorStop(1, 'rgba(255,241,201,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, GY);
    ctx.fillStyle = P.sun; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill();
    ctx.fillStyle = P.sky1; for (let i = 0; i < 4; i++) ctx.fillRect(sx - r, sy + r * (0.15 + i * 0.22), r * 2, r * (0.05 + i * 0.03));
    if (dim) { ctx.fillStyle = `rgba(42,27,46,${dim})`; ctx.fillRect(0, 0, W, H); }
  }
  function mesa(ctx, X, base, w, h) {
    poly(ctx, [[X, base], [X + w * 0.12, base - h], [X + w * 0.88, base - h], [X + w, base]], P.mesaF);
    poly(ctx, [[X + w * 0.6, base - h], [X + w * 0.88, base - h], [X + w, base], [X + w * 0.72, base]], P.mesa);
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 1; i < 4; i++) ctx.fillRect(X + w * 0.1, base - h + (h * i) / 4, w * 0.8, 3);
  }
  function mesas(ctx, off = 0) { mesa(ctx, -160 - off * 0.3, GY, 520, 210); mesa(ctx, 640 - off * 0.3, GY, 560, 260); }
  function ground(ctx, off = 0) {
    ctx.fillStyle = P.sand; ctx.fillRect(0, GY, W, H - GY); ctx.fillStyle = P.sandD; ctx.fillRect(0, GY, W, 14);
    for (let i = 0; i < 60; i++) { const x = ((hash(i) * 1600 - off) % 1600 + 1600) % 1600 - 260, y = GY + 40 + hash(i + 9) * (H - GY - 60); ctx.fillStyle = i % 3 ? 'rgba(143,101,66,0.25)' : 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, 6 + hash(i + 3) * 10, 3 + hash(i + 5) * 4, 0, 0, 7); ctx.fill(); }
  }
  function shadow(ctx, X, base, w, len) { poly(ctx, [[X, base], [X + w, base], [X + w + len, base + len * 0.3], [X + len, base + len * 0.3]], 'rgba(90,40,70,0.22)'); }
  const HC = ['#F2E2C4', '#9FD3C7', '#F7B8A2', '#C9B6E4', '#FFE08A'], RC = ['#C2493D', '#3E6E8E', '#7A4A8C', '#2F7F5F', '#B45B2A'];
  function house(ctx, X, base, w, h, i, ruined = true) {
    shadow(ctx, X, base, w, h * 0.8);
    const wall = ruined ? P.ruin : HC[i % 5], roof = ruined ? P.ruinD : RC[i % 5];
    ctx.fillStyle = wall; ctx.fillRect(X, base - h, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(X + w * 0.7, base - h, w * 0.3, h);
    if (ruined) { poly(ctx, [[X - 10, base - h], [X + w * 0.45, base - h - h * 0.5], [X + w * 0.55, base - h - h * 0.3], [X + w + 6, base - h + 8]], roof); ctx.fillStyle = P.sky1; ctx.fillRect(X + w * 0.5, base - h - h * 0.28, w * 0.18, h * 0.2); }
    else poly(ctx, [[X - 12, base - h], [X + w / 2, base - h - h * 0.55], [X + w + 12, base - h]], roof);
    ctx.fillStyle = ruined ? '#5E5458' : P.win; ctx.fillRect(X + w * 0.14, base - h * 0.72, w * 0.22, h * 0.24); ctx.fillRect(X + w * 0.62, base - h * 0.72, w * 0.22, h * 0.24);
    if (ruined) { ctx.strokeStyle = P.ruinD; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X + w * 0.6, base - h * 0.74); ctx.lineTo(X + w * 0.86, base - h * 0.46); ctx.moveTo(X + w * 0.86, base - h * 0.74); ctx.lineTo(X + w * 0.6, base - h * 0.46); ctx.stroke(); }
    ctx.fillStyle = ruined ? P.ruinD : P.ink; ctx.fillRect(X + w * 0.4, base - h * 0.4, w * 0.18, h * 0.4);
  }
  function tower(ctx, X, base, s, label, water = 0, t = 0) {
    shadow(ctx, X - 70 * s, base, 140 * s, 240 * s);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X - 60 * s, base); ctx.lineTo(X - 42 * s, base - 200 * s); ctx.moveTo(X + 60 * s, base); ctx.lineTo(X + 42 * s, base - 200 * s);
    ctx.moveTo(X - 55 * s, base - 50 * s); ctx.lineTo(X + 48 * s, base - 120 * s); ctx.moveTo(X + 55 * s, base - 50 * s); ctx.lineTo(X - 48 * s, base - 120 * s); ctx.stroke();
    rr(ctx, X - 95 * s, base - 330 * s, 190 * s, 140 * s, 18 * s, P.teal);
    ctx.fillStyle = P.tealD; ctx.fillRect(X + 40 * s, base - 322 * s, 50 * s, 124 * s);
    poly(ctx, [[X - 110 * s, base - 325 * s], [X, base - 400 * s], [X + 110 * s, base - 325 * s]], P.ink);
    ctx.fillStyle = P.cream; ctx.fillRect(X - 95 * s, base - 208 * s, 190 * s, 10 * s);
    if (label) btext(ctx, label, X - 4 * s, base - 238 * s, { size: 40 * s, color: P.cream });
  }
  function joshua(ctx, X, base, s) {
    ctx.strokeStyle = P.ink; ctx.lineCap = 'round'; ctx.lineWidth = 9 * s;
    ctx.beginPath(); ctx.moveTo(X, base); ctx.lineTo(X, base - 80 * s); ctx.lineTo(X - 30 * s, base - 120 * s); ctx.moveTo(X, base - 80 * s); ctx.lineTo(X + 28 * s, base - 130 * s); ctx.moveTo(X - 12 * s, base - 100 * s); ctx.lineTo(X - 8 * s, base - 140 * s); ctx.stroke();
    ctx.fillStyle = P.ink; for (const [a, b] of [[-30, -120], [28, -130], [-8, -140]]) { ctx.beginPath(); ctx.ellipse(X + a * s, base + b * s - 8 * s, 13 * s, 17 * s, 0, 0, 7); ctx.fill(); }
  }
  function tumble(ctx, X, base, r, rot) {
    ctx.save(); ctx.translate(X, base - r); ctx.rotate(rot); ctx.strokeStyle = '#8F6542'; ctx.lineWidth = 4;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(0, 0, r, r * (0.4 + 0.08 * i), i * 0.45, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  function sign(ctx, X, base, s) {
    ctx.fillStyle = P.ink; ctx.fillRect(X - 8 * s, base - 260 * s, 16 * s, 260 * s);
    ctx.save(); ctx.translate(X, base - 290 * s); ctx.rotate(-0.04);
    rr(ctx, -200 * s + 8, -90 * s + 10, 400 * s, 190 * s, 14 * s, 'rgba(42,27,46,0.5)');
    rr(ctx, -200 * s, -90 * s, 400 * s, 190 * s, 14 * s, '#2F7F5F', P.cream, 6 * s);
    btext(ctx, 'RUSTWATER', 0, -12 * s, { size: 54 * s, color: P.cream });
    text(ctx, 'NEVADA', 0, 32 * s, { size: 26 * s, color: P.cream, weight: 800 });
    rr(ctx, -80 * s, 46 * s, 160 * s, 42 * s, 8 * s, P.cream); text(ctx, 'POP. 0', 0, 78 * s, { size: 30 * s, color: P.red });
    ctx.restore();
  }
  function wheel(ctx, x, y, r) { ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#8A7F86'; ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, 7); ctx.fill(); }
  function truck(ctx, X, base, s, kind = 'flat', tip = 0, flip = false) { // X = rear of the truck, faces right
    ctx.save(); ctx.translate(X, base); if (flip) ctx.scale(-1, 1); ctx.scale(s, s);
    shadow(ctx, 0, 0, 260, 60);
    // cab
    rr(ctx, 190, -120, 80, 92, 10, P.redL, P.ink, 4); rr(ctx, 205, -108, 50, 36, 6, P.waterL);
    ctx.fillStyle = P.ink; ctx.fillRect(0, -34, 270, 14);
    if (kind === 'dump') {
      ctx.save(); ctx.translate(10, -34); ctx.rotate(-tip * 0.55); rr(ctx, -10, -88, 190, 88, 6, P.yellow, P.ink, 4);
      if (tip < 0.6) { ctx.fillStyle = P.gravel; ctx.beginPath(); ctx.ellipse(85, -88, 90, 22, 0, Math.PI, 0); ctx.fill(); } ctx.restore();
    } else if (kind === 'tank') {
      rr(ctx, 0, -110, 180, 78, 39, P.steel, P.ink, 4); ctx.fillStyle = P.water; ctx.fillRect(30, -82, 120, 20); text(ctx, 'WATER', 90, -64, { size: 22, color: P.cream });
    } else {
      rr(ctx, 0, -70, 180, 36, 4, '#C99A6B', P.ink, 4); ctx.fillStyle = '#A97B4F'; for (let i = 0; i < 4; i++) ctx.fillRect(10 + i * 42, -64, 34, 24);
    }
    wheel(ctx, 50, -14, 22); wheel(ctx, 110, -14, 22); wheel(ctx, 230, -14, 22);
    ctx.restore();
  }
  function grader(ctx, X, base, s) {
    ctx.save(); ctx.translate(X, base); ctx.scale(s, s); shadow(ctx, -20, 0, 300, 50);
    ctx.fillStyle = P.yellow; ctx.fillRect(-10, -70, 280, 26); rr(ctx, 170, -150, 90, 84, 8, P.yellow, P.ink, 4); rr(ctx, 186, -138, 58, 40, 6, P.waterL);
    rr(ctx, -20, -96, 70, 40, 6, P.yellow, P.ink, 4);
    ctx.fillStyle = P.ink; ctx.fillRect(80, -44, 120, 10); ctx.fillStyle = P.steel; ctx.fillRect(70, -30, 140, 14); // blade
    wheel(ctx, 10, -22, 24); wheel(ctx, 230, -22, 24); wheel(ctx, 175, -22, 24);
    ctx.restore();
  }
  function roller(ctx, X, base, s, t) {
    ctx.save(); ctx.translate(X, base); ctx.scale(s, s); shadow(ctx, -40, 0, 260, 50);
    rr(ctx, 40, -120, 150, 70, 8, P.yellow, P.ink, 4); rr(ctx, 80, -170, 70, 54, 6, P.yellow, P.ink, 4); rr(ctx, 92, -160, 46, 30, 4, P.waterL);
    ctx.fillStyle = P.steel; ctx.beginPath(); ctx.arc(0, -46, 46, 0, 7); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.translate(0, -46); ctx.rotate(t * 3); ctx.strokeStyle = 'rgba(42,27,46,0.4)'; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.stroke(); ctx.restore();
    wheel(ctx, 170, -26, 26);
    ctx.restore();
  }
  function rig(ctx, X, base, s, t) {
    ctx.save(); ctx.translate(X, base); ctx.scale(s, s); shadow(ctx, -60, 0, 120, 60);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(0, -260); ctx.lineTo(60, 0); ctx.moveTo(-40, -90); ctx.lineTo(40, -90); ctx.moveTo(-22, -170); ctx.lineTo(22, -170); ctx.stroke();
    rr(ctx, -80, -30, 160, 30, 6, P.redL, P.ink, 4);
    ctx.strokeStyle = P.steel; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, -250); ctx.lineTo(0, 120); ctx.stroke();
    // drill bit spinning underground
    ctx.save(); ctx.translate(0, 120); ctx.rotate(t * 6); ctx.fillStyle = P.ink; poly(ctx, [[-14, -10], [14, -10], [0, 24]], P.ink); ctx.restore();
    ctx.restore();
  }
  function drop(ctx, x, y, s, fill = P.water) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -46); ctx.bezierCurveTo(30, -10, 36, 8, 36, 20); ctx.arc(0, 20, 36, 0, Math.PI); ctx.bezierCurveTo(-36, 8, -30, -10, 0, -46); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
  function bolt(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); poly(ctx, [[8, -50], [-28, 6], [-2, 6], [-10, 50], [28, -8], [2, -8]], P.gold); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
  function wifi(ctx, x, y, s) { ctx.save(); ctx.translate(x, y + 26 * s); ctx.strokeStyle = P.ink; ctx.lineCap = 'round'; for (let i = 1; i <= 3; i++) { ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.arc(0, 0, 22 * i * s, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke(); } ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(0, 0, 8 * s, 0, 7); ctx.fill(); ctx.restore(); }

  // ---------- HUD: licence plates ----------
  function dayAt(t) { const [a, b] = ST.dayRun; return t < a ? 1 : t > b ? ST.DAY_END : 1 + Math.floor((ST.DAY_END - 1) * clamp((t - a) / (b - a))); }
  function budgetAt(t) { const k = ease.inOutCubic(clamp((t - ST.budgetDropT) / 1.4)); return ST.BUDGET0 - ST.ROAD * k; }
  function plate(ctx, x, y, w, label, value, col, pulse = 0) {
    const h = w * 0.5, k = 1 + 0.12 * pulse;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-w / 2, -h / 2);
    if (pulse > 0) { ctx.save(); ctx.globalAlpha = pulse * 0.6; rr(ctx, -10, -10, w + 20, h + 20, 20, null, P.gold, 8); ctx.restore(); }
    rr(ctx, 6, 8, w, h, 14, 'rgba(42,27,46,0.5)'); rr(ctx, 0, 0, w, h, 14, P.cream, P.ink, 5); rr(ctx, 9, 9, w - 18, h - 18, 9, null, P.blue, 3);
    for (const [a, b] of [[22, 20], [w - 22, 20], [22, h - 20], [w - 22, h - 20]]) { ctx.fillStyle = '#b9ad9c'; ctx.beginPath(); ctx.arc(a, b, 4.5, 0, 7); ctx.fill(); }
    text(ctx, label, w / 2, h * 0.3, { size: h * 0.16, color: P.red });
    btext(ctx, value, w / 2, h * 0.8, { size: fitB(ctx, value, w - 44, h * 0.42), color: col });
    ctx.restore();
  }
  const pulseAt = (t, ts) => ts.reduce((a, t0) => Math.max(a, t >= t0 ? Math.max(0, 1 - (t - t0) / 0.6) * Math.sin(Math.min(1, (t - t0) / 0.15) * Math.PI / 2) : 0), 0);
  function hud(ctx, t) {
    const B = S.byId, L = (id, i) => B[id].L[i];
    rr(ctx, W / 2 - 230, 222, 460, 44, 22, 'rgba(42,27,46,0.72)');
    text(ctx, 'SEASON ZERO  ·  S1 EP 1', W / 2, 254, { size: 26, color: P.cream, weight: 900 });
    const w = 280, y = 284, xs = [60, 60 + w + 15, 60 + 2 * (w + 15)];
    plate(ctx, xs[0], y, w, 'DAY', `${dayAt(t)}/365`, P.red, pulseAt(t, [L('hook', 2) + 1.9, L('fix', 0) + 0.3, L('result', 0) + 0.2]));
    plate(ctx, xs[1], y, w, 'POP', `0/${ST.GOAL}`, P.blue, pulseAt(t, [L('hook', 1) + 2.1, L('hook', 3) + 0.6, L('result', 2) + 0.5]));
    plate(ctx, xs[2], y, w, 'BUDGET', `$${fmt(budgetAt(t))}`, P.tealD, pulseAt(t, [L('hook', 2) + 0.6, ST.budgetDropT, ST.budgetDropT + 1.4, L('result', 1) + 0.3]));
  }

  // ---------- captions: the spoken line, word by word; numbers as digits ----------
  const NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  const MUL = { hundred: 100, thousand: 1000, million: 1000000 };
  const bare = (w) => w.toLowerCase().replace(/[^a-z-]/g, '');
  const isNumW = (w) => { const b = bare(w); return b in NUM || b in MUL || b.split('-').every((p) => p in NUM) && b.includes('-'); };
  function numVal(ws) { let total = 0, cur = 0; for (const w of ws) { const b = bare(w); if (b === 'a' || b === 'and') continue; if (b in MUL) { const m = MUL[b]; if (m === 100) cur = (cur || 1) * 100; else { total += (cur || 1) * m; cur = 0; } } else cur += b.split('-').reduce((a, p) => a + (NUM[p] || 0), 0); } return total + cur; }
  function buildCaptions() {
    CAP = [];
    if (!VOICE || !VOICE.lines) return;
    for (const ln of VOICE.lines) {
      const ws = ln.words, out = [];
      for (let i = 0; i < ws.length; i++) {
        const w = ws[i].w, nxt = ws[i + 1] ? bare(ws[i + 1].w) : '';
        const startsNum = isNumW(w) || (bare(w) === 'a' && (nxt === 'hundred' || nxt === 'thousand'));
        if (startsNum && !(bare(w) === 'one' && (!ws[i + 1] || nxt === 'more'))) {
          let j = i; const run = [];
          while (j < ws.length && (isNumW(ws[j].w) || ((bare(ws[j].w) === 'a' || bare(ws[j].w) === 'and') && ws[j + 1] && isNumW(ws[j + 1].w)))) { run.push(ws[j].w); if (/[.,?!]$/.test(ws[j].w)) { j++; break; } j++; }
          const punct = (ws[j - 1].w.match(/[.,?!]+$/) || [''])[0];
          let str = fmt(numVal(run)), end = ws[j - 1].end;
          if (ws[j] && /^dollars?$/.test(bare(ws[j].w))) { str = '$' + str; end = ws[j].end; const p2 = (ws[j].w.match(/[.,?!]+$/) || [''])[0]; j++; out.push({ w: str + p2, t: ws[i].t, end, num: true }); }
          else out.push({ w: str + punct, t: ws[i].t, end, num: true });
          i = j - 1; continue;
        }
        out.push({ w, t: ws[i].t, end: ws[i].end, num: false });
      }
      CAP.push({ t: ln.t, end: ln.end, words: out });
    }
  }
  function captions(ctx, t) {
    const ln = CAP.find((l) => t >= l.t - 0.05 && t <= l.end + 0.3); if (!ln) return;
    const size = 64, maxW = 880, ws = ln.words;
    ctx.save(); ctx.font = `900 ${size}px ${RF}`;
    const rows = [[]]; let rw = 0; const sp = ctx.measureText(' ').width;
    for (const w of ws) { const ww = ctx.measureText(w.w).width; if (rw && rw + sp + ww > maxW) { rows.push([]); rw = 0; } rows[rows.length - 1].push({ ...w, ww }); rw += (rw ? sp : 0) + ww; }
    let ai = 0; ws.forEach((w, i) => { if (t >= w.t - 0.02) ai = i; });
    const active = ws[ai]; let ri = rows.findIndex((r) => r.some((w) => w.t === active.t));
    const p0 = Math.floor(Math.max(0, ri) / 2) * 2, show = rows.slice(p0, p0 + 2);
    show.forEach((row, k) => {
      const tw = row.reduce((a, w) => a + w.ww, 0) + sp * (row.length - 1); let x = W / 2 - tw / 2; const y = 1392 + k * 76;
      for (const w of row) {
        const said = t >= w.t - 0.02, cur = w === row.find((q) => q.t === active.t);
        const col = w.num ? P.gold : said ? P.cream : 'rgba(255,246,230,0.45)';
        const sc = cur ? 1 + 0.08 * Math.max(0, 1 - (t - w.t) / 0.25) : 1;
        ctx.save(); ctx.translate(x + w.ww / 2, y); ctx.scale(sc, sc);
        ctx.lineJoin = 'round'; ctx.strokeStyle = P.ink; ctx.lineWidth = 14; ctx.textAlign = 'center'; ctx.strokeText(w.w, 0, 0); ctx.fillStyle = col; ctx.fillText(w.w, 0, 0);
        ctx.restore(); x += w.ww + sp;
      }
    });
    ctx.restore();
  }

  // ---------- scenes ----------
  function townRow(ctx, t, ox = 0) {
    joshua(ctx, 90 - ox, GY + 10, 1.0);
    house(ctx, 150 - ox, GY, 150, 130, 0); house(ctx, 340 - ox, GY, 120, 105, 1);
    tower(ctx, 640 - ox, GY + 6, 0.9, 'RW');
    house(ctx, 760 - ox, GY, 140, 120, 2); house(ctx, 940 - ox, GY, 120, 100, 3);
    joshua(ctx, 1100 - ox, GY + 10, 0.8);
  }
  function hook(ctx, t, c) {
    const L = c.L, drift = t * 6;
    sky(ctx, t); mesas(ctx, drift); ground(ctx, drift);
    ctx.save(); const z = 1.22 + 0.04 * Math.min(1, t / 8); ctx.translate(W / 2, GY); ctx.scale(z, z); ctx.translate(-W / 2, -GY);
    townRow(ctx, t, drift * 0.6);
    // tumbleweed rolls through
    const tx = lerp(-120, W + 120, clamp(t / 7)); tumble(ctx, tx, GY + 60, 38, t * 4); ctx.restore();
    sign(ctx, 250, GY + 300, 0.9);
    // the deal: a whole town for $1
    if (t < L[1] + 0.2) {
      const a = 1 - clamp((t - L[1]) / 0.25);
      ctx.save(); ctx.globalAlpha = a;
      bigSticker(ctx, t, 0.0, 'I BOUGHT THIS TOWN', W / 2, 620, P.cream, 66, P.ink, 0.03);
      bigSticker(ctx, t, L[0] + 1.85, 'FOR $1', W / 2, 800, P.gold, 170, P.ink, -0.05);
      stamp(ctx, t, L[0] + 2.3, 'SOLD', W / 2 + 250, 930, P.red, 76, 0.16);
      ctx.restore();
    }
    // the town in numbers
    popChip(ctx, t, L[1] + 0.1, '14 HOUSES', 300, 760, P.cream, 36, P.ink, -0.04, L[2]);
    popChip(ctx, t, L[1] + 1.0, 'A WATER TOWER', 700, 640, P.cream, 36, P.ink, 0.04, L[2]);
    stamp(ctx, t, L[1] + 2.1, '0 PEOPLE', W / 2, 900, P.red, 92, -0.08, 1 - clamp((t - L[2] + 0.1) / 0.3));
    // the mission
    if (t >= L[2]) {
      const a = win(t, L[2], L[4] + 0.2);
      ctx.save(); ctx.globalAlpha = a;
      bigSticker(ctx, t, L[2] + 0.6, '$1,000,000', W / 2, 720, P.tealD, 96);
      bigSticker(ctx, t, L[2] + 1.9, '365 DAYS', W / 2, 870, P.red, 80, P.cream, 0.03);
      if (t >= L[3]) bigSticker(ctx, t, L[3] + 0.6, 'GOAL: 100 PEOPLE', W / 2, 1020, P.blue, 64, P.cream, -0.02);
      ctx.restore();
    }
    // the twist: you vote
    if (t >= L[4]) {
      bigSticker(ctx, t, L[4] + 0.3, 'YOU DECIDE', W / 2, 720, P.gold, 120, P.ink, -0.05);
      if (t >= L[5]) {
        popChip(ctx, t, L[5] + 2.2, 'VOTE  A  or  B', W / 2, 890, P.cream, 48, P.ink, 0.03, Infinity, BF);
        popChip(ctx, t, L[5] + 2.9, 'EVERY EPISODE · IN THE COMMENTS', W / 2, 1000, P.tealD, 32, P.cream, -0.02);
      }
    }
  }
  function tour(ctx, t, c) {
    const L = c.L, k = clamp((t - c.t) / (c.next - c.t)), pan = lerp(0, 380, ease.inOutQuad(k));
    sky(ctx, t); mesas(ctx, pan); ground(ctx, pan);
    ctx.save(); ctx.translate(-pan * 0.8, 0);
    house(ctx, 120, GY, 150, 130, 0); house(ctx, 320, GY, 120, 105, 1); tower(ctx, 600, GY + 6, 0.9, 'RW');
    house(ctx, 760, GY, 140, 120, 2); house(ctx, 960, GY, 120, 100, 3); house(ctx, 1150, GY, 160, 135, 4); joshua(ctx, 1380, GY + 10, 1);
    ctx.restore();
    // welcome sign slides in
    const sk = ease.outBack(clamp((t - L[0]) / 0.5), 1.4); if (sk > 0) { ctx.save(); ctx.translate(lerp(-300, 0, sk), 0); sign(ctx, 300, GY + 330, 1.05); ctx.restore(); }
    popChip(ctx, t, L[1], 'LAST FAMILY LEFT 20+ YEARS AGO', W / 2, 600, P.cream, 32, P.ink, -0.02, L[2]);
    // no water / no power / no internet
    if (t >= L[2]) {
      const a = 1 - clamp((t - L[4]) / 0.3);
      ctx.save(); ctx.globalAlpha = a;
      [[drop, 250], [bolt, 540], [wifi, 830]].forEach(([fn, x], i) => {
        const t0 = L[2] + i * 0.7; if (t < t0 - 0.15) return; const kk = popK(t, t0 - 0.15);
        ctx.save(); ctx.translate(x, 700); ctx.scale(kk, kk); rr(ctx, -95 + 6, -95 + 8, 190, 190, 30, 'rgba(42,27,46,0.5)'); rr(ctx, -95, -95, 190, 190, 30, P.cream, P.ink, 5); fn(ctx, 0, 0, 1.3); ctx.restore();
        cross(ctx, x, 700, 1.1, clamp((t - t0) / 0.25));
      });
      ctx.restore();
    }
    if (t >= L[3]) { ctx.fillStyle = `rgba(42,27,46,${0.35 * fadeIn(t, L[3], 0.4)})`; ctx.fillRect(0, 0, W, H); }
    stamp(ctx, t, L[4], 'NO WAY IN', W / 2, 780, P.red, 110, -0.08);
  }
  function mapCard(ctx, t, c) {
    const L = c.L, x0 = 90, y0 = 500, w = 900, h = 760;
    rr(ctx, x0 + 10, y0 + 12, w, h, 26, 'rgba(42,27,46,0.5)'); rr(ctx, x0, y0, w, h, 26, '#F6E3C0', P.ink, 6);
    // topo lines
    ctx.strokeStyle = 'rgba(143,101,66,0.25)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(x0 + 600, y0 + 300, 120 + i * 60, 70 + i * 36, 0.2, 0, 7); ctx.stroke(); }
    // highway (left) with a car
    ctx.fillStyle = P.road; ctx.fillRect(x0 + 70, y0 + 20, 70, h - 40); ctx.fillStyle = P.win; for (let y = y0 + 40; y < y0 + h - 40; y += 60) ctx.fillRect(x0 + 101, y, 8, 34);
    const cy = y0 + 40 + ((t * 120) % (h - 120)); rr(ctx, x0 + 82, cy, 22, 40, 6, P.redL, P.ink, 3);
    text(ctx, 'HWY', x0 + 105, y0 + h - 60, { size: 26, color: P.cream });
    // dirt road to town
    const rx0 = x0 + 140, rx1 = x0 + 720, ry = y0 + 430, gap0 = x0 + 290, gap1 = x0 + 580;
    const roadIn = clamp((t - L[0]) / 0.9);
    ctx.strokeStyle = P.dirt; ctx.lineWidth = 30; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(rx0, ry); ctx.lineTo(lerp(rx0, rx1, roadIn), ry); ctx.stroke();
    // town (water tower + houses, tiny)
    tower(ctx, x0 + 780, ry + 40, 0.36, null); rr(ctx, x0 + 700, ry + 50, 46, 34, 4, P.ruin); rr(ctx, x0 + 820, ry + 40, 40, 30, 4, P.ruin);
    text(ctx, 'RUSTWATER', x0 + 780, ry + 120, { size: 30 });
    if (roadIn > 0.5) { // 6 miles bracket
      const a = fadeIn(t, L[0] + 0.5); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(rx0, ry - 70); ctx.lineTo(rx1, ry - 70); ctx.moveTo(rx0, ry - 84); ctx.lineTo(rx0, ry - 56); ctx.moveTo(rx1, ry - 84); ctx.lineTo(rx1, ry - 56); ctx.stroke();
      chip(ctx, '6 MILES', (rx0 + rx1) / 2, ry - 86, P.cream, 34, P.ink, BF); ctx.restore();
    }
    // flash flood: a river cuts through, 3 miles of road gone
    if (t >= L[1]) {
      const fk = clamp((t - L[1]) / 0.8);
      ctx.fillStyle = '#F6E3C0'; ctx.fillRect(gap0, ry - 20, (gap1 - gap0) * fk, 40);
      for (let i = 0; i < 9; i++) { const xx = gap0 + (gap1 - gap0) * (i / 8) * fk; ctx.fillStyle = P.dirtD; ctx.beginPath(); ctx.ellipse(xx, ry + 22 * Math.sin(i * 2.1), 16, 9, i, 0, 7); ctx.fill(); }
      ctx.strokeStyle = P.water; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.beginPath();
      for (let yy = y0 + 20; yy <= y0 + h - 20; yy += 10) { const xx = (gap0 + gap1) / 2 + 120 * Math.sin((yy - y0) / 110 + 0.6) * fk; yy === y0 + 20 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); } ctx.stroke();
      ctx.strokeStyle = P.waterL; ctx.lineWidth = 6; ctx.setLineDash([24, 26]); ctx.lineDashOffset = -t * 160; ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.strokeStyle = P.red; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(gap0, ry + 70); ctx.lineTo(gap1, ry + 70); ctx.moveTo(gap0, ry + 56); ctx.lineTo(gap0, ry + 84); ctx.moveTo(gap1, ry + 56); ctx.lineTo(gap1, ry + 84); ctx.stroke(); ctx.restore();
      popChip(ctx, t, L[1] + 0.4, '3 MILES WASHED OUT', (gap0 + gap1) / 2, ry + 130, P.redL, 32, P.cream);
    }
  }
  function road(ctx, t, c) {
    const L = c.L;
    sky(ctx, t, 0.15); mesas(ctx, 0); ground(ctx, 0);
    mapCard(ctx, t, c);
    // no road → no trucks → no pipes, lumber, people
    if (t >= L[2]) {
      ctx.fillStyle = `rgba(42,27,46,${0.55 * fadeIn(t, L[2], 0.3)})`; ctx.fillRect(0, 0, W, H);
      const k = popK(t, L[2]); ctx.save(); ctx.translate(W / 2, 760); ctx.scale(k, k); truck(ctx, -135, 60, 1, 'flat'); ctx.restore(); cross(ctx, W / 2, 700, 1.6, clamp((t - L[2] - 0.3) / 0.3));
      if (t >= L[3]) {
        ['PIPES', 'LUMBER', 'PEOPLE'].forEach((s, i) => { const t0 = L[3] + 0.45 + i * 0.55; popChip(ctx, t, t0, s, 220 + i * 320, 1000, P.cream, 40, P.ink, (i - 1) * 0.04, Infinity, BF); if (t > t0 + 0.2) { ctx.save(); ctx.strokeStyle = P.red; ctx.lineWidth = 10; ctx.lineCap = 'round'; const ww = 120 * clamp((t - t0 - 0.2) / 0.2); ctx.beginPath(); ctx.moveTo(220 + i * 320 - 110, 985); ctx.lineTo(220 + i * 320 - 110 + ww * 1.8, 985); ctx.stroke(); ctx.restore(); } });
      }
    }
  }
  // the washout, side view: a ravine between x 250 and 830 that gets filled
  const RX0 = 230, RX1 = 850, RD = 220, RTOP = GY;
  function fix(ctx, t, c) {
    const L = c.L;
    sky(ctx, t);
    ctx.save(); ctx.translate(0, -200); mesas(ctx, 0);
    ctx.fillStyle = P.sand; ctx.fillRect(0, GY, W, H - GY + 200);
    // underground cut: strata
    ctx.fillStyle = '#E6B47A'; ctx.fillRect(0, GY + 40, W, H - GY + 200); ctx.fillStyle = '#D29A62'; ctx.fillRect(0, GY + 150, W, H + 200);
    // ravine
    const fillK = ease.inOutQuad(clamp((t - L[3] - 0.2) / 2.2)), gravK = clamp((t - L[4] - 0.4) / 1.4), packK = clamp((t - L[4] - 1.6) / 1.6);
    poly(ctx, [[RX0, RTOP], [RX0 + 90, RTOP + RD], [RX1 - 90, RTOP + RD], [RX1, RTOP]], '#7A5A44');
    // trickle of water in the ravine (until filled)
    if (fillK < 1) { ctx.save(); ctx.globalAlpha = 1 - fillK; ctx.fillStyle = P.water; ctx.fillRect(RX0 + 100, RTOP + RD - 26, RX1 - RX0 - 200, 26); ctx.restore(); }
    // fill rises
    if (fillK > 0) { const fy = RTOP + RD - RD * fillK; poly(ctx, [[RX0 + 90 * (1 - fillK * 0.0) - 90 * fillK * 0 , RTOP + RD], [RX1 - 90, RTOP + RD], [lerp(RX1 - 90, RX1, fillK), fy], [lerp(RX0 + 90, RX0, fillK), fy]], P.dirt); }
    // culvert: steel pipe through the fill, water flowing under the road
    if (t >= L[5]) {
      const a = fadeIn(t, L[5], 0.4), cy = RTOP + RD - 70;
      ctx.save(); ctx.globalAlpha = a;
      for (const px of [430, 650]) { // pipe ends seen head-on: the flood runs through them, under the road
        const k = popK(t, L[5] + (px - 430) / 900); ctx.save(); ctx.translate(px, cy - 10); ctx.scale(k, k);
        ctx.fillStyle = P.steel; ctx.beginPath(); ctx.arc(0, 0, 74, 0, 7); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke();
        ctx.fillStyle = '#3B2C3A'; ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.clip(); ctx.fillStyle = P.water; ctx.fillRect(-60, 14 + 4 * Math.sin(t * 5 + px), 120, 60);
        ctx.fillStyle = P.waterL; for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(0, 30, 10 + ph * 40, Math.PI, 0); ctx.fill(); } ctx.restore();
        ctx.strokeStyle = 'rgba(42,27,46,0.35)'; ctx.lineWidth = 3; for (let r = 62; r < 74; r += 5) { ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); }
        ctx.restore();
      }
      ctx.restore();
      popChip(ctx, t, L[5] + 0.8, 'FLOOD GOES UNDER', W / 2, cy + 120, P.water, 34, P.cream);
    }
    // road surface: dirt edges + gravel layer + packed stripes
    ctx.fillStyle = P.dirt; ctx.fillRect(0, GY - 6, RX0, 20); ctx.fillRect(RX1, GY - 6, W - RX1, 20);
    if (gravK > 0) {
      const gx1 = lerp(RX0 - 40, W, gravK); ctx.fillStyle = P.gravel; ctx.fillRect(0, GY - 22, gx1, 26);
      for (let i = 0; i < 90; i++) { const xx = hash(i) * gx1, yy = GY - 20 + hash(i + 7) * 20; ctx.fillStyle = i % 2 ? P.gravelD : '#D7CEC6'; ctx.beginPath(); ctx.arc(xx, yy, 3 + hash(i + 2) * 3, 0, 7); ctx.fill(); }
      if (packK > 0) { ctx.fillStyle = 'rgba(42,27,46,0.12)'; ctx.fillRect(0, GY - 22, W * packK, 6); }
    }
    // machines
    if (t >= L[3] && t < L[4] + 0.3) { const gk = clamp((t - L[3]) / 2.6); grader(ctx, lerp(-320, W + 40, gk), GY - (fillK > 0.5 ? 0 : 0), 0.9); }
    if (t >= L[4] && t < L[5]) {
      const dk = clamp((t - L[4]) / 0.8), tip = clamp((t - L[4] - 0.6) / 0.6) * (1 - clamp((t - L[4] - 1.8) / 0.4));
      truck(ctx, lerp(W + 60, 640, ease.outCubic(dk)), GY - 22, 0.9, 'dump', tip, true);
      if (tip > 0.3) for (let i = 0; i < 18; i++) { const ph = ((t * 3 + hash(i)) % 1); ctx.fillStyle = P.gravelD; ctx.beginPath(); ctx.arc(640 - 20 - hash(i + 4) * 120, GY - 140 + ph * 120, 6, 0, 7); ctx.fill(); }
      const rk = clamp((t - L[4] - 1.6) / 1.8); if (rk > 0) roller(ctx, lerp(-260, W + 80, rk), GY - 22, 0.85, t);
    }
    ctx.restore();
    // labels
    stamp(ctx, t, L[0] + 0.3, 'DAY 1', W / 2, 640, P.red, 90, -0.06, 1 - clamp((t - L[1] + 0.1) / 0.3));
    if (t >= L[1] && t < L[3]) {
      const a = 1 - clamp((t - L[3] + 0.3) / 0.3); ctx.save(); ctx.globalAlpha = a;
      popChip(ctx, t, L[1], 'ASPHALT', 300, 640, P.cream, 44, P.ink, -0.03, Infinity, BF);
      if (t > L[1] + 0.3) { ctx.strokeStyle = P.red; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(170, 625); ctx.lineTo(170 + 260 * clamp((t - L[1] - 0.3) / 0.2), 625); ctx.stroke(); }
      popChip(ctx, t, L[1] + 0.6, 'GRAVEL ✓', 780, 640, P.gold, 44, P.ink, 0.03, Infinity, BF);
      bigSticker(ctx, t, L[2] + 1.0, '$40K–$120K', W / 2, 840, P.tealD, 96);
      popChip(ctx, t, L[2] + 1.6, 'PER MILE · TYPICAL US COST', W / 2, 960, P.cream, 30);
      ctx.restore();
    }
    if (t >= L[6]) { // the receipt
      const k = ease.outBack(clamp((t - L[6]) / 0.45), 1.5);
      ctx.save(); ctx.translate(W / 2, lerp(-300, 760, k)); ctx.rotate(-0.03);
      rr(ctx, -300 + 8, -170 + 10, 600, 340, 14, 'rgba(42,27,46,0.5)'); rr(ctx, -300, -170, 600, 340, 14, P.cream, P.ink, 5);
      ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(42,27,46,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-260, -80); ctx.lineTo(260, -80); ctx.stroke(); ctx.setLineDash([]);
      btext(ctx, 'RECEIPT', 0, -110, { size: 40 }); text(ctx, 'Gravel road', -250, -28, { size: 38, align: 'left' }); text(ctx, '3 miles × ~$45,000', -250, 22, { size: 34, align: 'left', color: P.tealD, weight: 800 });
      if (t >= L[7]) { text(ctx, 'TOTAL', -250, 100, { size: 48, align: 'left' }); btext(ctx, '$135,000', 250, 104, { size: 60, align: 'right', color: P.red }); }
      ctx.restore();
      stamp(ctx, t, L[7] + 0.6, 'PAID', W / 2 + 190, 640, P.red, 70, 0.15);
    }
  }
  function result(ctx, t, c) {
    const L = c.L;
    sky(ctx, t); mesas(ctx, 0); ground(ctx, 0);
    // the new gravel road from the left edge into town
    poly(ctx, [[0, GY + 140], [W, GY + 40], [W, GY + 110], [0, GY + 240]], P.gravel);
    for (let i = 0; i < 70; i++) { const xx = hash(i) * W, yy = lerp(GY + 150, GY + 50, xx / W) + hash(i + 3) * 70; ctx.fillStyle = P.gravelD; ctx.beginPath(); ctx.arc(xx, yy, 3, 0, 7); ctx.fill(); }
    house(ctx, 420, GY, 140, 120, 0); tower(ctx, 700, GY + 6, 0.9, 'RW'); house(ctx, 830, GY, 130, 110, 2); house(ctx, 220, GY, 120, 100, 1);
    const tk = ease.outCubic(clamp((t - L[0]) / 3.2)); truck(ctx, lerp(-420, 520, tk), lerp(GY + 220, GY + 120, tk), 1.05, 'flat');
    popChip(ctx, t, L[0] + 0.2, 'DAY 20 · FIRST TRUCK', W / 2, 600, P.gold, 36, P.ink, -0.02, L[1] + 0.2, BF);
    popChip(ctx, t, L[1] + 0.3, '$865,000 LEFT', W / 2, 600, P.cream, 44, P.tealD, 0.02, L[2], BF);
    if (t >= L[2]) {
      stamp(ctx, t, L[2] + 0.5, 'POP: STILL 0', W / 2, 640, P.red, 80, -0.06, 1 - clamp((t - L[3]) / 0.3));
    }
    if (t >= L[3]) { // empty water tower
      const k = popK(t, L[3] + 0.2); ctx.save(); ctx.translate(700, 650); ctx.scale(k, k); rr(ctx, -110 + 6, -110 + 8, 220, 220, 34, 'rgba(42,27,46,0.5)'); rr(ctx, -110, -110, 220, 220, 34, P.cream, P.ink, 5); drop(ctx, 0, -6, 1.5, 'rgba(63,167,224,0.25)'); ctx.restore();
      cross(ctx, 700, 650, 1.2, clamp((t - L[3] - 0.6) / 0.3));
      popChip(ctx, t, L[3] + 0.9, 'NO WATER = NO PEOPLE', 400, 860, P.redL, 34, P.cream);
    }
  }
  function card(ctx, t, t0, x, y, letter, title, sub, col, drawIt) {
    if (t < t0) return; const k = popK(t, t0, 0.4), w = 420, h = 560;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(letter === 'A' ? -0.025 : 0.025);
    rr(ctx, -w / 2 + 10, -h / 2 + 12, w, h, 30, 'rgba(42,27,46,0.55)'); rr(ctx, -w / 2, -h / 2, w, h, 30, P.cream, P.ink, 6);
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2 + 16, -h / 2 + 16, w - 32, 330, 20); ctx.clip();
    const g = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 + 340); g.addColorStop(0, P.sky2); g.addColorStop(1, P.sky0); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, 340);
    ctx.fillStyle = P.sand; ctx.fillRect(-w / 2, -h / 2 + 260, w, 120); drawIt(ctx, 0, -h / 2 + 266); ctx.restore();
    rr(ctx, -w / 2 + 16, -h / 2 + 16, w - 32, 330, 20, null, P.ink, 4);
    ctx.beginPath(); ctx.arc(-w / 2 + 50, -h / 2 + 50, 44, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke(); btext(ctx, letter, -w / 2 + 50, -h / 2 + 68, { size: 52, color: P.cream });
    btext(ctx, title[0], 0, 95, { size: fitB(ctx, title[0], w - 40, 46) }); btext(ctx, title[1], 0, 148, { size: fitB(ctx, title[1], w - 40, 46), color: col });
    text(ctx, sub, 0, 210, { size: 30, weight: 800, color: 'rgba(42,27,46,0.7)' });
    ctx.restore();
  }
  function vote(ctx, t, c) {
    const L = c.L;
    sky(ctx, t, 0.35); ground(ctx, 0);
    ctx.fillStyle = 'rgba(42,27,46,0.35)'; ctx.fillRect(0, GY, W, H - GY);
    const k = stampK(t, L[0]); if (k > 0) { ctx.save(); ctx.translate(W / 2, 565); ctx.scale(k, k); btext(ctx, "WHAT'S NEXT?", 4, 6, { size: 104, color: 'rgba(42,27,46,0.6)' }); btext(ctx, "WHAT'S NEXT?", 0, 0, { size: 104, color: P.gold }); ctx.restore(); }
    card(ctx, t, L[1], 265, 935, 'A', ['DRILL', 'A WELL'], 'and hope we hit water', P.blue, (cx, x, gy) => { rig(cx, x, gy, 0.85, t); });
    card(ctx, t, L[2], 735, 935, 'B', ['TRUCK', 'WATER IN'], 'every single week', P.red, (cx, x, gy) => { truck(cx, x - 125, gy, 0.85, 'tank'); });
    if (t >= L[3]) {
      const pk = 1 + 0.05 * Math.sin((t - L[3]) * 7), a = fadeIn(t, L[3]);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 1272); ctx.scale(pk, pk);
      rr(ctx, -330 + 8, -54 + 10, 660, 108, 54, 'rgba(42,27,46,0.55)'); rr(ctx, -330, -54, 660, 108, 54, P.gold, P.ink, 6);
      btext(ctx, 'COMMENT  A  OR  B', 0, 18, { size: 50 }); ctx.restore();
    }
  }

  // the cliffhanger: a letter from someone who used to live here (she arrives in E02)
  function envelope(ctx, x, y, w, h, open) {
    rr(ctx, x - w / 2 + 10, y - h / 2 + 12, w, h, 18, 'rgba(42,27,46,0.55)');
    rr(ctx, x - w / 2, y - h / 2, w, h, 18, '#F3E3C4', P.ink, 6);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 8, y + h / 2 - 8); ctx.lineTo(x, y + 10); ctx.lineTo(x + w / 2 - 8, y + h / 2 - 8); ctx.stroke();
    const fy = y - h / 2 + (h * 0.62) * (1 - 2 * open);
    ctx.fillStyle = '#E9D2A6'; ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x, fy); ctx.lineTo(x + w / 2, y - h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (open < 0.5) { ctx.fillStyle = P.red; ctx.beginPath(); ctx.arc(x, y - h / 2 + h * 0.5 * (1 - 2 * open), 26, 0, 7); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.stroke(); }
  }
  function letter(ctx, t, c) {
    const L = c.L;
    sky(ctx, t, 0.42); mesas(ctx, 0); ground(ctx, 0);
    ctx.fillStyle = 'rgba(42,27,46,0.3)'; ctx.fillRect(0, GY, W, H - GY);
    house(ctx, 70, GY, 150, 125, 1); tower(ctx, 880, GY + 6, 0.8, 'RW'); house(ctx, 650, GY, 130, 110, 3);
    // house #7 — the window lights up when the letter is read
    const lit = fadeIn(t, L[2] + 1.6, 0.5);
    if (lit > 0) { const g = ctx.createRadialGradient(400, GY - 110, 20, 400, GY - 110, 300); g.addColorStop(0, `rgba(255,214,120,${0.55 * lit})`); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; ctx.fillRect(100, GY - 420, 600, 420); }
    house(ctx, 290, GY, 220, 180, 0);
    if (lit > 0) { ctx.fillStyle = `rgba(255,214,120,${lit})`; ctx.fillRect(290 + 220 * 0.14, GY - 180 * 0.72, 220 * 0.22, 180 * 0.24); }
    rr(ctx, 290 + 220 * 0.42, GY - 180 * 0.52, 34, 34, 6, P.cream, P.ink, 3); text(ctx, '7', 290 + 220 * 0.42 + 17, GY - 180 * 0.52 + 28, { size: 26, color: P.ink, weight: 900 });
    if (lit > 0.2) popChip(ctx, t, L[2] + 1.8, 'HOUSE #7', 400, GY - 260, P.gold, 34, P.ink, -0.04, Infinity, BF);
    // the envelope slides up and opens; the note rises out of it, then the envelope drops away
    if (t >= L[1]) {
      const up = ease.outBack(clamp((t - L[1]) / 0.55)), rise = ease.outCubic(clamp((t - L[2] + 0.2) / 0.6));
      const ey = lerp(1500, 820, up) + 1200 * ease.inCubic(clamp((t - L[2]) / 0.6));
      const open = clamp((t - L[1] - 0.9) / 0.4);
      if (ey < 2000) envelope(ctx, W / 2, ey, 520, 330, open);
      if (rise > 0) {
        const ny = lerp(820, 660, rise);
        ctx.save(); ctx.globalAlpha = rise; ctx.translate(W / 2, ny); ctx.rotate(-0.03 * rise); ctx.scale(0.6 + 0.4 * rise, 0.6 + 0.4 * rise);
        rr(ctx, -320 + 10, -170 + 12, 640, 340, 16, 'rgba(42,27,46,0.5)'); rr(ctx, -320, -170, 640, 340, 16, '#FFF8EA', P.ink, 5);
        ctx.strokeStyle = 'rgba(80,120,190,0.25)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-280, -95 + i * 62); ctx.lineTo(280, -95 + i * 62); ctx.stroke(); }
        ctx.font = 'italic 800 50px Rubik'; ctx.fillStyle = '#2E3F7A'; ctx.textAlign = 'center';
        const w1 = clamp((t - L[2] - 0.1) / 0.5), w2 = clamp((t - L[2] - 1.4) / 0.5), w3 = clamp((t - L[2] - 2.4) / 0.3);
        ctx.globalAlpha = rise * w1; ctx.fillText('I lived in house #7.', 0, -40);
        ctx.globalAlpha = rise * w2; ctx.fillText("I'm coming home.", 0, 30);
        ctx.globalAlpha = rise * w3; ctx.textAlign = 'right'; ctx.fillText('— M.', 270, 110);
        ctx.restore();
      }
    }
    if (t >= L[2] + 3.2) popChip(ctx, t, L[2] + 3.2, 'WHO IS M.?  ·  EPISODE 2', W / 2, 1272, P.cream, 38, P.ink, 0.02, Infinity, BF);
  }

  const SCENES = { hook, tour, road, fix, result, vote, letter };
  Studio.film({
    async init() {
      for (const w of ['500', '800', '900']) { const f = new FontFace('Rubik', `url(fonts/rubik-latin-${w}-normal.woff2)`, { weight: w }); document.fonts.add(f); await f.load(); }
      const b = new FontFace('Bungee', 'url(fonts/Bungee-Regular.ttf)'); document.fonts.add(b); await b.load();
      VOICE = await Studio.loadJSON('out/voice.json'); buildCaptions();
    },
    draw(ctx, t) {
      const chs = S.CHAPTERS; let ci = 0;
      for (let i = 0; i < chs.length; i++) if (t >= chs[i].t) ci = i;
      const c = chs[ci];
      SCENES[c.id](ctx, t, c);
      // a quick paper-swipe between chapters
      const since = t - c.t; if (ci > 0 && since < 0.22) { ctx.fillStyle = `rgba(255,246,230,${0.5 * (1 - since / 0.22)})`; ctx.fillRect(0, 0, W, H); }
      // the bottom strip under the captions (TikTok/Shorts UI lives here)
      const g = ctx.createLinearGradient(0, 1300, 0, 1520); g.addColorStop(0, 'rgba(42,27,46,0)'); g.addColorStop(1, 'rgba(42,27,46,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 1300, W, H - 1300);
      hud(ctx, t);
      captions(ctx, t);
    },
    post: { paper: 0, vignette: 0.06, grain: 0.012 },
    fadeOut: 0.6,
  });
})();
