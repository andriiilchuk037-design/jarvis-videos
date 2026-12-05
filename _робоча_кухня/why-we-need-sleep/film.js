// THE FILM — "Why Do We Need Sleep?" (Why It Works #2). Blueprint style. Every visual is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { BEAT, ev, clock, T } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = S.SAFE;
  const CX = SAFE.x + SAFE.w / 2;
  const NAVY = '#13233F', NAVY2 = '#1B3157', PANEL_BG = 'rgba(12,24,46,0.72)', TEAL = '#5EE6D0', YEL = '#FFD24A', WHITE = '#F4F7FB', CORAL = '#FF7A59', SKY = '#7FB8FF', LILAC = '#C9A6FF', DIM = 'rgba(244,247,251,0.55)';
  const F = 'Rubik';
  const P = { x: CX - 400, y: 480, w: 800, h: 640 };
  const PC = { x: P.x + P.w / 2, y: P.y + P.h / 2 };
  const CAP_Y = 1210, BAR_Y = 1400;

  // ---------- helpers ----------
  const fit = (ctx, str, maxW, size, weight = 900) => Math.min(size, (size * maxW) / G.measure(ctx, str, size, F, weight));
  const stampK = (t, t0, d = 0.2) => { const a = clamp((t - t0) / d); return a <= 0 ? 0 : 1 + 0.35 * (1 - ease.outCubic(a)); };
  const popK = (t, t0, d = 0.3) => ease.outBack(clamp((t - t0) / d), 2.2);
  const TR = S.TRAVEL;
  const moveU = (t, t1) => ease.inOutCubic(clamp((t - (t1 - TR)) / TR));
  const preA = (t, t1) => clamp((t - (t1 - TR - 0.9)) / 0.25) * (1 - clamp((t - (t1 - TR)) / 0.15));
  function text(ctx, str, x, y, o) { G.text(ctx, str, x, y, { fam: F, weight: 900, color: WHITE, align: 'center', boil: 0, ...o }); }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 4) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function label(ctx, str, x, y, color, size = 30, a = 1) {
    if (a <= 0.01) return;
    const w = G.measure(ctx, str, size, F, 800);
    ctx.save(); ctx.globalAlpha *= a; rr(ctx, x - w / 2 - 16, y - size * 1.1, w + 32, size * 1.6, 12, NAVY, color, 3); text(ctx, str, x, y, { size, weight: 800, color }); ctx.restore();
  }
  function popLabel(ctx, t, t0, str, x, y, color, size) { if (t < t0) return; const k = popK(t, t0, 0.3); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); label(ctx, str, 0, 0, color, size); ctx.restore(); }
  function sparkle(ctx, x, y, t, t0, color = YEL) {
    const a = (t - t0) / 0.45; if (a < 0 || a > 1) return;
    const r = 30 * Math.sin(Math.PI * a);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * 0.8); ctx.fillStyle = color; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const ang = (i * Math.PI) / 4, rad = i % 2 ? r * 0.28 : r; ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function dotted(ctx, pts, color, alpha, head = true) {
    if (alpha <= 0.01 || pts.length < 2) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.setLineDash([1, 16]); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
    if (head) { const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1]; ctx.translate(x2, y2); ctx.rotate(Math.atan2(y2 - y1, x2 - x1)); ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -14); ctx.lineTo(-10, 14); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  // a fat force arrow from (x, y) along (dx, dy); len scales in
  function arrow(ctx, x, y, dx, dy, len, color, lw = 22, a = 1) {
    if (len <= 1 || a <= 0.01) return;
    const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n, hx = x + ux * len, hy = y + uy * len, hl = Math.min(lw * 2.2, len * 0.6);
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(hx - ux * hl * 0.8, hy - uy * hl * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - ux * hl - uy * hl * 0.7, hy - uy * hl + ux * hl * 0.7); ctx.lineTo(hx - ux * hl + uy * hl * 0.7, hy - uy * hl - ux * hl * 0.7); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ---------- the blueprint background ----------
  function bg(ctx, t, tint = TEAL) {
    ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, H);
    const gx = W * 0.5 + 80 * Math.sin(t * 0.25), gy = H * 0.4 + 60 * Math.cos(t * 0.2);
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 1100); g.addColorStop(0, NAVY2); g.addColorStop(1, 'rgba(19,35,63,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const off = (t * 12) % 90;
    ctx.strokeStyle = 'rgba(140,200,255,0.09)'; ctx.lineWidth = 2;
    for (let x = -90 + off; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = -90 + off; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(140,200,255,0.04)'; ctx.lineWidth = 1;
    for (let x = -90 + off; x < W; x += 22.5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = -90 + off; y < H; y += 22.5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }
  // the "figure" panel: dark glass with corner ticks and a FIG. label
  function panel(ctx, t, t0, fig, accent) {
    const k = lerp(0.9, 1, popK(t, t0, 0.35)), bob = 5 * Math.sin((t - t0) * Math.PI);
    ctx.save(); ctx.translate(PC.x, PC.y + bob); ctx.scale(k, k); ctx.translate(-PC.x, -PC.y);
    rr(ctx, P.x, P.y, P.w, P.h, 26, PANEL_BG, 'rgba(94,230,208,0.35)', 3);
    ctx.strokeStyle = accent; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const [cx, cy, sx, sy] of [[P.x, P.y, 1, 1], [P.x + P.w, P.y, -1, 1], [P.x, P.y + P.h, 1, -1], [P.x + P.w, P.y + P.h, -1, -1]]) {
      ctx.beginPath(); ctx.moveTo(cx + sx * 14, cy + sy * 54); ctx.lineTo(cx + sx * 14, cy + sy * 14); ctx.lineTo(cx + sx * 54, cy + sy * 14); ctx.stroke();
    }
    text(ctx, fig, P.x + 40, P.y + 52, { size: 24, weight: 800, color: accent, align: 'left', alpha: 0.85 });
    return () => ctx.restore();
  }

  // ---------- captions (words light up one by one) ----------
  function caption(ctx, items, t, t0, y, size0 = 56) {
    let size = size0;
    const toks = [];
    for (const it of items) {
      if (typeof it === 'string') it.split(/(\n)/).forEach((part) => { if (part === '\n') { toks.push({ nl: true }); return; } part.split(' ').filter(Boolean).forEach((w) => toks.push({ w })); });
      else toks.push({ w: it[0], color: it[1], bg: it[2] });
    }
    const lines = [[]]; toks.forEach((k) => (k.nl ? lines.push([]) : lines[lines.length - 1].push(k)));
    const lineW = (ln, sz) => ln.reduce((a, k, j) => a + G.measure(ctx, k.w, sz, F, 800) + (k.bg ? 28 : 0) + (j ? G.measure(ctx, ' ', sz, F, 800) : 0), 0);
    const widest = Math.max(...lines.map((ln) => lineW(ln, size)));
    if (widest > SAFE.w - 30) size = (size * (SAFE.w - 30)) / widest;
    const sp = G.measure(ctx, ' ', size, F, 800), pad = 14;
    let i = 0; const appear = clamp((t - t0) / 0.2);
    lines.forEach((ln, li) => {
      const ws = ln.map((k) => G.measure(ctx, k.w, size, F, 800) + (k.bg ? pad * 2 : 0));
      const gap = (k) => (/^[,.]/.test(k.w) ? 0 : sp);
      const total = ws.reduce((a, b) => a + b, 0) + ln.slice(1).reduce((a, k) => a + gap(k), 0);
      let x = CX - total / 2; const yy = y + li * size * 1.3 + (1 - appear) * 20;
      ln.forEach((k, j) => {
        if (j) x += gap(k);
        const a = appear * (t >= t0 + 0.2 + i * 0.11 ? 1 : 0.35);
        if (k.bg) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x + ws[j] / 2, yy - size * 0.35); ctx.rotate(-0.02); rr(ctx, -ws[j] / 2, -size * 0.66, ws[j], size * 1.25, 12, k.bg); ctx.restore(); G.text(ctx, k.w, x + pad, yy, { size, fam: F, weight: 800, color: k.color, boil: 0, alpha: a }); }
        else G.text(ctx, k.w, x, yy, { size, fam: F, weight: 800, color: k.color || WHITE, boil: 0, alpha: a });
        x += ws[j]; i++;
      });
    });
  }
  function header(ctx, t, st) {
    const a = clamp((t - st.t) / 0.15), lab = `PART ${+st.n} / ${S.steps.length}`, w = G.measure(ctx, lab, 30, F, 800) + 48;
    ctx.save(); ctx.globalAlpha = a; rr(ctx, CX - w / 2, 246, w, 50, 25, null, st.accent, 3); text(ctx, lab, CX, 282, { size: 30, weight: 800, color: st.accent }); ctx.restore();
    const size = fit(ctx, st.title, SAFE.w - 40, 120), k = stampK(t, st.t);
    ctx.save(); ctx.translate(CX, 405); ctx.scale(k, k); text(ctx, st.title, 0, 0, { size }); ctx.restore();
  }

  // =============== the sleep kit ===============
  // a brain, side view (front = left); (x, y) = centre, r = half-width
  function brainPath(ctx, x, y, r) {
    ctx.beginPath(); ctx.moveTo(x - r, y + r * 0.1);
    ctx.bezierCurveTo(x - r * 1.05, y - r * 0.55, x - r * 0.55, y - r * 0.82, x - r * 0.05, y - r * 0.78);
    ctx.bezierCurveTo(x + r * 0.55, y - r * 0.85, x + r * 1.05, y - r * 0.45, x + r, y + r * 0.05);
    ctx.bezierCurveTo(x + r * 1.02, y + r * 0.42, x + r * 0.7, y + r * 0.6, x + r * 0.35, y + r * 0.52);
    ctx.bezierCurveTo(x + r * 0.1, y + r * 0.62, x - r * 0.3, y + r * 0.62, x - r * 0.6, y + r * 0.5);
    ctx.bezierCurveTo(x - r * 0.9, y + r * 0.45, x - r * 1.02, y + r * 0.3, x - r, y + r * 0.1); ctx.closePath();
  }
  function brain(ctx, x, y, r, { color = LILAC, glow = 0, a = 1 } = {}) {
    ctx.save(); ctx.globalAlpha *= a;
    if (glow > 0) { ctx.shadowColor = color; ctx.shadowBlur = 40 * glow; }
    brainPath(ctx, x, y, r); ctx.fillStyle = 'rgba(201,166,255,0.14)'; ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); brainPath(ctx, x, y, r); ctx.clip();
    ctx.strokeStyle = color; ctx.globalAlpha *= 0.55; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    const folds = [[-0.7, -0.3, -0.35, -0.55, -0.1, -0.2], [-0.2, -0.65, 0.1, -0.35, 0.4, -0.6], [0.3, -0.2, 0.6, -0.35, 0.8, -0.05], [-0.75, 0.2, -0.45, 0.0, -0.15, 0.25], [-0.05, 0.05, 0.25, 0.25, 0.55, 0.1], [-0.45, -0.05, -0.2, 0.1, 0.0, -0.1]];
    for (const f of folds) { ctx.beginPath(); ctx.moveTo(x + f[0] * r, y + f[1] * r); ctx.quadraticCurveTo(x + f[2] * r, y + f[3] * r, x + f[4] * r, y + f[5] * r); ctx.stroke(); }
    ctx.restore();
    // brain stem + cerebellum
    ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + r * 0.25, y + r * 0.56); ctx.quadraticCurveTo(x + r * 0.3, y + r * 0.8, x + r * 0.2, y + r * 1.0); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + r * 0.62, y + r * 0.62, r * 0.28, r * 0.17, 0.2, 0, 7); ctx.stroke();
    ctx.restore();
  }
  // a sleeping head in profile (facing left), closed eye; (x, y) = centre of the skull
  function head(ctx, x, y, s, { t = 0, zz = 1, rise = 150 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = WHITE; ctx.lineWidth = 5; ctx.fillStyle = 'rgba(127,184,255,0.10)';
    ctx.beginPath(); ctx.moveTo(60, 150); ctx.bezierCurveTo(70, 100, 130, 60, 120, -20); ctx.bezierCurveTo(110, -120, 20, -150, -50, -130);
    ctx.bezierCurveTo(-110, -110, -130, -60, -125, -20); ctx.lineTo(-150, 30); ctx.lineTo(-128, 40); ctx.lineTo(-135, 62); ctx.lineTo(-124, 72); ctx.quadraticCurveTo(-128, 100, -95, 104); ctx.lineTo(-70, 108); ctx.lineTo(-60, 150);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-88, -12, 16, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.restore();
    if (zz > 0) for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = zz * Math.sin(Math.PI * ph); text(ctx, 'Z', x + s * (60 + ph * 110 + i * 10), y - s * (130 + ph * rise), { size: s * (34 + i * 14), color: SKY }); ctx.restore(); }
  }
  // an EEG-like trace in a box
  function eeg(ctx, x, y, w, amp, busy, t, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= 120; i++) { const u = i / 120, px = x + u * w, k = u * 40 + t * 8; const v = amp * (Math.sin(k * (1 + busy * 2.2)) * 0.6 + Math.sin(k * (2.7 + busy * 3.1) + 1) * 0.4 * (0.3 + busy)); i ? ctx.lineTo(px, y + v) : ctx.moveTo(px, y + v); }
    ctx.stroke(); ctx.restore();
  }
  // hypnogram helper: depth (0 awake .. 3 deep, REM drawn at 0.6) over hours
  const HYP = [[0, 0], [0.2, 1], [0.4, 2], [0.65, 3], [1.0, 3], [1.2, 2], [1.4, 0.6], [1.55, 0.6], [1.7, 1], [1.95, 2.2], [2.2, 3], [2.5, 2.4], [2.9, 0.6], [3.1, 0.6], [3.3, 1.2], [3.8, 2.2], [4.2, 1.5], [4.6, 0.6], [4.95, 0.6], [5.2, 1.3], [5.8, 1.8], [6.2, 0.6], [6.7, 0.6], [7.0, 1.2], [7.5, 0.6], [7.9, 0.4], [8.0, 0]];
  function hyp(ctx, x0, y0, w, h, uptoH, color) {
    const X = (hr) => x0 + (hr / 8) * w, Y = (d) => y0 + (d / 3) * h;
    ctx.save(); ctx.strokeStyle = 'rgba(244,247,251,0.25)'; ctx.lineWidth = 2;
    for (let d = 0; d <= 3; d++) { ctx.beginPath(); ctx.moveTo(x0, Y(d)); ctx.lineTo(x0 + w, Y(d)); ctx.stroke(); }
    ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath();
    let prev = HYP[0]; ctx.moveTo(X(prev[0]), Y(prev[1]));
    for (const p of HYP.slice(1)) { if (p[0] > uptoH) { const u = (uptoH - prev[0]) / (p[0] - prev[0]); if (u > 0) ctx.lineTo(X(lerp(prev[0], p[0], u)), Y(lerp(prev[1], p[1], u))); break; } ctx.lineTo(X(p[0]), Y(p[1])); prev = p; }
    ctx.stroke();
    // REM bars in lilac
    ctx.strokeStyle = LILAC; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (const [a, b2] of [[1.4, 1.55], [2.9, 3.1], [4.6, 4.95], [6.2, 6.7]]) if (uptoH > a) { ctx.beginPath(); ctx.moveTo(X(a), Y(0.6)); ctx.lineTo(X(Math.min(b2, uptoH)), Y(0.6)); ctx.stroke(); }
    ctx.restore();
    return { X, Y };
  }
  function lock(ctx, x, y, s, closed = 1, color = LILAC) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -30 - 18 * (1 - closed), 26, Math.PI, 0); ctx.lineTo(26, -30 + 18 * closed - 18 * (1 - closed) * 0); ctx.stroke();
    rr(ctx, -40, -30, 80, 66, 12, color); ctx.fillStyle = NAVY; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill(); ctx.restore();
  }
  // a lying body (side view, head left) on a bed line
  function body(ctx, x, y, s, color = WHITE) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(-230, -30, 34, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-190, -26); ctx.lineTo(40, -20); ctx.lineTo(230, -16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-150, -24); ctx.quadraticCurveTo(-60, -60, 20, -40); ctx.stroke();
    ctx.strokeStyle = 'rgba(244,247,251,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-290, 14); ctx.lineTo(290, 14); ctx.stroke();
    rr(ctx, -290, 14, 580, 24, 8, 'rgba(127,184,255,0.18)'); ctx.restore();
  }
  // a tiny running figure (in a dream bubble)
  function runner(ctx, x, y, s, t, color = YEL) {
    const p = Math.sin(t * 10);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -60, 14, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(-4, -6); ctx.moveTo(-4, -6); ctx.lineTo(-4 + 22 * p, 30); ctx.moveTo(-4, -6); ctx.lineTo(-4 - 22 * p, 30);
    ctx.moveTo(-2, -36); ctx.lineTo(-2 - 20 * p, -14); ctx.moveTo(-2, -36); ctx.lineTo(-2 + 20 * p, -14); ctx.stroke(); ctx.restore();
  }
  const rnd = (i) => { const h = Math.sin(i * 127.1 + 311.7) * 43758.5453; return h - Math.floor(h); };

  // =============== scenes ===============
  // the first 1.5 s: the payoff + a promise (stops the scroll)
  function scenePreview(ctx, t) {
    bg(ctx, t);
    const k = stampK(t, -0.06);
    ctx.save(); ctx.translate(CX, 390); ctx.scale(k, k); text(ctx, '1/3', 0, 0, { size: 200, color: YEL }); ctx.restore();
    text(ctx, 'of your life — asleep.', CX, 490, { size: fit(ctx, 'of your life — asleep.', SAFE.w - 60, 70) });
    head(ctx, CX - 20, 860, 1.25, { t, rise: 90 });
    if (t >= T(0, 1)) {
      const b = popK(t, T(0, 1), 0.3); ctx.save(); ctx.translate(CX, 1150); ctx.scale(b, b);
      rr(ctx, -210, -48, 420, 96, 48, YEL); text(ctx, 'Why?', -20, 16, { size: 50, color: NAVY });
      const yb = 4 * Math.sin(t * 12); ctx.fillStyle = NAVY; ctx.beginPath(); ctx.moveTo(90, -12 + yb); ctx.lineTo(130, -12 + yb); ctx.lineTo(110, 14 + yb); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  function sceneHook(ctx, t) {
    bg(ctx, t);
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 170, 246, 340, 52, 26, null, TEAL, 3); text(ctx, 'WHY IT WORKS · #2', CX, 282, { size: 28, weight: 800, color: TEAL }); ctx.restore();
    text(ctx, 'Why do we', CX, 440, { size: 104 });
    const k = stampK(t, ev.titleWords[2]); ctx.save(); ctx.translate(CX, 600); ctx.scale(k, k); text(ctx, 'sleep?', 0, 0, { size: 190, color: YEL }); ctx.restore();
    const pop = Math.max(...ev.shake.map((e) => (t >= e ? Math.exp(-(t - e) * 4) : 0)));
    head(ctx, CX - 60, 930, 0.95 * (1 + 0.04 * pop), { t, rise: 60 });
    brain(ctx, CX - 60 - 0, 930 - 50, 78, { glow: 0.6 + 0.4 * Math.sin(t * 6), a: 0.9 });
    if (t >= ev.pill) { const b = popK(t, ev.pill, 0.3); ctx.save(); ctx.translate(CX + 230, 690); ctx.rotate(-0.06); ctx.scale(b, b); rr(ctx, -150, -36, 300, 72, 36, TEAL); text(ctx, 'in 60 seconds', 0, 13, { size: 34, weight: 800, color: NAVY }); ctx.restore(); }
    if (t >= T(1)) caption(ctx, ['A third of', ['your life', NAVY, YEL], '—\nnot wasted.'], t, T(1), 1250);
  }

  function stepFrame(ctx, t, st, fig, body2) {
    bg(ctx, t); header(ctx, t, st);
    const done = panel(ctx, t, st.t, fig, st.accent);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P.x, P.y, P.w, P.h, 26); ctx.clip(); body2(); ctx.restore();
    done();
    caption(ctx, st.cap, t, st.t + BEAT, CAP_Y);
  }

  // 01 — an OFF switch flips… and gets a MYTH stamp (m1); the EEG trace goes busy (m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 1 — BRAIN AT NIGHT', () => {
      const bx = PC.x - 120, by = PC.y - 50;
      const busy = clamp((t - (st.m2 - TR)) / TR);
      brain(ctx, bx, by, 180, { glow: busy, color: LILAC });
      // the switch
      const sx = PC.x + 230, sy = PC.y - 120, u1 = moveU(t, st.m1);
      rr(ctx, sx - 50, sy - 90, 100, 180, 24, null, WHITE, 4);
      rr(ctx, sx - 34, sy - 74 + 88 * u1, 68, 60, 14, u1 > 0.5 ? CORAL : TEAL);
      if (t < st.m1) text(ctx, u1 > 0.5 ? 'OFF' : 'ON', sx, sy + 125, { size: 30, weight: 800, color: DIM });
      dotted(ctx, [[sx + 80, sy - 60], [sx + 80, sy + 50]], CORAL, preA(t, st.m1) * 0.9);
      if (t >= st.m1) { const k = stampK(t, st.m1, 0.22); ctx.save(); ctx.translate(sx - 40, sy + 175); ctx.rotate(-0.12); ctx.scale(k, k); rr(ctx, -95, -36, 190, 72, 12, 'rgba(19,35,63,0.9)', CORAL, 6); text(ctx, 'MYTH', 0, 16, { size: 46, color: CORAL }); ctx.restore(); }
      // EEG strip
      const ey = PC.y + 210; rr(ctx, P.x + 50, ey - 60, P.w - 100, 120, 16, 'rgba(0,0,0,0.18)', 'rgba(244,247,251,0.2)', 2);
      eeg(ctx, P.x + 70, ey, P.w - 140, lerp(8, 34, busy), busy, t, busy > 0.5 ? YEL : SKY);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'busy all night', PC.x - 170, ey - 95, YEL, 28);
      sparkle(ctx, sx, sy, t, st.m1); sparkle(ctx, bx, by - 150, t, st.m2);
    });
  }
  // 02 — the first ~90-min cycle draws (m1), then the rest of the night (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 2 — ONE NIGHT', () => {
      const x0 = P.x + 150, y0 = P.y + 170, w = P.w - 210, h = 300;
      const up = t < st.m1 - TR ? 0 : t < st.m1 ? lerp(0, 1.55, moveU(t, st.m1)) : t < st.m2 - TR ? 1.55 : lerp(1.55, 8, moveU(t, st.m2));
      const { X, Y } = hyp(ctx, x0, y0, w, h, up, SKY);
      [['AWAKE', 0], ['LIGHT', 1], ['', 2], ['DEEP', 3]].forEach(([l, d]) => l && text(ctx, l, x0 - 18, Y(d) + 8, { size: 20, weight: 800, color: DIM, align: 'right' }));
      for (let hr = 0; hr <= 8; hr += 2) text(ctx, hr + 'h', X(hr), y0 + h + 44, { size: 22, weight: 800, color: DIM });
      if (t >= st.m1) { ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(X(1.55), y0 - 20); ctx.lineTo(X(1.55), y0 + h + 10); ctx.stroke(); ctx.restore(); popLabel(ctx, t, st.m1, '≈ 90 min', X(0.8), y0 - 45, YEL, 28); }
      if (t >= st.m1 + 0.3) popLabel(ctx, t, st.m1 + 0.3, 'REM = dreams', X(1.5) + 120, Y(0.6) - 40, LILAC, 24);
      if (t >= st.m2) popLabel(ctx, t, st.m2, '4–6 cycles', X(5.5), y0 + h - 30, SKY, 28);
      dotted(ctx, [[X(0), y0 - 30], [X(1.4), y0 - 30]], YEL, preA(t, st.m1) * 0.9);
      sparkle(ctx, X(1.55), Y(0.6), t, st.m1); sparkle(ctx, X(8), Y(0), t, st.m2);
    });
  }
  // 03 — fluid streams in between brain cells (m1), waste specks are flushed out (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 3 — NIGHT CLEANING', () => {
      const bx = PC.x, by = PC.y - 10, r = 230;
      brain(ctx, bx, by, r, { color: LILAC });
      const u1 = clamp((t - (st.m1 - TR)) / 1.2), out = clamp((t - (st.m2 - TR)) / 1.6);
      ctx.save(); brainPath(ctx, bx, by, r); ctx.clip();
      // cerebrospinal fluid: teal dots flowing left → right through the gaps
      for (let i = 0; i < 46; i++) { const lane = (i % 6) / 5, ph = (t * 0.35 + rnd(i)) % 1; const px = bx - r + ph * 2 * r, py = by - r * 0.6 + lane * r * 1.1 + 10 * Math.sin(ph * 9 + i);
        ctx.globalAlpha = u1 * 0.9; ctx.fillStyle = TEAL; ctx.beginPath(); ctx.arc(px, py, 5, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      // waste: coral specks that drift out once the flush starts
      for (let i = 0; i < 18; i++) { const px0 = bx - r * 0.7 + rnd(i + 50) * r * 1.4, py0 = by - r * 0.45 + rnd(i + 90) * r * 0.85; const dx = out * (r * 1.4 + rnd(i) * 200);
        ctx.fillStyle = CORAL; ctx.globalAlpha = 1 - clamp(out * 1.2 - 0.6); ctx.beginPath(); ctx.arc(px0 + dx, py0 + 20 * Math.sin(t * 3 + i), 9, 0, 7); ctx.fill(); }
      ctx.restore(); ctx.globalAlpha = 1;
      if (out > 0) arrow(ctx, bx + r + 10, by + 40, 1, 0, 90 * out, CORAL, 18);
      dotted(ctx, [[bx - r - 30, by - 120], [bx - r + 60, by - 120]], TEAL, preA(t, st.m1) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'fluid in', bx - r + 70, by - r * 0.8 - 20, TEAL, 28);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'waste out', bx + r - 40, by + r * 0.75 + 30, CORAL, 28);
      sparkle(ctx, bx - r + 60, by - 120, t, st.m1); sparkle(ctx, bx + r + 80, by + 40, t, st.m2);
    });
  }
  // 04 — memory cards fly from the small "hippocampus" to the cortex (m1), get locked in (m2)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 4 — SAVING THE DAY', () => {
      const bx = PC.x, by = PC.y + 10, r = 250;
      brain(ctx, bx, by, r, { color: LILAC, a: 0.85 });
      const hx = bx + 30, hy = by + 70;
      ctx.save(); ctx.fillStyle = YEL; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(hx, hy, 34, 18, 0.4, 0, 7); ctx.fill(); ctx.restore();
      text(ctx, 'hippocampus', hx + 10, hy + 58, { size: 20, weight: 800, color: DIM });
      const cards = [['math', -150, -120], ['names', 40, -170], ['route', 170, -70]];
      cards.forEach(([w, dx, dy], i) => {
        const tt = st.m1 + i * 0.25, u = clamp((t - (tt - TR)) / TR), e = ease.inOutCubic(u);
        const px = lerp(hx, bx + dx, e), py = lerp(hy, by + dy, e) - 60 * Math.sin(Math.PI * e);
        if (u <= 0) return;
        const saved = t >= st.m2 + i * 0.12;
        ctx.save(); ctx.translate(px, py); ctx.rotate(-0.05 + i * 0.05); rr(ctx, -62, -26, 124, 52, 10, saved ? YEL : 'rgba(255,210,74,0.2)', YEL, 3);
        text(ctx, w, 0, 9, { size: 24, weight: 800, color: saved ? NAVY : YEL }); ctx.restore();
      });
      dotted(ctx, [[hx, hy - 30], [bx - 150, by - 120]], YEL, preA(t, st.m1) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1 + 0.4, 'replay', bx - r + 80, by + 150, YEL, 28);
      if (t >= st.m2) popLabel(ctx, t, st.m2 + 0.3, 'saved ✓', bx + r - 70, by + 150, TEAL, 28);
      sparkle(ctx, bx - 150, by - 120, t, st.m1); sparkle(ctx, bx + 40, by - 170, t, st.m2);
    });
  }
  // 05 — a dream bubble pops up (m1), a lock clicks onto the body: muscles paused (m2)
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 5 — REM SLEEP', () => {
      const x = PC.x, y = PC.y + 150;
      body(ctx, x, y, 1.05);
      const b = popK(t, st.m1, 0.35);
      if (b > 0) { ctx.save(); ctx.translate(x - 140, y - 250); ctx.scale(b, b);
        for (const [dx, dy, rr2] of [[40, 150, 12], [20, 115, 18]]) { ctx.strokeStyle = LILAC; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(dx - 130, dy - 20, rr2, 0, 7); ctx.stroke(); }
        ctx.fillStyle = 'rgba(201,166,255,0.15)'; ctx.strokeStyle = LILAC; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 170, 95, 0, 0, 7); ctx.fill(); ctx.stroke();
        runner(ctx, -20 + 30 * Math.sin(t * 2), 20, 1.1, t); ctx.restore(); }
      dotted(ctx, [[x - 280, y - 70], [x - 200, y - 150]], LILAC, preA(t, st.m1) * 0.9);
      const u2 = moveU(t, st.m2);
      if (u2 > 0) lock(ctx, x + 120, lerp(P.y + 60, y - 110, ease.outCubic(u2)), 1, clamp((t - st.m2) / 0.2));
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'dreaming', x - 140, y - 370, LILAC, 28);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'muscles paused', x + 180, y + 90, LILAC, 26);
      sparkle(ctx, x - 140, y - 250, t, st.m1); sparkle(ctx, x + 120, y - 110, t, st.m2);
    });
  }
  // 06 — repair sparkles rise along the body (m1), the growth-hormone curve peaks in deep sleep (m2)
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 6 — NIGHT REPAIR', () => {
      const x = PC.x, y = PC.y + 180;
      body(ctx, x, y, 0.95);
      const u1 = clamp((t - (st.m1 - TR)) / 1.4);
      for (let i = 0; i < 9; i++) { const px = x - 200 + i * 50, ph = (t * 0.7 + rnd(i)) % 1, py = y - 40 - ph * 120; ctx.save(); ctx.globalAlpha = u1 * Math.sin(Math.PI * ph); text(ctx, '+', px, py, { size: 34, color: TEAL }); ctx.restore(); }
      // GH curve over the night, peak early (deep sleep)
      const gx = P.x + 90, gy = P.y + 120, gw = P.w - 180, gh = 200, u2 = clamp((t - (st.m2 - TR)) / TR);
      ctx.save(); ctx.strokeStyle = 'rgba(244,247,251,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
      ctx.strokeStyle = TEAL; ctx.lineWidth = 6; ctx.beginPath();
      for (let i = 0; i <= 100 * u2; i++) { const u = i / 100, v = Math.exp(-Math.pow((u - 0.18) / 0.07, 2)) + 0.25 * Math.exp(-Math.pow((u - 0.45) / 0.06, 2)) + 0.06; const px = gx + u * gw, py = gy + gh - v * gh; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke(); ctx.restore();
      text(ctx, 'growth hormone', gx + 10, gy - 10, { size: 22, weight: 800, color: DIM, align: 'left' });
      dotted(ctx, [[x - 220, y - 60], [x - 220, y - 150]], TEAL, preA(t, st.m1) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'repair', x + 220, y - 120, TEAL, 28);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'peak: deep sleep', gx + gw * 0.18 + 120, gy + 20, YEL, 26);
      sparkle(ctx, x, y - 120, t, st.m1); sparkle(ctx, gx + gw * 0.18, gy, t, st.m2);
    });
  }

  function sceneOutro(ctx, t) {
    const t0 = S.S.outro[0];
    bg(ctx, t);
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); text(ctx, 'Night shift!', 0, 0, { size: fit(ctx, 'Night shift!', SAFE.w - 60, 120), color: YEL }); ctx.restore();
    // summary: a sleeping head, the brain doing its night shift
    const a = clamp((t - ev.land + 0.3) / 0.4);
    if (a > 0) {
      ctx.save(); ctx.globalAlpha = a;
      head(ctx, CX - 160, 720, 0.95, { t });
      brain(ctx, CX - 160, 670, 78, { glow: 0.7 });
      ctx.restore();
      [['cleaned', TEAL], ['saved', YEL], ['repaired', LILAC]].forEach(([w, c], i) => { if (t >= ev.land + BEAT * (i + 1)) { const b = popK(t, ev.land + BEAT * (i + 1), 0.3); ctx.save(); ctx.translate(CX + 210, 600 + i * 100); ctx.scale(b, b); rr(ctx, -120, -36, 240, 72, 36, null, c, 4); text(ctx, '✓ ' + w, 0, 12, { size: 32, weight: 800, color: c }); ctx.restore(); } });
    }
    const by = 1060, sub = t >= ev.subscribe;
    const bk = sub ? 1 + 0.12 * pulse(t, ev.subscribe, 10) : 1;
    ctx.save(); ctx.translate(CX, by); ctx.scale(bk, bk); rr(ctx, -250, -50, 500, 100, 50, sub ? TEAL : CORAL);
    text(ctx, sub ? '✓ Subscribed' : 'Subscribe', 0, 15, { size: 42, weight: 800, color: sub ? NAVY : WHITE }); ctx.restore();
    const ca = clamp((t - (ev.subscribe - 0.8)) / 0.6);
    if (ca > 0) {
      const x = lerp(CX + 330, CX + 120, ease.outCubic(ca)), y = lerp(by + 260, by + 20, ease.outCubic(ca));
      ctx.save(); ctx.translate(x, y); ctx.scale(1.4, 1.4); ctx.fillStyle = WHITE; ctx.strokeStyle = NAVY; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 36); ctx.lineTo(9, 27); ctx.lineTo(16, 42); ctx.lineTo(22, 39); ctx.lineTo(15, 25); ctx.lineTo(27, 25); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    const q = 'What should I explain next? Comment!';
    text(ctx, q, CX, by + 140, { size: fit(ctx, q, SAFE.w - 60, 40, 800), weight: 800, color: WHITE, alpha: clamp((t - ev.subscribe - 0.3) / 0.4) });
  }

  // ---------- the progress bar ----------
  function stageAt(t) {
    if (t < T(2)) return { i: 0, t0: 0 };
    if (t >= S.S.outro[0]) return { i: 5, t0: S.S.outro[0] };
    const st = S.steps.filter((x) => x.t <= t).pop(), first = S.steps.find((x) => x.stage === st.stage);
    return { i: st.stage, t0: first.t };
  }
  function progressBar(ctx, t) {
    const { i: cur, t0 } = stageAt(t), n = S.STAGES.length, x0 = SAFE.x + 80, x1 = SAFE.x + SAFE.w - 80;
    const xs = S.STAGES.map((_, k) => lerp(x0, x1, k / (n - 1)));
    rr(ctx, SAFE.x + 6, BAR_Y - 60, SAFE.w - 12, 126, 34, 'rgba(12,24,46,0.8)', 'rgba(94,230,208,0.3)', 2);
    const prev = Math.max(0, Math.min(cur, n - 1) - 1), target = Math.min(cur, n - 1);
    const fx = lerp(xs[prev], xs[target], ease.inOutCubic(clamp((t - t0) / 0.45)));
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(244,247,251,0.18)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x0, BAR_Y - 12); ctx.lineTo(x1, BAR_Y - 12); ctx.stroke();
    ctx.strokeStyle = TEAL; ctx.beginPath(); ctx.moveTo(x0, BAR_Y - 12); ctx.lineTo(cur === 0 ? x0 : fx, BAR_Y - 12); ctx.stroke();
    S.STAGES.forEach((name, k) => {
      const x = xs[k], y = BAR_Y - 12, done = k < cur || cur === 5, active = k === cur && cur < 5;
      if (done) { ctx.fillStyle = TEAL; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill(); ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 2, y + 6); ctx.lineTo(x + 8, y - 6); ctx.stroke(); }
      else if (active) { const k2 = popK(t, t0, 0.3) * (1 + 0.12 * Math.max(0, 1 - clock.phase(t) * 4)); ctx.save(); ctx.translate(x, y); ctx.scale(k2, k2); ctx.fillStyle = 'rgba(255,210,74,0.25)'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill(); ctx.restore(); }
      else { ctx.strokeStyle = 'rgba(244,247,251,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.stroke(); }
      text(ctx, name, x, BAR_Y + 46, { size: 24, weight: 800, color: active ? YEL : done ? TEAL : DIM });
    });
  }

  const PREVIEW_END = T(0, 2);
  Studio.film({
    async init() {
      for (const w of ['500', '800', '900']) { const f = new FontFace('Rubik', `url(fonts/rubik-latin-${w}-normal.woff2)`, { weight: w }); document.fonts.add(f); await f.load(); }
    },
    draw(ctx, t) {
      if (t < PREVIEW_END) { scenePreview(ctx, t); return; }
      if (t < T(2)) sceneHook(ctx, t);
      else if (t >= S.S.outro[0]) sceneOutro(ctx, t);
      else { const st = S.steps.filter((x) => x.t <= t).pop(); [scene1, scene2, scene3, scene4, scene5, scene6][S.steps.indexOf(st)](ctx, t, st); }
      progressBar(ctx, t);
    },
    post: { paper: 0, vignette: 0.12, grain: 0.015 },
    fadeOut: 0.8,
  });
})();
