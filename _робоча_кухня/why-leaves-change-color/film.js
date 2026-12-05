// THE FILM — "Why Do Leaves Change Color in Fall?" (Why It Works #3). Blueprint style. Every visual is a pure function of t.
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

  // =============== the leaf kit ===============
  const GREEN = '#3FBF6A', LEAFY = '#F2C230', ORANGE = '#F28A2E', RED = '#E2463A', BROWN = '#9A6A43';
  const rnd = (i) => { const h = Math.sin(i * 127.1 + 311.7) * 43758.5453; return h - Math.floor(h); };
  // a leaf pointing up; (x, y) = base of the blade; s = scale (blade ≈ 300·s tall)
  function leafPath(ctx, s) {
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-150 * s, -40 * s, -160 * s, -210 * s, 0, -320 * s);
    ctx.bezierCurveTo(160 * s, -210 * s, 150 * s, -40 * s, 0, 0); ctx.closePath();
  }
  // layers: g = green amount 0..1, y = yellow visible under it, r = red amount, b = brown amount
  function leaf(ctx, x, y, s, { rot = 0, g = 1, r = 0, b = 0, veins = 1, a = 1, peel = 0 } = {}) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    // stem
    ctx.strokeStyle = b > 0.5 ? BROWN : '#7A5A3A'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70 * s); ctx.stroke();
    leafPath(ctx, s); ctx.fillStyle = LEAFY; ctx.fill();
    ctx.save(); leafPath(ctx, s); ctx.clip();
    if (r > 0) { ctx.globalAlpha = r; ctx.fillStyle = RED; ctx.fillRect(-200 * s, -340 * s, 400 * s, 360 * s); ctx.globalAlpha = 1; }
    if (g > 0) { ctx.globalAlpha = g; ctx.fillStyle = GREEN; const top = peel > 0 ? -340 * s + peel * 360 * s : -340 * s; ctx.fillRect(-200 * s, top, 400 * s, 360 * s); ctx.globalAlpha = 1;
      if (peel > 0) { ctx.strokeStyle = WHITE; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(-200 * s, top); ctx.lineTo(200 * s, top); ctx.stroke(); ctx.setLineDash([]); } }
    if (b > 0) { ctx.globalAlpha = b; ctx.fillStyle = BROWN; ctx.fillRect(-200 * s, -340 * s, 400 * s, 360 * s); ctx.globalAlpha = 1; }
    // veins
    ctx.strokeStyle = 'rgba(19,35,63,0.35)'; ctx.lineWidth = 4 * s * veins;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -300 * s); ctx.stroke();
    for (let i = 1; i <= 5; i++) { const yy = -i * 50 * s; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.quadraticCurveTo(sd * 50 * s, yy - 20 * s, sd * (110 - i * 12) * s, yy - 50 * s); ctx.stroke(); } }
    ctx.restore();
    leafPath(ctx, s); ctx.strokeStyle = WHITE; ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  }
  // a simple tree: trunk + canopy dots in a colour mix
  function tree(ctx, x, y, s, t, mix = 0, fall = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#B98A5E'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -170); ctx.stroke();
    ctx.lineWidth = 12; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -120); ctx.lineTo(sd * 70, -200); ctx.stroke(); }
    const cols = [GREEN, LEAFY, ORANGE, RED];
    for (let i = 0; i < 70; i++) {
      const a = rnd(i) * Math.PI * 2, rr2 = Math.sqrt(rnd(i + 7)) * 140, cx = Math.cos(a) * rr2 * 1.2, cy = -260 + Math.sin(a) * rr2 * 0.8;
      const c = mix <= 0 ? GREEN : cols[1 + Math.floor(rnd(i + 3) * 3)];
      ctx.globalAlpha = mix <= 0 ? 1 : (rnd(i + 11) < mix ? 1 : 0); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.fill();
      if (mix > 0 && rnd(i + 11) >= mix) { ctx.globalAlpha = 1; ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    // falling leaves
    for (let i = 0; i < 6 * fall; i++) { const ph = (t * 0.25 + i / 6) % 1, fx = -150 + rnd(i + 20) * 300 + 30 * Math.sin(ph * 8 + i), fy = -200 + ph * 260; ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.sin(ph * 10 + i)); ctx.fillStyle = cols[1 + (i % 3)]; ctx.beginPath(); ctx.ellipse(0, 0, 12, 7, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  function sun(ctx, x, y, r, t, color = YEL) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35); ctx.lineTo(Math.cos(a) * r * 1.7, Math.sin(a) * r * 1.7); ctx.stroke(); }
    ctx.restore();
  }
  function moon(ctx, x, y, r, color = SKY) {
    ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = NAVY; ctx.beginPath(); ctx.arc(x + r * 0.45, y - r * 0.3, r * 0.85, 0, 7); ctx.fill(); ctx.restore();
  }
  function snowflake(ctx, x, y, r, color = WHITE) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r); ctx.moveTo(0, -r * 0.6); ctx.lineTo(-r * 0.22, -r * 0.8); ctx.moveTo(0, -r * 0.6); ctx.lineTo(r * 0.22, -r * 0.8); ctx.stroke(); }
    ctx.restore();
  }
  // the 24-h dial: daylight arc (hours) vs night
  function dayDial(ctx, x, y, r, dayH, t) {
    ctx.save();
    ctx.fillStyle = 'rgba(127,184,255,0.18)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    const a0 = -Math.PI / 2 - (dayH / 24) * Math.PI, a1 = -Math.PI / 2 + (dayH / 24) * Math.PI;
    ctx.fillStyle = 'rgba(255,210,74,0.85)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a0, a1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = WHITE; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    sun(ctx, x, y - r * 0.55, 22, t); moon(ctx, x, y + r * 0.55, 24);
    ctx.restore();
  }

  // =============== scenes ===============
  function scenePreview(ctx, t) {
    bg(ctx, t);
    const k = stampK(t, -0.06);
    ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); text(ctx, 'The yellow was', 0, 0, { size: fit(ctx, 'The yellow was', SAFE.w - 60, 110) }); ctx.restore();
    text(ctx, 'always there.', CX, 500, { size: fit(ctx, 'always there.', SAFE.w - 60, 110), color: YEL });
    const pe = 0.45 + 0.08 * Math.sin(t * 2);
    leaf(ctx, CX, 1010, 1.25, { rot: 0.08 * Math.sin(t * 1.5), g: 1, peel: pe });
    if (t >= T(0, 1)) {
      const b = popK(t, T(0, 1), 0.3); ctx.save(); ctx.translate(CX, 1170); ctx.scale(b, b);
      rr(ctx, -210, -48, 420, 96, 48, YEL); text(ctx, 'How?', -20, 16, { size: 50, color: NAVY });
      const yb = 4 * Math.sin(t * 12); ctx.fillStyle = NAVY; ctx.beginPath(); ctx.moveTo(90, -12 + yb); ctx.lineTo(130, -12 + yb); ctx.lineTo(110, 14 + yb); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  function sceneHook(ctx, t) {
    bg(ctx, t);
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 170, 246, 340, 52, 26, null, TEAL, 3); text(ctx, 'WHY IT WORKS · #3', CX, 282, { size: 28, weight: 800, color: TEAL }); ctx.restore();
    text(ctx, 'Why do leaves', CX, 440, { size: fit(ctx, 'Why do leaves', SAFE.w - 60, 104) });
    const k = stampK(t, ev.titleWords[2]); ctx.save(); ctx.translate(CX, 590); ctx.scale(k, k); text(ctx, 'change color?', 0, 0, { size: fit(ctx, 'change color?', SAFE.w - 40, 130), color: ORANGE }); ctx.restore();
    tree(ctx, CX - 40, 1130, 1.25, t, clamp((t - T(1)) / 1.5), 1);
    if (t >= ev.pill) { const b = popK(t, ev.pill, 0.3); ctx.save(); ctx.translate(CX + 250, 700); ctx.rotate(-0.06); ctx.scale(b, b); rr(ctx, -150, -36, 300, 72, 36, TEAL); text(ctx, 'in 60 seconds', 0, 13, { size: 34, weight: 800, color: NAVY }); ctx.restore(); }
    if (t >= T(1)) caption(ctx, ['Not new paint —', ['hidden colors', NAVY, YEL]], t, T(1), 1250);
  }

  function stepFrame(ctx, t, st, fig, body2) {
    bg(ctx, t); header(ctx, t, st);
    const done = panel(ctx, t, st.t, fig, st.accent);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P.x, P.y, P.w, P.h, 26); ctx.clip(); body2(); ctx.restore();
    done();
    caption(ctx, st.cap, t, st.t + BEAT, CAP_Y);
  }
  // a magnifier bubble with leaf cells: green chloroplasts over yellow ones
  function cells(ctx, x, y, r, gAmt, yAmt, t) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = 'rgba(12,24,46,0.9)'; ctx.fill(); ctx.clip();
    for (let cx = -3; cx <= 3; cx++) for (let cy = -3; cy <= 3; cy++) { const px = x + cx * 64 + (cy % 2) * 32, py = y + cy * 56; rr(ctx, px - 28, py - 24, 56, 48, 14, null, 'rgba(244,247,251,0.25)', 2);
      for (let k = 0; k < 4; k++) { const ox = (rnd(cx * 7 + cy * 13 + k) - 0.5) * 34, oy = (rnd(cx * 11 + cy * 5 + k + 3) - 0.5) * 26;
        ctx.globalAlpha = yAmt; ctx.fillStyle = LEAFY; ctx.beginPath(); ctx.arc(px + ox + 6, py + oy + 4, 5, 0, 7); ctx.fill();
        ctx.globalAlpha = gAmt; ctx.fillStyle = GREEN; ctx.beginPath(); ctx.ellipse(px + ox, py + oy, 9, 6, 0.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }
    ctx.restore(); ctx.strokeStyle = WHITE; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  }
  // 01 — a leaf; a magnifier shows green chlorophyll (m1); peel back the green → yellow underneath (m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 1 — INSIDE A LEAF', () => {
      const lx = PC.x - 170, ly = PC.y + 230;
      const peel = clamp((t - (st.m2 - TR)) / TR) * 0.5;
      leaf(ctx, lx, ly, 1.25, { rot: -0.1, g: 1, peel });
      const u1 = moveU(t, st.m1);
      if (u1 > 0) { const mx = lerp(lx, PC.x + 190, ease.outCubic(u1)), my = lerp(ly - 200, PC.y - 110, ease.outCubic(u1)); cells(ctx, mx, my, 150 * u1, 1, clamp((t - st.m2) / 0.4), t); }
      dotted(ctx, [[lx + 60, ly - 220], [PC.x + 60, PC.y - 120]], TEAL, preA(t, st.m1) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'chlorophyll', PC.x + 190, PC.y + 90, TEAL, 28);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'hidden: yellow', lx + 30, P.y + 125, YEL, 28);
      sparkle(ctx, PC.x + 190, PC.y - 110, t, st.m1, TEAL); sparkle(ctx, lx, ly - 330, t, st.m2);
    });
  }
  // 02 — the day dial shrinks: summer 15 h → fall 10 h (m1); the green fades from the leaf (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 2 — DAY LENGTH', () => {
      const dayH = lerp(15, 10, moveU(t, st.m1));
      dayDial(ctx, PC.x - 170, PC.y - 40, 170, dayH, t);
      text(ctx, `${dayH.toFixed(0)} h of light`, PC.x - 170, PC.y + 190, { size: 30, weight: 800, color: YEL });
      const fade = clamp((t - (st.m2 - TR)) / 1.6);
      leaf(ctx, PC.x + 210, PC.y + 200, 0.95, { rot: 0.12, g: 1 - fade * 0.55 });
      // chlorophyll dots drifting away
      for (let i = 0; i < 14; i++) { const ph = clamp(fade * 1.4 - rnd(i) * 0.4), px = PC.x + 210 + (rnd(i + 4) - 0.5) * 160 + ph * 60, py = PC.y + 30 - rnd(i + 9) * 200 - ph * 140; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * ph); ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(px, py, 8, 0, 7); ctx.fill(); ctx.restore(); }
      dotted(ctx, [[PC.x - 360, PC.y - 220], [PC.x - 290, PC.y - 200]], SKY, preA(t, st.m1) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'longer nights', PC.x - 170, P.y + 125, SKY, 28);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'no new green', PC.x + 210, P.y + 125, TEAL, 28);
      sparkle(ctx, PC.x - 170, PC.y + 90, t, st.m1, SKY); sparkle(ctx, PC.x + 210, PC.y - 120, t, st.m2, TEAL);
    });
  }
  // 03 — the green is gone: a yellow leaf (m1); a summer leaf x-ray shows the yellow was there (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 3 — THE REVEAL', () => {
      const g = 0.45 * (1 - moveU(t, st.m1));
      leaf(ctx, PC.x - 160, PC.y + 230, 1.2, { rot: -0.08, g });
      const u2 = moveU(t, st.m2);
      if (u2 > 0) { ctx.save(); ctx.globalAlpha = u2; text(ctx, 'JULY', PC.x + 210, P.y + 130, { size: 30, weight: 800, color: DIM }); cells(ctx, PC.x + 210, PC.y - 20, 140, 1 - 0.75 * clamp((t - st.m2) / 0.5), 1, t); ctx.restore(); }
      dotted(ctx, [[PC.x - 160, P.y + 60], [PC.x - 160, P.y + 130]], YEL, preA(t, st.m1) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'carotenoids', PC.x - 160, P.y + 125, YEL, 28);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'there all summer', PC.x + 210, PC.y + 180, YEL, 26);
      if (t >= st.m2 + 0.5) { const b = popK(t, st.m2 + 0.5, 0.3); ctx.save(); ctx.translate(PC.x + 260, PC.y + 270); ctx.scale(b, b); ctx.rotate(0.5); ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.moveTo(-18, -50); ctx.lineTo(18, -50); ctx.lineTo(0, 60); ctx.closePath(); ctx.fill(); ctx.fillStyle = GREEN; ctx.beginPath(); ctx.ellipse(-8, -62, 8, 16, -0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(8, -62, 8, 16, 0.3, 0, 7); ctx.fill(); ctx.restore(); }
      sparkle(ctx, PC.x - 160, PC.y - 100, t, st.m1); sparkle(ctx, PC.x + 210, PC.y - 20, t, st.m2);
    });
  }
  // 04 — sugar cubes get stuck in the veins (m1); red spreads through the leaf (m2)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 4 — A NEW PIGMENT', () => {
      const lx = PC.x, ly = PC.y + 250, red = clamp((t - (st.m2 - TR)) / 1.4);
      leaf(ctx, lx, ly, 1.3, { g: 0, r: red * 0.9 });
      // sugar cubes sliding down the midrib… and stopping (seal)
      const u1 = moveU(t, st.m1);
      for (let i = 0; i < 5; i++) { const yy = lerp(ly - 380 + i * 30, ly - 260 + i * 46, u1); const xx = lx + (i % 2 ? 40 : -40); ctx.save(); ctx.globalAlpha = 1 - red * 0.8; rr(ctx, xx - 16, yy - 16, 32, 32, 6, WHITE, NAVY, 3); ctx.restore(); }
      if (t >= st.m1) { ctx.strokeStyle = CORAL; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(lx - 50, ly + 6); ctx.lineTo(lx + 50, ly + 6); ctx.stroke(); }
      dotted(ctx, [[lx + 110, ly - 380], [lx + 70, ly - 300]], YEL, preA(t, st.m1) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'sugar trapped', lx + 230, ly - 300, YEL, 26);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'anthocyanins', lx, P.y + 125, CORAL, 28);
      if (t >= st.m2 + 0.4) { sun(ctx, P.x + 90, P.y + 160, 28, t); moon(ctx, P.x + P.w - 90, P.y + 160, 30); }
      sparkle(ctx, lx, ly - 260, t, st.m1); sparkle(ctx, lx, ly - 400, t, st.m2, CORAL);
    });
  }
  // 05 — a snowflake "paints" a leaf… MYTH (m1); the real switch: the night dial (m2)
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 5 — WHAT TRIGGERS IT', () => {
      const fx = PC.x - 180, fy = PC.y - 60;
      snowflake(ctx, fx, fy, 90 * (1 - 0.4 * clamp((t - st.m1) / 0.3)), t >= st.m1 ? 'rgba(244,247,251,0.4)' : WHITE);
      text(ctx, 'frost?', fx, fy + 150, { size: 34, weight: 800, color: DIM });
      dotted(ctx, [[fx + 120, fy - 80], [fx + 60, fy - 20]], LILAC, preA(t, st.m1) * 0.9);
      if (t >= st.m1) { const k = stampK(t, st.m1, 0.22); ctx.save(); ctx.translate(fx, fy + 10); ctx.rotate(-0.15); ctx.scale(k, k); rr(ctx, -95, -36, 190, 72, 12, 'rgba(19,35,63,0.9)', LILAC, 6); text(ctx, 'MYTH', 0, 16, { size: 46, color: LILAC }); ctx.restore(); }
      const u2 = moveU(t, st.m2);
      if (u2 > 0) { ctx.save(); ctx.globalAlpha = u2; dayDial(ctx, PC.x + 190, PC.y - 40, 140, 10, t); ctx.restore(); }
      if (t >= st.m2) { popLabel(ctx, t, st.m2, '✓ night length', PC.x + 190, PC.y + 170, SKY, 28); }
      leaf(ctx, PC.x, PC.y + 300, 0.55, { rot: 0.2, g: 0, r: 0.5 });
      sparkle(ctx, fx, fy, t, st.m1, LILAC); sparkle(ctx, PC.x + 190, PC.y - 40, t, st.m2, SKY);
    });
  }
  // 06 — nutrients flow from the leaf into the twig (m1); a seal forms and the leaf drops, brown (m2)
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 6 — LETTING GO', () => {
      // twig across the top
      const ty = P.y + 150; ctx.strokeStyle = '#B98A5E'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P.x + 40, ty); ctx.lineTo(P.x + P.w - 40, ty + 20); ctx.stroke();
      const jx = PC.x - 60, drop = clamp((t - st.m2) / 1.4), dy = ease.inQuad(drop) * 340;
      leaf(ctx, jx + 30 * Math.sin(drop * 6) * drop, ty + 100 + dy, 0.95, { rot: Math.PI + drop * 0.9, g: 0, r: 0.6, b: clamp((t - (st.m2 - TR)) / 1.0) * 0.85 });
      const u1 = clamp((t - (st.m1 - TR)) / 1.6);
      for (let i = 0; i < 8; i++) { const ph = (u1 * 1.5 + i / 8) % 1; if (u1 <= 0 || t > st.m2) continue; const py = lerp(ty + 330, ty + 10, ph); ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * ph); ctx.fillStyle = TEAL; ctx.beginPath(); ctx.arc(jx + (i % 2 ? 10 : -10), py, 9, 0, 7); ctx.fill(); ctx.restore(); }
      if (u1 > 0 && t < st.m2) arrow(ctx, jx + 90, ty + 260, 0, -1, 150 * clamp(u1 * 2), TEAL, 14);
      if (t >= st.m2 - 0.3) { ctx.strokeStyle = CORAL; ctx.lineWidth = 6; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(jx - 40, ty + 32); ctx.lineTo(jx + 40, ty + 32); ctx.stroke(); ctx.setLineDash([]); }
      dotted(ctx, [[jx + 160, ty + 300], [jx + 160, ty + 180]], TEAL, preA(t, st.m1) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'nutrients back', jx + 250, ty + 120, TEAL, 26);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'seal → drop', jx + 230, ty + 250, CORAL, 26);
      sparkle(ctx, jx, ty + 30, t, st.m1, TEAL); sparkle(ctx, jx, ty + 32, t, st.m2, CORAL);
    });
  }

  function sceneOutro(ctx, t) {
    const t0 = S.S.outro[0];
    bg(ctx, t);
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); text(ctx, 'Hidden colors!', 0, 0, { size: fit(ctx, 'Hidden colors!', SAFE.w - 60, 120), color: YEL }); ctx.restore();
    const a = clamp((t - ev.land + 0.3) / 0.4);
    if (a > 0) {
      [[{ g: 1 }, 'summer', TEAL], [{ g: 0 }, 'yellow: hidden', YEL], [{ g: 0, r: 0.9 }, 'red: new', CORAL]].forEach(([o, w, c], i) => {
        const tk = ev.land + BEAT * i; if (t < tk) return; const b = popK(t, tk, 0.3), x = CX - 300 + i * 300;
        ctx.save(); ctx.translate(x, 820); ctx.scale(b, b); leaf(ctx, 0, 0, 0.62, { ...o, rot: (i - 1) * 0.12 }); ctx.restore();
        text(ctx, w, x, 900, { size: 28, weight: 800, color: c, alpha: clamp((t - tk) / 0.3) });
      });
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
