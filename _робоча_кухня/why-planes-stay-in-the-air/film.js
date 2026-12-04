// THE FILM — "Why Don't Planes Fall?" (Why It Works #1). Blueprint style. Every visual is a pure function of t.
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

  // =============== the plane kit ===============
  // side view of a jet, nose right; (x, y) = centre of the fuselage
  function jet(ctx, x, y, s, rot = 0, color = WHITE) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = color; ctx.lineWidth = 6 / s * s; ctx.fillStyle = 'rgba(94,230,208,0.08)';
    // fuselage
    ctx.beginPath(); ctx.moveTo(-260, -12); ctx.lineTo(170, -26); ctx.quadraticCurveTo(250, -24, 270, 4); ctx.quadraticCurveTo(250, 26, 170, 26); ctx.lineTo(-230, 22); ctx.quadraticCurveTo(-262, 16, -270, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // tail fin + stabiliser
    ctx.beginPath(); ctx.moveTo(-200, -16); ctx.lineTo(-262, -120); ctx.lineTo(-226, -120); ctx.lineTo(-140, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-230, 2); ctx.lineTo(-290, 16); ctx.lineTo(-260, 22); ctx.stroke();
    // wing (seen edge-on, slightly below) + engine
    ctx.beginPath(); ctx.moveTo(40, 8); ctx.lineTo(-70, 44); ctx.lineTo(-40, 48); ctx.lineTo(80, 14); ctx.stroke();
    rr(ctx, 0, 30, 70, 30, 14, 'rgba(94,230,208,0.15)', color, 5);
    // windows
    ctx.fillStyle = color; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-150 + i * 34, -4, 4.5, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(220, -12); ctx.lineTo(246, -8); ctx.lineTo(240, 2); ctx.lineTo(214, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // airfoil (NACA 4-digit style), leading edge at (x, y), chord c, pitched up by aoa (rad)
  function foilPts(c, m = 0.04, p = 0.4, th = 0.13, n = 40) {
    const up = [], lo = [];
    for (let i = 0; i <= n; i++) {
      const xc = (1 - Math.cos((Math.PI * i) / n)) / 2;
      const yt = 5 * th * (0.2969 * Math.sqrt(xc) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc ** 3 - 0.1015 * xc ** 4);
      const yc = xc < p ? (m / (p * p)) * (2 * p * xc - xc * xc) : (m / ((1 - p) ** 2)) * (1 - 2 * p + 2 * p * xc - xc * xc);
      up.push([xc * c, -(yc + yt) * c]); lo.push([xc * c, -(yc - yt) * c]);
    }
    return { up, lo };
  }
  const rotP = ([px, py], a, x, y) => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)];
  function airfoil(ctx, x, y, c, aoa, color = WHITE, fill = 'rgba(94,230,208,0.14)') {
    const { up, lo } = foilPts(c), a = -aoa;
    ctx.save(); ctx.beginPath();
    up.forEach((q, i) => { const [px, py] = rotP(q, a, x, y); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    for (let i = lo.length - 1; i >= 0; i--) { const [px, py] = rotP(lo[i], a, x, y); ctx.lineTo(px, py); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    return { up: up.map((q) => rotP(q, a, x, y)), lo: lo.map((q) => rotP(q, a, x, y)) };
  }
  // streamlines around a wing at (wx, wy) chord c: y offsets, a bump over the wing and a downwash behind it
  function streamline(x, y0, wx, wy, c, down) {
    const u = (x - wx) / c, d = y0 - wy;
    const near = Math.exp(-((u - 0.35) ** 2) / 0.18) * Math.exp(-Math.abs(d) / 160);
    const bump = (d < 0 ? -1 : 0.45) * 46 * near;
    const dw = down * 90 * clamp((u - 0.1) / 0.9) * Math.exp(-Math.abs(d) / 260);
    return [x, y0 + bump + dw];
  }
  function flowLines(ctx, t, wx, wy, c, down, speedTop, speedBot, a = 1, color = SKY) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
    for (const d of [-200, -130, -70, 70, 130, 200]) {
      const pts = []; for (let x = P.x - 20; x <= P.x + P.w + 20; x += 16) pts.push(streamline(x, wy + d, wx, wy, c, down));
      ctx.strokeStyle = 'rgba(127,184,255,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
      // moving dashes = the air itself; top air moves faster
      const sp = d < 0 ? speedTop : speedBot;
      ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.setLineDash([26, 46]); ctx.lineDashOffset = -t * sp;
      ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }
  function gauge(ctx, x, y, r, v, vmax, accent) {
    const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2, av = lerp(a0, a1, clamp(v / vmax));
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(244,247,251,0.2)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke();
    ctx.strokeStyle = accent; ctx.beginPath(); ctx.arc(x, y, r, a0, av); ctx.stroke();
    ctx.strokeStyle = WHITE; ctx.lineWidth = 4;
    for (let i = 0; i <= 10; i++) { const a = lerp(a0, a1, i / 10); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 30), y + Math.sin(a) * (r - 30)); ctx.lineTo(x + Math.cos(a) * (r - (i % 5 ? 44 : 54)), y + Math.sin(a) * (r - (i % 5 ? 44 : 54))); ctx.stroke(); }
    ctx.strokeStyle = CORAL; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(av) * (r - 40), y + Math.sin(av) * (r - 40)); ctx.stroke();
    ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
    text(ctx, `${Math.round(v)}`, x, y + 80, { size: 64 }); text(ctx, 'mph', x, y + 118, { size: 28, weight: 800, color: DIM });
    ctx.restore();
  }

  // =============== scenes ===============
  // the first 1.5 s: the payoff + a promise (stops the scroll)
  function scenePreview(ctx, t) {
    bg(ctx, t);
    const k = stampK(t, -0.06);
    ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); text(ctx, '400 TONS', 0, 0, { size: fit(ctx, '400 TONS', SAFE.w - 60, 170), color: YEL }); ctx.restore();
    text(ctx, 'in the air.', CX, 480, { size: 72 });
    const x = lerp(CX - 120, CX + 60, t / 1.5), y = 760 - 10 * Math.sin(t * 3);
    arrow(ctx, x, y - 40, 0, -1, 200, TEAL, 22, 1);
    arrow(ctx, x, y + 50, 0, 1, 170, CORAL, 22, 1);
    jet(ctx, x, y, 1.15, -0.05);
    if (t >= T(0, 1)) {
      const b = popK(t, T(0, 1), 0.3); ctx.save(); ctx.translate(CX, 1150); ctx.scale(b, b);
      rr(ctx, -210, -48, 420, 96, 48, YEL); text(ctx, 'How?', -20, 16, { size: 50, color: NAVY });
      const yb = 4 * Math.sin(t * 12); ctx.fillStyle = NAVY; ctx.beginPath(); ctx.moveTo(90, -12 + yb); ctx.lineTo(130, -12 + yb); ctx.lineTo(110, 14 + yb); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  function sceneHook(ctx, t) {
    bg(ctx, t);
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 170, 246, 340, 52, 26, null, TEAL, 3); text(ctx, 'WHY IT WORKS · #1', CX, 282, { size: 28, weight: 800, color: TEAL }); ctx.restore();
    text(ctx, "Why don't planes", CX, 440, { size: fit(ctx, "Why don't planes", SAFE.w - 40, 104) });
    const k = stampK(t, ev.titleWords[2]); ctx.save(); ctx.translate(CX, 600); ctx.scale(k, k); text(ctx, 'fall?', 0, 0, { size: 190, color: YEL }); ctx.restore();
    const sag = Math.max(...ev.shake.map((e) => (t >= e ? Math.exp(-(t - e) * 4) * Math.sin((t - e) * 14) : 0)));
    const y = 850 + 18 * sag;
    arrow(ctx, CX - 20, y + 50, 0, 1, 200, CORAL, 24, 1);
    jet(ctx, CX - 20, y, 1.0, 0.03 * sag);
    label(ctx, '≈ 400 t', CX + 150, y + 190, CORAL, 34);
    if (t >= ev.pill) { const b = popK(t, ev.pill, 0.3); ctx.save(); ctx.translate(CX + 230, 690); ctx.rotate(-0.06); ctx.scale(b, b); rr(ctx, -150, -36, 300, 72, 36, TEAL); text(ctx, 'in 60 seconds', 0, 13, { size: 34, weight: 800, color: NAVY }); ctx.restore(); }
    if (t >= T(1)) caption(ctx, ['Heavy as', ['300 cars', NAVY, YEL], '—\nand it flies.'], t, T(1), 1250);
  }

  function stepFrame(ctx, t, st, fig, body) {
    bg(ctx, t); header(ctx, t, st);
    const done = panel(ctx, t, st.t, fig, st.accent);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P.x, P.y, P.w, P.h, 26); ctx.clip(); body(); ctx.restore();
    done();
    caption(ctx, st.cap, t, st.t + BEAT, CAP_Y);
  }

  // 01 — weight + lift arrows grow (m1), then thrust + drag (m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 1 — FORCES', () => {
      const x = PC.x, y = PC.y + 20 + 6 * Math.sin(t * 2);
      const u1 = moveU(t, st.m1), u2 = moveU(t, st.m2);
      dotted(ctx, [[x + 60, y - 60], [x + 60, y - 220]], TEAL, preA(t, st.m1) * 0.9);
      arrow(ctx, x - 20, y - 40, 0, -1, 190 * u1, TEAL); arrow(ctx, x - 20, y + 50, 0, 1, 190 * u1, CORAL);
      dotted(ctx, [[x + 290, y - 50], [x + 370, y - 50]], YEL, preA(t, st.m2) * 0.9);
      arrow(ctx, x + 280, y, 1, 0, 100 * u2, YEL, 20); arrow(ctx, x - 290, y, -1, 0, 100 * u2, LILAC, 20);
      jet(ctx, x, y, 1.0);
      if (t >= st.m1) { popLabel(ctx, t, st.m1, 'LIFT', x + 90, y - 190, TEAL); popLabel(ctx, t, st.m1 + 0.1, 'WEIGHT', x + 110, y + 220, CORAL); }
      if (t >= st.m2) { popLabel(ctx, t, st.m2, 'THRUST', x + 290, y - 70, YEL, 26); popLabel(ctx, t, st.m2 + 0.1, 'DRAG', x - 300, y - 70, LILAC, 26); }
      sparkle(ctx, x - 20, y - 240, t, st.m1); sparkle(ctx, x + 390, y, t, st.m2);
    });
  }
  // 02 — zoom from the plane into the wing section (m1), the wing tilts to its angle of attack (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 2 — WING SECTION', () => {
      const u1 = moveU(t, st.m1), u2 = moveU(t, st.m2);
      if (u1 < 1) { ctx.save(); ctx.globalAlpha = 1 - u1; jet(ctx, PC.x, PC.y, 1 + u1 * 2.5); ctx.restore(); }
      const c = 520, wx = PC.x - c / 2, wy = PC.y + 30, aoa = (5 * Math.PI / 180) * u2;
      if (u1 > 0) {
        ctx.save(); ctx.globalAlpha = u1;
        // the horizon line + the tilt angle
        ctx.strokeStyle = 'rgba(244,247,251,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.moveTo(wx - 60, wy); ctx.lineTo(wx + c + 60, wy); ctx.stroke(); ctx.setLineDash([]);
        airfoil(ctx, wx, wy, c, aoa);
        if (u2 > 0.02) {
          ctx.strokeStyle = YEL; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(-aoa) * (c + 40), wy + Math.sin(-aoa) * (c + 40)); ctx.stroke();
          ctx.beginPath(); ctx.arc(wx, wy, c * 0.75, -aoa, 0); ctx.stroke();
        }
        ctx.restore();
      }
      dotted(ctx, [[wx + c + 30, wy + 30], [wx + c + 30, wy - 60]], YEL, preA(t, st.m2) * 0.9);
      if (t >= st.m2) popLabel(ctx, t, st.m2, '≈ 5°', wx + c * 0.82, wy - 80, YEL, 34);
      if (t >= st.m1 && t < st.m2 - 0.3) label(ctx, 'wing, cut in half', PC.x, P.y + P.h - 70, DIM, 28);
      if (t >= st.m2 + 0.3) popLabel(ctx, t, st.m2 + 0.3, 'angle of attack', PC.x, P.y + P.h - 70, YEL, 30);
      sparkle(ctx, PC.x, PC.y - 80, t, st.m1); sparkle(ctx, wx + c, wy - 50, t, st.m2);
    });
  }
  // 03 — the air bends down behind the wing (m1), a big lift arrow answers (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 3 — DOWNWASH', () => {
      const c = 420, wx = PC.x - c / 2 - 60, wy = PC.y - 10, aoa = 5 * Math.PI / 180;
      const u1 = moveU(t, st.m1), u2 = moveU(t, st.m2);
      flowLines(ctx, t, wx, wy, c, u1, 240, 200, 1);
      airfoil(ctx, wx, wy, c, aoa);
      for (let i = 0; i < 3; i++) arrow(ctx, wx + c + 40 + i * 60, wy + 40 + i * 10, 0.35, 1, 120 * u1, SKY, 14, u1);
      dotted(ctx, [[wx + c + 60, wy - 40], [wx + c + 140, wy + 120]], SKY, preA(t, st.m1) * 0.9);
      dotted(ctx, [[wx + c * 0.4 - 70, wy - 60], [wx + c * 0.4 - 70, wy - 230]], TEAL, preA(t, st.m2) * 0.9);
      arrow(ctx, wx + c * 0.4, wy - 50, 0, -1, 200 * u2, TEAL, 28);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'air pushed DOWN', wx + c + 60, wy + 230, SKY, 28);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'LIFT', wx + c * 0.4 + 110, wy - 210, TEAL, 34);
      sparkle(ctx, wx + c + 120, wy + 120, t, st.m1); sparkle(ctx, wx + c * 0.4, wy - 260, t, st.m2);
    });
  }
  // 04 — the top air speeds up (m1), the pressure signs appear: low above, high below (m2)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 4 — PRESSURE', () => {
      const c = 480, wx = PC.x - c / 2, wy = PC.y + 30, aoa = 5 * Math.PI / 180;
      const u1 = moveU(t, st.m1), u2 = moveU(t, st.m2);
      flowLines(ctx, t, wx, wy, c, 0.6, lerp(200, 520, u1), 200, 1, LILAC);
      airfoil(ctx, wx, wy, c, aoa);
      dotted(ctx, [[wx + 40, wy - 170], [wx + c - 40, wy - 170]], LILAC, preA(t, st.m1) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'FAST', wx + c * 0.45, wy - 230, LILAC, 30);
      if (u2 > 0) {
        for (let i = 0; i < 3; i++) { const k = popK(t, st.m2 - TR + i * 0.25, 0.25); ctx.save(); ctx.translate(wx + 120 + i * 130, wy - 110); ctx.scale(k, k); text(ctx, '−', 0, 18, { size: 70, color: LILAC }); ctx.restore(); }
        for (let i = 0; i < 3; i++) { const k = popK(t, st.m2 - TR + 0.15 + i * 0.25, 0.25); ctx.save(); ctx.translate(wx + 120 + i * 130, wy + 120); ctx.scale(k, k); text(ctx, '+', 0, 22, { size: 64, color: WHITE }); ctx.restore(); }
      }
      if (t >= st.m2) { label(ctx, 'LOW pressure', wx + c + 20, wy - 130, LILAC, 26, clamp((t - st.m2) / 0.2)); label(ctx, 'higher', wx + c + 20, wy + 140, DIM, 26, clamp((t - st.m2) / 0.2)); arrow(ctx, wx + c * 0.45, wy - 40, 0, -1, 140 * clamp((t - st.m2 - 0.6) / 0.4), TEAL, 22); }
      sparkle(ctx, wx + c * 0.7, wy - 150, t, st.m1); sparkle(ctx, wx + 250, wy - 110, t, st.m2);
    });
  }
  // 05 — two air parcels split at the nose (m1); the top one arrives first, "equal time" is stamped MYTH (m2)
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 5 — MYTH CHECK', () => {
      const c = 520, wx = PC.x - c / 2, wy = PC.y + 40, aoa = 5 * Math.PI / 180;
      const FO = airfoil(ctx, wx, wy, c, aoa, WHITE, 'rgba(255,122,89,0.10)');
      const along = (pts, u) => { const f = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), r = f - i; return [lerp(pts[i][0], pts[i + 1][0], r), lerp(pts[i][1], pts[i + 1][1], r) + (pts === FO.up ? -22 : 22)]; };
      const go = st.m1 - 0.2;
      const uT = clamp((t - go) / 1.7), uB = clamp((t - go) / 2.6);
      const start = [wx - 120, wy];
      const pT = t < go ? [lerp(start[0], wx, clamp((t - st.t - 0.4) / 1.6)), wy] : along(FO.up, uT);
      const pB = t < go ? [lerp(start[0], wx, clamp((t - st.t - 0.4) / 1.6)), wy] : along(FO.lo, uB);
      ctx.fillStyle = YEL; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pT[0], pT[1], 18, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = SKY; ctx.beginPath(); ctx.arc(pB[0], pB[1], 18, 0, 7); ctx.fill(); ctx.stroke();
      if (t >= go + 1.7) popLabel(ctx, t, go + 1.7, 'arrives first!', wx + c - 20, wy - 140, YEL, 28);
      label(ctx, '"same time"?', PC.x, P.y + 120, DIM, 32);
      dotted(ctx, [[PC.x - 200, P.y + 150], [PC.x + 200, P.y + 90]], CORAL, preA(t, st.m2) * 0.9);
      if (t >= st.m2) {
        const k = stampK(t, st.m2, 0.25); ctx.save(); ctx.translate(PC.x, P.y + 110); ctx.scale(k, k); ctx.rotate(-0.12);
        ctx.strokeStyle = CORAL; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-190, -30); ctx.lineTo(190, 30); ctx.stroke();
        rr(ctx, 60, -110, 200, 76, 12, null, CORAL, 7); text(ctx, 'MYTH', 160, -50, { size: 52, color: CORAL }); ctx.restore();
      }
      sparkle(ctx, wx + c, wy - 60, t, go + 1.7); sparkle(ctx, PC.x + 160, P.y + 60, t, st.m2, CORAL);
    });
  }
  // 06 — the speed gauge climbs to takeoff speed (m1), the lift arrow quadruples (m2)
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, 'FIG. 6 — SPEED', () => {
      const u1 = moveU(t, st.m1), u2 = moveU(t, st.m2);
      gauge(ctx, PC.x - 190, PC.y + 10, 170, t < st.m2 - TR ? lerp(90, 180, u1) : lerp(90, 180, 1), 250, YEL);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'takeoff ≈ 180 mph / 290 km/h', PC.x - 150, PC.y + 205, YEL, 26);
      // lift bars: 1× at 90 mph, 4× at 180 mph
      const bx = PC.x + 200, base = PC.y + 180;
      const k = t < st.m2 - TR ? 1 : lerp(1, 4, u2);
      ctx.fillStyle = 'rgba(94,230,208,0.18)'; ctx.fillRect(bx - 60, base - 4 * 80, 120, 4 * 80);
      ctx.strokeStyle = 'rgba(94,230,208,0.4)'; ctx.lineWidth = 2; for (let i = 1; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(bx - 70, base - i * 80); ctx.lineTo(bx + 70, base - i * 80); ctx.stroke(); }
      ctx.fillStyle = TEAL; ctx.fillRect(bx - 60, base - k * 80, 120, k * 80);
      text(ctx, 'LIFT', bx, base + 50, { size: 30, weight: 800, color: TEAL });
      text(ctx, `${k < 1.05 ? 1 : Math.round(k)}×`, bx, base - k * 80 - 20, { size: 52, color: WHITE });
      dotted(ctx, [[bx + 100, base - 60], [bx + 100, base - 300]], TEAL, preA(t, st.m2) * 0.9);
      sparkle(ctx, PC.x - 190, PC.y - 150, t, st.m1); sparkle(ctx, bx, base - 330, t, st.m2);
    });
  }

  function sceneOutro(ctx, t) {
    const t0 = S.S.outro[0];
    bg(ctx, t);
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); text(ctx, 'That\'s it!', 0, 0, { size: 120, color: YEL }); ctx.restore();
    // summary: wing → air down → lift up
    const a = clamp((t - ev.land + 0.3) / 0.4), c = 360, wx = CX - c / 2 - 40, wy = 690;
    if (a > 0) {
      ctx.save(); ctx.globalAlpha = a;
      airfoil(ctx, wx, wy, c, 5 * Math.PI / 180);
      for (let i = 0; i < 3; i++) arrow(ctx, wx + c + 20 + i * 55, wy + 30 + i * 8, 0.35, 1, 110, SKY, 14);
      arrow(ctx, wx + c * 0.4, wy - 40, 0, -1, 170 * popK(t, ev.land, 0.35), TEAL, 26);
      ctx.restore();
      if (t >= ev.land) { popLabel(ctx, t, ev.land + BEAT, 'air DOWN', wx + c + 90, wy + 200, SKY, 28); popLabel(ctx, t, ev.land + BEAT * 2, 'plane UP', wx + c * 0.4 + 150, wy - 170, TEAL, 28); }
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
