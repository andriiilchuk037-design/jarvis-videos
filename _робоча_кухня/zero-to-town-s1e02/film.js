// THE FILM — Season Zero · S1E02 «Zero to Town»: water + Grandma Mae arrives, 9:16.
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
  function dayAt(t) { const [a, b] = ST.dayRun; return t < a ? ST.DAY0 : t > b ? ST.DAY_END : ST.DAY0 + Math.floor((ST.DAY_END - ST.DAY0) * clamp((t - a) / (b - a))); }
  function budgetAt(t) { const k = ease.inOutCubic(clamp((t - ST.budgetDropT) / 1.4)); return ST.BUDGET0 - ST.WELL * k; }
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
    text(ctx, 'SEASON ZERO  ·  S1 EP 2', W / 2, 254, { size: 26, color: P.cream, weight: 900 });
    const w = 280, y = 284, xs = [60, 60 + w + 15, 60 + 2 * (w + 15)];
    plate(ctx, xs[0], y, w, 'DAY', `${dayAt(t)}/365`, P.red, pulseAt(t, [0.2, ST.dayRun[1]]));
    plate(ctx, xs[1], y, w, 'POP', `${t >= ST.popT ? 1 : 0}/${ST.GOAL}`, P.blue, pulseAt(t, [ST.popT, ST.popT + 0.7]));
    plate(ctx, xs[2], y, w, 'BUDGET', `$${fmt(budgetAt(t))}`, P.tealD, pulseAt(t, [ST.budgetDropT, ST.budgetDropT + 1.4, L('bill', 1) + 0.3]));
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
        if (startsNum && !(bare(w) === 'one' && nxt === 'more')) {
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
      CAP.push({ t: ln.t, end: ln.end, words: out, mae: ln.who === 'mae' });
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
    if (ln.mae) chip(ctx, 'MAE', W / 2, 1316, P.teal, 30, P.cream, BF);
    show.forEach((row, k) => {
      const tw = row.reduce((a, w) => a + w.ww, 0) + sp * (row.length - 1); let x = W / 2 - tw / 2; const y = 1392 + k * 76;
      for (const w of row) {
        const said = t >= w.t - 0.02, cur = w === row.find((q) => q.t === active.t);
        const col = w.num ? P.gold : ln.mae ? (said ? '#8FF0E6' : 'rgba(143,240,230,0.45)') : said ? P.cream : 'rgba(255,246,230,0.45)';
        const sc = cur ? 1 + 0.08 * Math.max(0, 1 - (t - w.t) / 0.25) : 1;
        ctx.save(); ctx.translate(x + w.ww / 2, y); ctx.scale(sc, sc);
        ctx.lineJoin = 'round'; ctx.strokeStyle = P.ink; ctx.lineWidth = 14; ctx.textAlign = 'center'; ctx.strokeText(w.w, 0, 0); ctx.fillStyle = col; ctx.fillText(w.w, 0, 0);
        ctx.restore(); x += w.ww + sp;
      }
    });
    ctx.restore();
  }

  // ---------- Grandma Mae (81): grey bun, round glasses, teal cardigan, red scarf, brown suitcase "RW" ----------
  const SKIN = '#F0C4A0', HAIR = '#E3E0E6', SKIRT = '#5B3F8C';
  function maeMouth(t) {
    if (!VOICE || !VOICE.lines) return 0;
    const ln = VOICE.lines.find((l) => l.who === 'mae' && t >= l.t && t <= l.end); if (!ln) return 0;
    const w = ln.words.find((q) => t >= q.t && t <= q.end); if (!w) return 0.1;
    return 0.3 + 0.7 * Math.abs(Math.sin((t - w.t) * 17));
  }
  function mae(ctx, x, base, s, o = {}) {
    const { t = 0, pose = 'idle', bag = true, flip = false, k = 1 } = o;
    if (k <= 0) return;
    const mouth = maeMouth(t), blink = (t % 3.7) < 0.12;
    ctx.save(); ctx.translate(x, base); ctx.scale((flip ? -s : s) * k, s * k);
    ctx.lineWidth = 4; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const fs = (fn) => { fn(); ctx.fill(); ctx.stroke(); };
    ctx.fillStyle = 'rgba(90,40,70,0.22)'; ctx.beginPath(); ctx.ellipse(10, 2, 80, 12, 0, 0, 7); ctx.fill();
    if (bag) { // the old suitcase
      rr(ctx, 46, -74, 78, 70, 9, '#8A5A3B', P.ink, 4); ctx.fillStyle = '#6B4329'; ctx.fillRect(48, -46, 74, 8);
      ctx.beginPath(); ctx.moveTo(72, -74); ctx.lineTo(72, -86); ctx.lineTo(98, -86); ctx.lineTo(98, -74); ctx.stroke();
      rr(ctx, 58, -68, 36, 20, 4, P.cream, P.ink, 2); text(ctx, 'RW', 76, -52, { size: 14, color: P.red });
    }
    // legs + shoes
    ctx.fillStyle = SKIN; fs(() => { ctx.beginPath(); ctx.rect(-20, -64, 12, 58); }); fs(() => { ctx.beginPath(); ctx.rect(8, -64, 12, 58); });
    ctx.fillStyle = P.ink; ctx.beginPath(); ctx.ellipse(-17, -5, 17, 8, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(17, -5, 17, 8, 0, 0, 7); ctx.fill();
    // skirt
    ctx.fillStyle = SKIRT; fs(() => { ctx.beginPath(); ctx.moveTo(-34, -152); ctx.lineTo(34, -152); ctx.lineTo(48, -58); ctx.lineTo(-48, -58); ctx.closePath(); });
    // left arm (hangs)
    ctx.fillStyle = P.teal; fs(() => { ctx.beginPath(); ctx.roundRect(-56, -232, 22, 92, 11); });
    ctx.fillStyle = SKIN; fs(() => { ctx.beginPath(); ctx.arc(-45, -136, 10, 0, 7); });
    // cardigan
    ctx.fillStyle = P.teal; fs(() => { ctx.beginPath(); ctx.roundRect(-40, -242, 80, 104, 22); });
    ctx.beginPath(); ctx.moveTo(0, -236); ctx.lineTo(0, -140); ctx.stroke();
    ctx.fillStyle = P.cream; for (const yy of [-208, -184, -160]) { ctx.beginPath(); ctx.arc(8, yy, 4, 0, 7); ctx.fill(); }
    // right arm by pose
    ctx.save(); ctx.translate(40, -228);
    const rot = pose === 'wave' ? -2.5 + 0.28 * Math.sin(t * 9) : pose === 'point' ? -1.75 : pose === 'cheer' ? -2.9 + 0.15 * Math.sin(t * 14) : -0.12;
    ctx.rotate(rot); ctx.fillStyle = P.teal; fs(() => { ctx.beginPath(); ctx.roundRect(-11, -4, 22, 90, 11); });
    ctx.fillStyle = SKIN; fs(() => { ctx.beginPath(); ctx.arc(0, 92, 10, 0, 7); }); ctx.restore();
    // scarf
    ctx.fillStyle = P.red; fs(() => { ctx.beginPath(); ctx.roundRect(-32, -254, 64, 20, 10); });
    fs(() => { ctx.beginPath(); ctx.moveTo(6, -240); ctx.lineTo(30, -196); ctx.lineTo(2, -204); ctx.closePath(); });
    // head
    ctx.fillStyle = SKIN; fs(() => { ctx.beginPath(); ctx.arc(0, -296, 40, 0, 7); });
    ctx.fillStyle = HAIR; fs(() => { ctx.beginPath(); ctx.arc(0, -296, 42, Math.PI * 1.08, Math.PI * 1.92); ctx.closePath(); });
    fs(() => { ctx.beginPath(); ctx.arc(-38, -300, 12, 0, 7); }); fs(() => { ctx.beginPath(); ctx.arc(38, -300, 12, 0, 7); });
    fs(() => { ctx.beginPath(); ctx.arc(0, -348, 21, 0, 7); });
    // face
    ctx.fillStyle = 'rgba(232,110,120,0.35)'; ctx.beginPath(); ctx.ellipse(-25, -278, 8, 6, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(25, -278, 8, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = P.ink;
    for (const ex of [-15, 15]) { if (blink) { ctx.beginPath(); ctx.moveTo(ex - 5, -294); ctx.lineTo(ex + 5, -294); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(ex, -294, 4.5, 0, 7); ctx.fill(); } }
    ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(-15, -294, 13, 0, 7); ctx.moveTo(28, -294); ctx.arc(15, -294, 13, 0, 7); ctx.moveTo(-2, -296); ctx.lineTo(2, -296); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -288); ctx.quadraticCurveTo(4, -280, 0, -278); ctx.stroke();
    if (mouth > 0.05) { ctx.fillStyle = '#7A2E3A'; ctx.beginPath(); ctx.ellipse(0, -268, 9, 3 + 8 * mouth, 0, 0, 7); ctx.fill(); }
    else { ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, -276, 10, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }
    ctx.restore();
  }
  const maeIn = (t, t0, d = 0.45) => ease.outBack(clamp((t - t0) / d), 1.6);

  function gravelRoad(ctx) {
    poly(ctx, [[0, GY + 140], [W, GY + 40], [W, GY + 110], [0, GY + 240]], P.gravel);
    for (let i = 0; i < 70; i++) { const xx = hash(i) * W, yy = lerp(GY + 150, GY + 50, xx / W) + hash(i + 3) * 70; ctx.fillStyle = P.gravelD; ctx.beginPath(); ctx.arc(xx, yy, 3, 0, 7); ctx.fill(); }
  }
  function house7(ctx, X, base, w, h, t, mark = 0) {
    house(ctx, X, base, w, h, 0);
    rr(ctx, X + w * 0.42, base - h * 0.52, 34, 34, 6, P.cream, P.ink, 3); text(ctx, '7', X + w * 0.42 + 17, base - h * 0.52 + 28, { size: 26, weight: 900 });
    if (mark > 0) { const bx = X + w * 0.5, by = base - h * 1.75 + 8 * Math.sin(t * 5); ctx.save(); ctx.globalAlpha = mark; ctx.fillStyle = P.gold; ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, by + 50); ctx.lineTo(bx - 25, by); ctx.lineTo(bx + 25, by); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  function confetti(ctx, t, t0, n = 40) {
    if (t < t0 || t > t0 + 2.5) return;
    const cols = [P.gold, P.redL, P.teal, P.cream, P.blue];
    for (let i = 0; i < n; i++) {
      const u = t - t0, x = W / 2 + (hash(i) - 0.5) * 300 + (hash(i + 1) - 0.5) * 900 * u, y = 640 - 700 * u * (0.6 + hash(i + 2) * 0.6) + 900 * u * u;
      ctx.save(); ctx.globalAlpha = 1 - clamp((u - 1.8) / 0.7); ctx.translate(x, y); ctx.rotate(u * 8 + i); ctx.fillStyle = cols[i % 5]; ctx.fillRect(-9, -5, 18, 10); ctx.restore();
    }
  }

  // ---------- scenes ----------
  function hook(ctx, t, c) {
    const L = c.L;
    sky(ctx, t); mesas(ctx, 0); ground(ctx, 0); gravelRoad(ctx);
    house(ctx, 930, GY, 130, 105, 3);
    house7(ctx, 650, GY, 220, 175, t, fadeIn(t, L[3] + 1.6, 0.4));
    // the truck rolls in and stops
    const tk = ease.outCubic(clamp((t - 0.1) / 3.0)); truck(ctx, lerp(-460, 40, tk), lerp(GY + 250, GY + 150, tk), 1.05, 'flat');
    // Mae climbs out
    const mk = maeIn(t, L[1] + 0.3);
    const pose = t >= L[2] && t < L[2] + 1.6 ? 'wave' : t >= ST.popT ? 'cheer' : 'idle';
    mae(ctx, 470, GY + 120, 1.0, { t, pose, k: mk });
    // the hook: E01's letter was from her
    if (t < L[1] + 0.4) {
      const a = 1 - clamp((t - L[1]) / 0.3); ctx.save(); ctx.globalAlpha = a;
      bigSticker(ctx, t, 0.15, 'M. IS HERE', W / 2, 660, P.gold, 130, P.ink, -0.04);
      popChip(ctx, t, 0.9, '"I\'M COMING HOME" — M.', W / 2, 800, P.cream, 34, '#2E3F7A', 0.03);
      ctx.restore();
    }
    // who she is
    popChip(ctx, t, L[3] + 0.3, 'MAE  ·  81', W / 2 + 60, 640, P.gold, 48, P.ink, -0.03, ST.popT - 0.1, BF);
    popChip(ctx, t, L[3] + 1.6, 'GREW UP IN HOUSE #7', W / 2 + 40, 760, P.cream, 36, P.ink, 0.02, ST.popT - 0.1);
    // population one
    if (t >= ST.popT) {
      stamp(ctx, t, ST.popT, 'POP: 1', W / 2, 650, P.blue, 120, -0.07);
      bigSticker(ctx, t, ST.popT + 0.35, 'FIRST RESIDENT!', W / 2, 820, P.redL, 70, P.cream, 0.03);
      confetti(ctx, t, ST.popT);
    }
  }
  function card(ctx, t, t0, x, y, letter, title, sub, col, drawIt, sc = 1) {
    if (t < t0) return; const k = popK(t, t0, 0.4) * sc, w = 420, h = 560;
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
  function choice(ctx, t, c) {
    const L = c.L;
    sky(ctx, t, 0.35); ground(ctx, 0); ctx.fillStyle = 'rgba(42,27,46,0.3)'; ctx.fillRect(0, GY, W, H - GY);
    const pickA = clamp((t - L[2] - 0.4) / 0.3);
    if (pickA > 0) { ctx.save(); ctx.globalAlpha = pickA; ctx.translate(275, 770); ctx.rotate(-0.025); rr(ctx, -175, -230, 350, 460, 34, null, P.gold, 14); ctx.restore(); }
    card(ctx, t, c.t + 0.1, 275, 770, 'A', ['DRILL', 'A WELL'], 'near the old well', P.blue, (cx, x, gy) => { derrick(cx, x, gy, 0.75, t); }, 0.78);
    card(ctx, t, c.t + 0.3, 805, 770, 'B', ['TRUCK', 'WATER IN'], 'every single week', P.red, (cx, x, gy) => { truck(cx, x - 125, gy, 0.85, 'tank'); }, 0.78);
    stamp(ctx, t, L[0] + 0.8, '0 VOTES', W / 2, 760, P.red, 110, -0.1, 1 - clamp((t - L[2] + 0.2) / 0.3));
    popChip(ctx, t, L[1] + 0.2, 'NO VOTES = MAE DECIDES', W / 2, 500, P.teal, 36, P.cream, -0.02, Infinity, BF);
    cross(ctx, 805, 770, 1.6, clamp((t - L[3] - 0.9) / 0.3));
    if (pickA > 0) popChip(ctx, t, L[2] + 0.5, 'MAE PICKS A', 275, 1030, P.gold, 36, P.ink, -0.03, Infinity, BF);
    const mk = ease.outCubic(clamp((t - L[1]) / 0.5));
    if (mk > 0) mae(ctx, W / 2 + 10, lerp(1750, 1330, mk), 1.2, { t, pose: t >= L[2] && t < L[3] ? 'point' : 'idle', bag: false });
  }
  function derrick(ctx, X, base, s, t) {
    ctx.save(); ctx.translate(X, base); ctx.scale(s, s); shadow(ctx, -60, 0, 120, 60);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(0, -260); ctx.lineTo(60, 0); ctx.moveTo(-40, -90); ctx.lineTo(40, -90); ctx.moveTo(-22, -170); ctx.lineTo(22, -170); ctx.stroke();
    rr(ctx, -80, -30, 160, 30, 6, P.redL, P.ink, 4);
    ctx.strokeStyle = P.steel; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, -250); ctx.lineTo(0, 0); ctx.stroke();
    ctx.restore();
  }
  // the drilling cut-away: surface at SY, 1 ft = FT px
  const SY = 640, FT = 1.55, DX = 600;
  const yFt = (ft) => SY + 20 + ft * FT;
  function depthAt(t) {
    const K = ST.depthKeys; if (t <= K[0][0]) return 0;
    for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], ease.inOutQuad(clamp((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))));
    return K[K.length - 1][1];
  }
  function drill(ctx, t, c) {
    const L = c.L, wet = clamp((t - ST.waterT) / 0.5), d = depthAt(t);
    ctx.save(); ctx.translate(0, SY - GY); sky(ctx, t); mesas(ctx, 0); ctx.restore();
    // strata
    const bands = [[0, 80, '#E6B47A'], [80, 200, '#D29A62'], [200, 320, '#B98A5E'], [320, 390, '#9C7356'], [390, 430, null], [430, 900, '#7B5E4A']];
    for (const [a, b, col] of bands) {
      ctx.fillStyle = col || `rgb(${lerp(110, 63, wet) | 0},${lerp(100, 140, wet) | 0},${lerp(110, 200, wet) | 0})`;
      ctx.fillRect(0, yFt(a), W, yFt(b) - yFt(a) + 1);
    }
    for (let i = 0; i < 80; i++) { const xx = hash(i) * W, yy = yFt(hash(i + 4) * 520); ctx.fillStyle = 'rgba(42,27,46,0.12)'; ctx.beginPath(); ctx.ellipse(xx, yy, 8 + hash(i + 2) * 14, 4 + hash(i + 3) * 5, 0, 0, 7); ctx.fill(); }
    if (wet > 0) { ctx.save(); ctx.globalAlpha = wet; text(ctx, 'WATER LAYER', 230, yFt(410) + 10, { size: 28, color: P.cream }); ctx.restore(); }
    ctx.fillStyle = P.sand; ctx.fillRect(0, SY, W, 22); ctx.fillStyle = P.sandD; ctx.fillRect(0, SY + 18, W, 6);
    // the old well: a ring of stones next to the rig
    ctx.fillStyle = P.ruin; ctx.beginPath(); ctx.ellipse(400, SY + 8, 52, 16, 0, 0, 7); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#3B2C3A'; ctx.beginPath(); ctx.ellipse(400, SY + 6, 32, 9, 0, 0, 7); ctx.fill();
    popChip(ctx, t, c.t + 0.4, 'OLD WELL', 400, SY - 40, P.cream, 26, P.ink, -0.03, L[1] - 0.6);
    // borehole + pipe + bit
    const by = yFt(d);
    ctx.fillStyle = '#2E2230'; ctx.fillRect(DX - 16, SY + 20, 32, by - SY - 20);
    ctx.strokeStyle = P.steel; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(DX, SY - 10); ctx.lineTo(DX, by); ctx.stroke();
    ctx.save(); ctx.translate(DX, by); ctx.scale(Math.cos(t * 14), 1); poly(ctx, [[-20, -6], [20, -6], [0, 30]], P.ink); ctx.restore();
    if (wet > 0) { ctx.fillStyle = P.water; ctx.fillRect(DX - 10, by - (by - SY) * wet, 20, (by - SY) * wet); }
    derrick(ctx, DX, SY + 8, 0.72, t);
    // dust while the bit turns
    const moving = d > 0 && d < 410 && Math.abs(depthAt(t + 0.05) - d) > 0.05;
    if (moving) for (let i = 0; i < 14; i++) { const ph = (t * 1.4 + hash(i)) % 1; ctx.fillStyle = `rgba(217,160,108,${0.7 * (1 - ph)})`; ctx.beginPath(); ctx.arc(DX + (hash(i + 5) - 0.5) * 220 * ph, SY - 10 - 90 * ph, 8 + 18 * ph, 0, 7); ctx.fill(); }
    // depth ruler on the right
    const RXr = 985; ctx.strokeStyle = P.cream; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(RXr, yFt(0)); ctx.lineTo(RXr, yFt(420)); ctx.stroke();
    for (const ft of [100, 200, 300, 400]) { ctx.beginPath(); ctx.moveTo(RXr - 22, yFt(ft)); ctx.lineTo(RXr, yFt(ft)); ctx.stroke(); text(ctx, `${ft}`, RXr - 58, yFt(ft) + 11, { size: 30, color: P.cream }); }
    if (d > 0) { rr(ctx, RXr - 190, by - 26, 120, 50, 12, P.gold, P.ink, 4); btext(ctx, `${Math.round(d)} FT`, RXr - 130, by + 12, { size: 26 }); }
    // "dry" marks at 100 / 200 / 300
    [[1, 100, 0.3], [2, 200, 0.2], [3, 300, 0.6]].forEach(([li, ft, dt]) => stamp(ctx, t, L[li] + dt, 'DRY', 330, yFt(ft) + 12, P.red, 52, -0.08, 1 - clamp((t - ST.waterT + 0.1) / 0.3)));
    // the price per foot before we start
    if (t < L[1] - 0.6) { const a = 1 - clamp((t - L[1] + 0.9) / 0.3); ctx.save(); ctx.globalAlpha = a; bigSticker(ctx, t, L[0] + 2.0, '$30–$70', W / 2, 900, P.tealD, 110); popChip(ctx, t, L[0] + 2.5, 'PER FOOT · NEVADA WELLS', W / 2, 1030, P.cream, 32); ctx.restore(); }
    stamp(ctx, t, L[3] + 0.9, 'STILL NOTHING', W / 2, 1110, P.red, 70, -0.05, 1 - clamp((t - L[4]) / 0.3));
    // Mae, by her father's well
    mae(ctx, 190, SY + 14, 0.6, { t, pose: t >= ST.waterT ? 'cheer' : t >= L[4] && t < L[5] ? 'point' : 'idle', bag: false });
    if (t >= L[4] && t < L[5] + 0.4) popChip(ctx, t, L[4] + 1.2, 'DADDY HIT WATER AT 400', 660, 560, P.teal, 34, P.cream, 0.02, L[5] + 0.2, BF);
    // WATER!
    if (wet > 0) {
      const u = t - ST.waterT;
      for (let i = 0; i < 26; i++) { const ph = (u * 1.3 + hash(i)) % 1, sp = (hash(i + 7) - 0.5) * 320; drop(ctx, DX + sp * ph, SY - 20 - 420 * ph + 520 * ph * ph, 0.28 * wet, P.water); }
      ctx.fillStyle = P.water; ctx.beginPath(); ctx.moveTo(DX - 14, SY); ctx.lineTo(DX - 4, SY - 180 * wet); ctx.lineTo(DX + 4, SY - 180 * wet); ctx.lineTo(DX + 14, SY); ctx.fill();
      bigSticker(ctx, t, ST.waterT + 0.05, 'WATER!', W / 2, 960, P.water, 160, P.cream, -0.05);
      popChip(ctx, t, ST.waterT + 0.6, 'AT 410 FEET', W / 2, 1100, P.cream, 40, P.ink, 0.03, Infinity, BF);
    }
  }
  function towerFill(ctx, X, base, s, k) { // water level inside the tank (behind the label band)
    if (k <= 0) return; const x0 = X - 95 * s, y0 = base - 330 * s, w = 190 * s, h = 140 * s;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 18 * s); ctx.clip();
    ctx.fillStyle = P.water; ctx.fillRect(x0, y0 + h * (1 - k), w, h * k);
    ctx.fillStyle = P.waterL; ctx.fillRect(x0, y0 + h * (1 - k), w, 6 * s); ctx.restore();
  }
  function bill(ctx, t, c) {
    const L = c.L, fillK = ease.inOutQuad(clamp((t - L[2] - 0.4) / 2.6));
    sky(ctx, t); mesas(ctx, 0); ground(ctx, 0); gravelRoad(ctx);
    house7(ctx, 40, GY, 200, 160, t);
    const TX = 760, TS = 1.25; tower(ctx, TX, GY + 6, TS, null); towerFill(ctx, TX, GY + 6, TS, 0.12 + 0.88 * fillK);
    btext(ctx, 'RW', TX - 4, GY + 6 - 238 * TS, { size: 40 * TS, color: P.cream });
    // a pipe from the well to the tower
    ctx.strokeStyle = P.steel; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(300, GY + 60); ctx.lineTo(TX - 40, GY + 60); ctx.lineTo(TX - 40, GY - 240 * TS); ctx.stroke();
    if (fillK > 0 && fillK < 1) for (let i = 0; i < 6; i++) { const ph = (t * 1.2 + i / 6) % 1; ctx.fillStyle = P.waterL; ctx.beginPath(); ctx.arc(lerp(300, TX - 40, clamp(ph * 2)), ph < 0.5 ? GY + 60 : lerp(GY + 60, GY - 240 * TS, (ph - 0.5) * 2), 7, 0, 7); ctx.fill(); }
    mae(ctx, 420, GY + 100, 0.95, { t, pose: t >= L[2] + 1.5 ? 'wave' : 'idle', bag: false, flip: true });
    // the receipt drops in, then away
    if (t >= L[0]) {
      const k = ease.outBack(clamp((t - L[0]) / 0.45), 1.5), away = ease.inCubic(clamp((t - L[2]) / 0.5));
      ctx.save(); ctx.translate(W / 2, lerp(-300, 770, k) + 1800 * away); ctx.rotate(-0.03);
      rr(ctx, -330 + 8, -200 + 10, 660, 400, 14, 'rgba(42,27,46,0.5)'); rr(ctx, -330, -200, 660, 400, 14, P.cream, P.ink, 5);
      btext(ctx, 'RECEIPT', 0, -140, { size: 40 });
      ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(42,27,46,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-290, -112); ctx.lineTo(290, -112); ctx.moveTo(-290, 50); ctx.lineTo(290, 50); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, 'Well: 410 ft × ~$45', -290, -60, { size: 34, align: 'left' }); text(ctx, '$18,450', 290, -60, { size: 34, align: 'right', color: P.tealD });
      text(ctx, 'Deep-well pump', -290, 0, { size: 34, align: 'left' }); text(ctx, '~$4,000', 290, 0, { size: 34, align: 'right', color: P.tealD });
      text(ctx, 'TOTAL', -290, 128, { size: 48, align: 'left' }); btext(ctx, '≈ $22,000', 290, 132, { size: 58, align: 'right', color: P.red });
      ctx.restore();
      stamp(ctx, t, L[0] + 1.1, 'PAID', W / 2 + 210, 610, P.red, 70, 0.15, 1 - clamp((t - L[2]) / 0.3));
    }
    popChip(ctx, t, L[1] + 0.3, '$843,000 LEFT', W / 2, 1110, P.cream, 44, P.tealD, 0.02, L[2], BF);
    if (fillK > 0) popChip(ctx, t, L[2] + 0.5, 'FIRST WATER IN 20 YEARS', W / 2, 620, P.water, 40, P.cream, -0.02, Infinity, BF);
  }
  function pylon(ctx, X, base, s) {
    ctx.save(); ctx.translate(X, base); ctx.scale(s, s); ctx.strokeStyle = P.ink; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-10, -220); ctx.moveTo(40, 0); ctx.lineTo(10, -220); ctx.moveTo(-70, -180); ctx.lineTo(70, -180); ctx.moveTo(-50, -140); ctx.lineTo(50, -140);
    ctx.moveTo(-34, -40); ctx.lineTo(28, -120); ctx.moveTo(34, -40); ctx.lineTo(-28, -120); ctx.stroke();
    ctx.strokeStyle = 'rgba(42,27,46,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, -180); ctx.quadraticCurveTo(-160, -150, -260, -175); ctx.moveTo(70, -180); ctx.quadraticCurveTo(160, -150, 260, -175); ctx.stroke();
    ctx.restore();
  }
  function solar(ctx, X, base, s) {
    ctx.save(); ctx.translate(X, base); ctx.scale(s, s);
    for (const dx of [-90, 70]) {
      ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(dx, 0); ctx.lineTo(dx, -50); ctx.stroke();
      poly(ctx, [[dx - 70, -40], [dx + 60, -40], [dx + 80, -100], [dx - 50, -100]], P.blue);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 1; i < 4; i++) { ctx.moveTo(dx - 70 + 130 * i / 4 + 5 * i, -40); ctx.lineTo(dx - 50 + 130 * i / 4 + 5 * i, -100); } ctx.moveTo(dx - 60, -70); ctx.lineTo(dx + 70, -70); ctx.stroke();
    }
    ctx.fillStyle = P.sun; ctx.beginPath(); ctx.arc(110, -200, 34, 0, 7); ctx.fill();
    ctx.restore();
  }
  function vote(ctx, t, c) {
    const L = c.L, cardsIn = t >= L[1];
    sky(ctx, t, 0.55); mesas(ctx, 0); ground(ctx, 0); ctx.fillStyle = 'rgba(42,27,46,0.4)'; ctx.fillRect(0, GY, W, H - GY);
    ctx.fillStyle = P.cream; ctx.beginPath(); ctx.arc(850, 560, 50, 0, 7); ctx.fill(); ctx.fillStyle = '#4A3560'; ctx.beginPath(); ctx.arc(872, 548, 46, 0, 7); ctx.fill(); // moon
    house7(ctx, 330, GY, 300, 230, t);
    if (!cardsIn) stamp(ctx, t, L[0] + 0.4, 'NO POWER', W / 2, 740, P.red, 100, -0.07);
    if (cardsIn) {
      ctx.fillStyle = `rgba(42,27,46,${0.45 * fadeIn(t, L[1], 0.3)})`; ctx.fillRect(0, 0, W, H);
      const k = stampK(t, L[1]); ctx.save(); ctx.translate(W / 2, 545); ctx.scale(k, k); btext(ctx, 'EPISODE 3:', 4, 6, { size: 50, color: 'rgba(42,27,46,0.6)' }); btext(ctx, 'EPISODE 3:', 0, 0, { size: 50, color: P.cream }); btext(ctx, 'POWER', 4, 96, { size: 90, color: 'rgba(42,27,46,0.6)' }); btext(ctx, 'POWER', 0, 90, { size: 90, color: P.gold }); ctx.restore();
    }
    card(ctx, t, L[1], 275, 945, 'A', ['RUN A', 'POWER LINE'], 'from the highway', P.blue, (cx, x, gy) => { pylon(cx, x, gy, 0.85); }, 0.95);
    card(ctx, t, L[2], 805, 945, 'B', ['GO', 'SOLAR'], 'panels + batteries', P.red, (cx, x, gy) => { solar(cx, x, gy, 0.95); }, 0.95);
    const mk = ease.outBack(clamp((t - L[4] + 0.3) / 0.45), 1.5);
    if (mk > 0) mae(ctx, 540, lerp(1700, 1290, mk), 0.8, { t, pose: 'wave', bag: false });
    if (t >= L[3]) {
      const pk = 1 + 0.05 * Math.sin((t - L[3]) * 7), a = fadeIn(t, L[3]);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 1272); ctx.scale(pk, pk);
      rr(ctx, -330 + 8, -54 + 10, 660, 108, 54, 'rgba(42,27,46,0.55)'); rr(ctx, -330, -54, 660, 108, 54, P.gold, P.ink, 6);
      btext(ctx, 'COMMENT  A  OR  B', 0, 18, { size: 50 }); ctx.restore();
    }
  }

  const SCENES = { hook, choice, drill, bill, vote };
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
      const since = t - c.t; if (ci > 0 && since < 0.22) { ctx.fillStyle = `rgba(255,246,230,${0.5 * (1 - since / 0.22)})`; ctx.fillRect(0, 0, W, H); }
      const g = ctx.createLinearGradient(0, 1300, 0, 1520); g.addColorStop(0, 'rgba(42,27,46,0)'); g.addColorStop(1, 'rgba(42,27,46,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 1300, W, H - 1300);
      hud(ctx, t);
      captions(ctx, t);
    },
    post: { paper: 0, vignette: 0.06, grain: 0.012 },
    fadeOut: 0.6,
  });
})();
