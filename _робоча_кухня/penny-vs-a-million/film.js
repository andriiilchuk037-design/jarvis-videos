// THE FILM — "A Penny vs $1,000,000" (Money, Simply #1). Style: "money you can see" — cream paper, ink outlines,
// sticker shapes with hard shadows, money green + coin gold, and Penny the coin. Every visual is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { BEAT, ev, clock, T } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = S.SAFE;
  const CX = SAFE.x + SAFE.w / 2;
  const CREAM = '#F5EFE2', INK = '#17171C', WHITE = '#FFFFFF', GREEN = '#19B86A', GREEN_D = '#0E8A4E', GREEN_L = '#7FE0AE';
  const GOLD = '#FFC23D', GOLD_D = '#E3961B', RED = '#FF5A4E', SKY = '#5DB8FF', PLUM = '#A77BFF', MUTED = 'rgba(23,23,28,0.55)';
  const F = 'Rubik';
  const P = { x: CX - 400, y: 480, w: 800, h: 640 };
  const PC = { x: P.x + P.w / 2, y: P.y + P.h / 2 };
  const CAP_Y = 1215, BAR_Y = 1400;
  const TR = S.TRAVEL;

  // ---------- helpers ----------
  const fit = (ctx, str, maxW, size, weight = 900) => Math.min(size, (size * maxW) / G.measure(ctx, str, size, F, weight));
  const stampK = (t, t0, d = 0.2) => { const a = clamp((t - t0) / d); return a <= 0 ? 0 : 1 + 0.35 * (1 - ease.outCubic(a)); };
  const popK = (t, t0, d = 0.3) => ease.outBack(clamp((t - t0) / d), 2.2);
  const moveU = (t, t1) => ease.inOutCubic(clamp((t - (t1 - TR)) / TR));
  const preA = (t, t1) => clamp((t - (t1 - TR - 0.9)) / 0.25) * (1 - clamp((t - (t1 - TR)) / 0.15));
  const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function text(ctx, str, x, y, o) { G.text(ctx, str, x, y, { fam: F, weight: 900, color: INK, align: 'center', boil: 0, ...o }); }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 5) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  // the signature "sticker": ink outline + a hard ink shadow
  function sticker(ctx, x, y, w, h, r, fill, sh = 9, lw = 5) { rr(ctx, x + sh, y + sh, w, h, r, INK); rr(ctx, x, y, w, h, r, fill, INK, lw); }
  function chip(ctx, str, x, y, fill, size = 30, color = INK, a = 1) {
    if (a <= 0.01) return;
    const w = G.measure(ctx, str, size, F, 800);
    ctx.save(); ctx.globalAlpha *= a; sticker(ctx, x - w / 2 - 18, y - size * 1.08, w + 36, size * 1.6, size * 0.8, fill, 5, 4);
    text(ctx, str, x, y, { size, weight: 800, color }); ctx.restore();
  }
  function popChip(ctx, t, t0, str, x, y, fill, size, color, rot = 0) { if (t < t0) return; const k = popK(t, t0, 0.3); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); chip(ctx, str, 0, 0, fill, size, color); ctx.restore(); }
  function sparkle(ctx, x, y, t, t0, color = GOLD) {
    const a = (t - t0) / 0.45; if (a < 0 || a > 1) return;
    const r = 34 * Math.sin(Math.PI * a);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * 0.8); ctx.fillStyle = color; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const ang = (i * Math.PI) / 4, rad = i % 2 ? r * 0.3 : r; ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function dotted(ctx, pts, color, alpha) {
    if (alpha <= 0.01 || pts.length < 2) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.setLineDash([1, 16]); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
    const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1]; ctx.translate(x2, y2); ctx.rotate(Math.atan2(y2 - y1, x2 - x1)); ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -14); ctx.lineTo(-10, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const money = (v) => {
    if (v < 1) return `${Math.round(v * 100)}¢`;
    if (v < 10000) return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return '$' + Math.floor(v).toLocaleString('en-US');
  };
  const short$ = (v) => v < 1 ? `${Math.round(v * 100)}¢` : v < 1000 ? `$${v < 10 ? v.toFixed(2).replace(/\.00$/, '') : Math.round(v)}` : v < 1e6 ? `$${Math.round(v / 1000)}k` : `$${(v / 1e6).toFixed(1)}M`;

  // ---------- paper background: cream, a slow dot grid, two soft colour blobs ----------
  function bg(ctx, t, tint = GOLD) {
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.22;
    for (const [bx, by, br, c] of [[W * 0.15 + 60 * Math.sin(t * 0.3), H * 0.22, 520, tint], [W * 0.9 + 50 * Math.cos(t * 0.25), H * 0.62, 600, GREEN_L]]) {
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, br); g.addColorStop(0, c); g.addColorStop(1, 'rgba(245,239,226,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    const off = (t * 10) % 46;
    ctx.fillStyle = 'rgba(23,23,28,0.10)';
    for (let y = -46 + off; y < H; y += 46) for (let x = -46 + off * 0.5; x < W; x += 46) { ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill(); }
  }

  // ---------- Penny — our coin mascot ----------
  function penny(ctx, x, y, r, { mood = 'happy', t = 0, rot = 0, look = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(r * 0.06, r * 0.08, r, 0, 7); ctx.fill();
    ctx.fillStyle = GOLD_D; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, r * 0.05); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.lineWidth = Math.max(2, r * 0.025); ctx.strokeStyle = 'rgba(23,23,28,0.35)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, 7); ctx.stroke();
    // rim ridges
    ctx.strokeStyle = 'rgba(23,23,28,0.18)'; ctx.lineWidth = Math.max(1.5, r * 0.02);
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88); ctx.lineTo(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97); ctx.stroke(); }
    // shine
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = r * 0.08; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r * 0.66, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    // face
    const blink = (t % 3.3) > 3.18 ? 0.12 : 1, ex = r * 0.3, ey = -r * 0.12, lx = look * r * 0.06;
    ctx.fillStyle = INK;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * ex + lx, ey, r * 0.085, r * (mood === 'wow' ? 0.15 : 0.12) * blink, 0, 0, 7); ctx.fill();
      if (blink > 0.5) { ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(s * ex + lx + r * 0.03, ey - r * 0.045, r * 0.03, 0, 7); ctx.fill(); ctx.fillStyle = INK; }
    }
    ctx.fillStyle = 'rgba(255,90,78,0.35)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * 0.5, r * 0.12, r * 0.12, r * 0.07, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, r * 0.06); ctx.lineCap = 'round';
    if (mood === 'wow') { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, r * 0.3, r * 0.13, r * 0.17, 0, 0, 7); ctx.fill(); }
    else if (mood === 'sad') { ctx.beginPath(); ctx.arc(0, r * 0.45, r * 0.22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (mood === 'nervous') { ctx.beginPath(); ctx.moveTo(-r * 0.22, r * 0.3); for (let i = 1; i <= 4; i++) ctx.lineTo(-r * 0.22 + i * r * 0.11, r * 0.3 + (i % 2 ? -r * 0.05 : 0)); ctx.stroke();
      ctx.fillStyle = SKY; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(r * 0.72, -r * 0.42); ctx.quadraticCurveTo(r * 0.86, -r * 0.18, r * 0.72, -r * 0.12); ctx.quadraticCurveTo(r * 0.58, -r * 0.18, r * 0.72, -r * 0.42); ctx.fill(); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.26, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke(); }
    ctx.restore();
  }
  // a small plain coin (for stacks and confetti)
  function coin(ctx, x, y, r, rot = 0, squash = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, squash);
    ctx.fillStyle = GOLD_D; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.12); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.restore();
  }
  // a brick of green bills
  function brick(ctx, x, y, w, h) {
    rr(ctx, x, y, w, h, 6, GREEN, INK, 4);
    rr(ctx, x + w * 0.08, y + h * 0.2, w * 0.84, h * 0.6, 4, GREEN_L);
    ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.24, 0, 7); ctx.fill();
    text(ctx, '$', x + w / 2, y + h / 2 + h * 0.16, { size: h * 0.42, color: GREEN_D });
  }
  function cashPile(ctx, cx, by, cols, rows, bw = 120, bh = 46, grow = 1) {
    let n = 0; const total = cols * rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols - (r % 2 ? 1 : 0); c++) {
      if (n++ > total * grow) return;
      const x = cx - ((cols - (r % 2 ? 1 : 0)) * (bw + 6)) / 2 + c * (bw + 6), y = by - (r + 1) * (bh + 4);
      ctx.fillStyle = INK; ctx.fillRect(x + 6, y + 6, bw, bh); brick(ctx, x, y, bw, bh);
    }
  }

  // ---------- captions (words light up one by one) ----------
  function caption(ctx, items, t, t0, y, size0 = 58) {
    let size = size0;
    const toks = [];
    for (const it of items) {
      if (typeof it === 'string') it.split(/(\n)/).forEach((part) => { if (part === '\n') { toks.push({ nl: true }); return; } part.split(' ').filter(Boolean).forEach((w) => toks.push({ w })); });
      else toks.push({ w: it[0], color: it[1], bg: it[2] });
    }
    const lines = [[]]; toks.forEach((k) => (k.nl ? lines.push([]) : lines[lines.length - 1].push(k)));
    const lineW = (ln, sz) => ln.reduce((a, k, j) => a + G.measure(ctx, k.w, sz, F, 900) + (k.bg ? 32 : 0) + (j ? G.measure(ctx, ' ', sz, F, 900) : 0), 0);
    const widest = Math.max(...lines.map((ln) => lineW(ln, size)));
    if (widest > SAFE.w - 40) size = (size * (SAFE.w - 40)) / widest;
    const sp = G.measure(ctx, ' ', size, F, 900), pad = 16;
    let i = 0; const appear = clamp((t - t0) / 0.2);
    lines.forEach((ln, li) => {
      const ws = ln.map((k) => G.measure(ctx, k.w, size, F, 900) + (k.bg ? pad * 2 : 0));
      const gap = (k) => (/^[,.]/.test(k.w) ? 0 : sp);
      const total = ws.reduce((a, b) => a + b, 0) + ln.slice(1).reduce((a, k) => a + gap(k), 0);
      let x = CX - total / 2; const yy = y + li * size * 1.32 + (1 - appear) * 20;
      ln.forEach((k, j) => {
        if (j) x += gap(k);
        const a = appear * (t >= t0 + 0.2 + i * 0.11 ? 1 : 0.3);
        if (k.bg) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x + ws[j] / 2, yy - size * 0.35); ctx.rotate(-0.025); sticker(ctx, -ws[j] / 2, -size * 0.68, ws[j], size * 1.28, 14, k.bg, 6, 4); ctx.restore(); G.text(ctx, k.w, x + pad, yy, { size, fam: F, weight: 900, color: k.color, boil: 0, alpha: a }); }
        else G.text(ctx, k.w, x, yy, { size, fam: F, weight: 900, color: k.color || INK, boil: 0, alpha: a });
        x += ws[j]; i++;
      });
    });
  }
  function header(ctx, t, st) {
    const a = clamp((t - st.t) / 0.15), lab = `PART ${+st.n} / ${S.steps.length}`;
    chip(ctx, lab, CX, 286, st.accent, 28, INK, a);
    const size = fit(ctx, st.title, SAFE.w - 60, 128), k = stampK(t, st.t);
    ctx.save(); ctx.translate(CX, 412); ctx.scale(k, k); text(ctx, st.title, 0, 0, { size }); ctx.restore();
    // a hand-drawn swoosh under the title
    const u = ease.outCubic(clamp((t - st.t - 0.15) / 0.35)), tw = G.measure(ctx, st.title, size, F, 900);
    if (u > 0) { ctx.save(); ctx.strokeStyle = st.accent; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); const x0 = CX - tw / 2, x1 = lerp(x0, CX + tw / 2, u); ctx.moveTo(x0, 442); ctx.quadraticCurveTo((x0 + x1) / 2, 456, x1, 440); ctx.stroke(); ctx.restore(); }
  }
  // the main card: white sticker with a tab
  function card(ctx, t, t0, tab, accent, body) {
    const k = lerp(0.92, 1, popK(t, t0, 0.35)), bob = 5 * Math.sin((t - t0) * Math.PI), rot = 0.005 * Math.sin((t - t0) * Math.PI * 0.5);
    ctx.save(); ctx.translate(PC.x, PC.y + bob); ctx.rotate(rot); ctx.scale(k, k); ctx.translate(-PC.x, -PC.y);
    sticker(ctx, P.x, P.y, P.w, P.h, 30, WHITE, 12, 6);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P.x, P.y, P.w, P.h, 30); ctx.clip(); body(); ctx.restore();
    ctx.restore();
    const tw = G.measure(ctx, tab, 22, F, 800);
    ctx.save(); ctx.translate(P.x + 40 + tw / 2 + 18, P.y + 2 + bob); ctx.rotate(-0.03); sticker(ctx, -tw / 2 - 18, -24, tw + 36, 46, 12, accent, 4, 4); text(ctx, tab, 0, 8, { size: 22, weight: 800 }); ctx.restore();
  }
  function stepFrame(ctx, t, st, tab, body) {
    bg(ctx, t, st.accent); header(ctx, t, st);
    card(ctx, t, st.t, tab, st.accent, body);
    caption(ctx, st.cap, t, st.t + BEAT, CAP_Y);
  }

  // ---------- the money machines ----------
  const dayNow = (t) => S.dayAt(t);
  const lastTick = (t) => { let tt = -9; for (const x of S.days) if (x.t <= t) tt = x.t; return tt; };
  // the big day counter: DAY nn + the amount, bumps on every tick
  function counter(ctx, t, x, y, w, accent) {
    const d = Math.max(1, dayNow(t)), v = S.value(d), bump = 1 + 0.1 * Math.max(0, 1 - (t - lastTick(t)) / 0.18);
    sticker(ctx, x - w / 2, y - 80, w, 150, 26, CREAM, 7, 5);
    chip(ctx, `DAY ${d}`, x - w / 2 + 92, y - 76, accent, 26);
    const str = money(v), size = fit(ctx, str, w - 70, 96);
    ctx.save(); ctx.translate(x, y + 40); ctx.scale(bump, bump); text(ctx, str, 0, 0, { size, color: v >= 1e6 ? GREEN_D : INK }); ctx.restore();
  }
  // YOU vs $1M bars; scale = max of both so the overflow is visible
  function bars(ctx, t, you, a, oy = 0, flash = 0) {
    if (a <= 0.01) return;
    const base = P.y + P.h - 70 + oy, top = P.y + 365 + oy, hmax = base - top, max = Math.max(1e6, you);
    const bx = [PC.x - 170, PC.x + 170], bw = 170;
    ctx.save(); ctx.globalAlpha *= a;
    const hm = (1e6 / max) * hmax, hy = Math.max(you / max * hmax, 4);
    // the million line
    ctx.strokeStyle = 'rgba(23,23,28,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(P.x + 40, base - hm); ctx.lineTo(P.x + P.w - 40, base - hm); ctx.stroke(); ctx.setLineDash([]);
    sticker(ctx, bx[1] - bw / 2, base - hm, bw, hm, 10, '#D9D3C4', 6, 4);
    for (let yy = base - 30; yy > base - hm + 10; yy -= 34) brick(ctx, bx[1] - bw / 2 + 16, yy - 22, bw - 32, 26);
    sticker(ctx, bx[0] - bw / 2, base - hy, bw, hy, 10, you >= 1e6 ? GREEN : GOLD, 6, 4);
    text(ctx, short$(you), bx[0], base - hy - 22, { size: 44, color: you >= 1e6 ? GREEN_D : INK });
    text(ctx, '$1M', bx[1], base - hm - 22, { size: 44, color: MUTED });
    text(ctx, 'PENNY', bx[0], base + 44, { size: 26, weight: 800, color: MUTED }); text(ctx, 'MILLION', bx[1], base + 44, { size: 26, weight: 800, color: MUTED });
    if (flash > 0) { ctx.globalAlpha *= flash; ctx.strokeStyle = GREEN; ctx.lineWidth = 10; rr(ctx, bx[0] - bw / 2 - 14, base - hy - 14, bw + 28, hy + 28, 16, null, GREEN, 8); }
    ctx.restore();
  }
  // the 30-day calendar
  function calendar(ctx, t, x0, y0, cw, ch, gap, landT) {
    const d = dayNow(t);
    for (let i = 0; i < 30; i++) {
      const c = i % 6, r = Math.floor(i / 6), x = x0 + c * (cw + gap), y = y0 + r * (ch + gap), on = i < d;
      const k = on ? popK(t, S.days[i].t, 0.25) : 1;
      ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(k, k);
      rr(ctx, -cw / 2 + 4, -ch / 2 + 4, cw, ch, 12, on ? INK : null); rr(ctx, -cw / 2, -ch / 2, cw, ch, 12, on ? GOLD : CREAM, INK, 3);
      text(ctx, `${i + 1}`, -cw / 2 + 18, -ch / 2 + 26, { size: 20, weight: 800, color: MUTED, align: 'left' });
      if (on) text(ctx, short$(S.value(i + 1)), 0, 22, { size: 30, weight: 900 });
      ctx.restore();
    }
  }

  // =============== scenes ===============
  // the first 1.5 s: the choice, already on screen at frame 0
  function scenePreview(ctx, t) {
    bg(ctx, t, GREEN_L);
    const k = stampK(t, -0.06);
    ctx.save(); ctx.translate(CX, 360); ctx.scale(k, k); ctx.rotate(-0.03);
    const s1 = '$1,000,000', sz = fit(ctx, s1, SAFE.w - 120, 150), w1 = G.measure(ctx, s1, sz, F, 900);
    sticker(ctx, -w1 / 2 - 30, -sz * 0.92, w1 + 60, sz * 1.25, 28, GREEN, 10, 6); text(ctx, s1, 0, 0, { size: sz, color: WHITE });
    ctx.restore();
    text(ctx, 'or...', CX, 520, { size: 70 });
    const bob = 14 * Math.sin(t * 5);
    penny(ctx, CX, 790 + bob, 170, { mood: 'happy', t, rot: 0.08 * Math.sin(t * 3) });
    ctx.save(); ctx.translate(CX + 200, 650 + bob); ctx.rotate(0.15 + 0.05 * Math.sin(t * 6)); sticker(ctx, -70, -50, 140, 100, 50, RED, 6, 5); text(ctx, '×2', 0, 22, { size: 62, color: WHITE }); ctx.restore();
    chip(ctx, '1¢ that doubles daily', CX, 1035, CREAM, 34);
    if (t >= T(0, 1)) {
      const b = popK(t, T(0, 1), 0.3); ctx.save(); ctx.translate(CX, 1175); ctx.scale(b, b);
      sticker(ctx, -190, -50, 380, 100, 50, GOLD, 7, 5); text(ctx, 'Which?', -24, 18, { size: 54 });
      const yb = 4 * Math.sin(t * 12); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(96, -12 + yb); ctx.lineTo(136, -12 + yb); ctx.lineTo(116, 14 + yb); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  function sceneHook(ctx, t) {
    bg(ctx, t, GOLD);
    chip(ctx, 'MONEY, SIMPLY · #1', CX, 286, GREEN_L, 28, INK, clamp((t - 0.05) / 0.25));
    text(ctx, 'A penny', CX, 445, { size: fit(ctx, 'A penny', SAFE.w - 60, 120) });
    const k = stampK(t, ev.titleWords[2]); ctx.save(); ctx.translate(CX, 600); ctx.scale(k, k); ctx.rotate(-0.02);
    const s2 = 'or a million?', sz = fit(ctx, s2, SAFE.w - 40, 130); text(ctx, s2, 0, 0, { size: sz, color: GREEN_D }); ctx.restore();
    const wob = Math.max(...ev.shake.map((e) => (t >= e ? Math.exp(-(t - e) * 4) * Math.sin((t - e) * 16) : 0)));
    penny(ctx, CX - 210, 900, 120, { mood: 'nervous', t, rot: 0.25 * wob, look: 1 });
    cashPile(ctx, CX + 200, 1010, 3, 5, 92, 36);
    ctx.save(); ctx.translate(CX - 10, 910); ctx.rotate(-0.1); sticker(ctx, -54, -44, 108, 88, 22, RED, 6, 5); text(ctx, 'VS', 0, 20, { size: 50, color: WHITE }); ctx.restore();
    if (t >= ev.pill) popChip(ctx, t, ev.pill, '30 days', CX + 250, 720, SKY, 34, INK, -0.06);
    if (t >= T(1)) caption(ctx, ['Most people', ['pick wrong.', WHITE, RED]], t, T(1), 1240);
  }

  // 01 — the calendar appears; Penny lands on day 1 (m1); days 2-4 double (m2 →)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, 'THE DEAL', () => {
      const cw = 112, ch = 86, gap = 12, x0 = PC.x - (6 * cw + 5 * gap) / 2, y0 = P.y + 70;
      calendar(ctx, t, x0, y0, cw, ch, gap);
      // Penny flies in and lands on day 1 at m1
      const u = moveU(t, st.m1);
      const sx = P.x + P.w - 120, sy = P.y + P.h - 110, ex = x0 + cw / 2, ey = y0 + ch / 2;
      dotted(ctx, [[sx - 40, sy - 40], [lerp(sx, ex, 0.5), lerp(sy, ey, 0.5) - 80], [ex + 60, ey + 50]], GOLD_D, preA(t, st.m1));
      if (t < st.m1) penny(ctx, lerp(sx, ex, u), lerp(sy, ey, u) - 120 * Math.sin(Math.PI * u), lerp(78, 40, u), { mood: 'happy', t, rot: u * 6 });
      else penny(ctx, P.x + P.w - 110, P.y + P.h - 100, 70, { mood: dayNow(t) >= 4 ? 'wow' : 'happy', t, look: -1 });
      // ×2 arrows between the first cells
      for (let i = 1; i < Math.min(4, dayNow(t)); i++) { const x = x0 + i * (cw + gap) - gap / 2; popChip(ctx, t, S.days[i].t, '×2', x, y0 - 14, RED, 22, WHITE); }
      sparkle(ctx, ex, ey - 40, t, st.m1); sparkle(ctx, x0 + cw * 1.5 + gap, ey - 40, t, st.m2);
    });
  }
  // 02 — the counter runs to day 10 = $5.12 (m1); the million slides in next to it (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, 'DAY COUNTER', () => {
      counter(ctx, t, PC.x, P.y + 160, 560, st.accent);
      const u = moveU(t, st.m2);
      bars(ctx, t, S.value(Math.max(4, dayNow(t))), clamp((t - st.t - 0.3) / 0.3), 0);
      if (t >= st.m2 - TR) { // the million gets a red "you're behind" chip
        popChip(ctx, t, st.m2, 'behind by $999,994.88', PC.x, P.y + 282, RED, 28, WHITE, 0.03);
      }
      penny(ctx, P.x + 80, P.y + P.h - 175, 52, { mood: t >= st.m1 ? 'sad' : 'happy', t });
      dotted(ctx, [[PC.x + 330, P.y + 420], [PC.x + 260, P.y + 300]], RED, preA(t, st.m2) * (1 - u));
      sparkle(ctx, PC.x, P.y + 150, t, st.m1, SKY);
    });
  }
  // 03 — day 20 = $5,242.88 (m1); the bars say: half a percent of the million (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, 'DAY COUNTER', () => {
      counter(ctx, t, PC.x, P.y + 160, 560, st.accent);
      bars(ctx, t, S.value(Math.max(10, dayNow(t))), 1, 0);
      dotted(ctx, [[PC.x + 330, P.y + 420], [PC.x + 220, P.y + 300]], RED, preA(t, st.m2));
      if (t >= st.m2) popChip(ctx, t, st.m2, 'just 0.5% of the million', PC.x, P.y + 282, RED, 28, WHITE, -0.03);
      penny(ctx, P.x + 80, P.y + P.h - 175, 52, { mood: 'nervous', t });
      sparkle(ctx, PC.x, P.y + 150, t, st.m1, PLUM);
    });
  }
  // 04 — day 27 = $671,088: STILL behind (m1); days 28-30 explode to $5,368,709 (m2)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, 'DAY COUNTER', () => {
      const boom = t >= ev.boom;
      const shake = boom ? 10 * Math.exp(-(t - ev.boom) * 6) * Math.sin((t - ev.boom) * 50) : 0;
      ctx.save(); ctx.translate(shake, 0);
      counter(ctx, t, PC.x, P.y + 160, 600, st.accent);
      const d = dayNow(t), passed = d >= 28;
      bars(ctx, t, S.value(Math.max(20, d)), 1, 0, boom ? clamp(1 - (t - ev.boom) / 1.2) : 0);
      if (t >= st.m1 && !passed) popChip(ctx, t, st.m1, 'still behind!', PC.x, P.y + 282, RED, 30, WHITE, -0.03);
      if (passed && !boom) popChip(ctx, t, S.days[27].t, 'passed it!', PC.x, P.y + 282, GREEN, 30, WHITE, -0.03);
      if (boom) popChip(ctx, t, ev.boom, '5× the million!', PC.x, P.y + 282, GREEN, 30, WHITE, 0.03);
      penny(ctx, P.x + 80, P.y + P.h - 175, boom ? 60 : 52, { mood: boom ? 'wow' : passed ? 'happy' : 'nervous', t });
      ctx.restore();
      // confetti: coins and bills burst from the counter
      if (boom) {
        const a = t - ev.boom;
        for (let i = 0; i < 40; i++) {
          const ang = -Math.PI / 2 + (hash(i) - 0.5) * 2.6, sp = 500 + 700 * hash(i + 9), x = PC.x - 170 + Math.cos(ang) * sp * a, y = P.y + 400 + Math.sin(ang) * sp * a + 900 * a * a;
          if (y > P.y + P.h + 60) continue;
          if (i % 3) coin(ctx, x, y, 16 + 8 * hash(i + 3), a * 8 * (hash(i + 5) - 0.5), Math.abs(Math.cos(a * 9 + i)));
          else { ctx.save(); ctx.translate(x, y); ctx.rotate(a * 6 * (hash(i) - 0.5)); brick(ctx, -30, -12, 60, 24); ctx.restore(); }
        }
      }
      sparkle(ctx, PC.x, P.y + 150, t, st.m1, RED); sparkle(ctx, PC.x - 170, P.y + 340, t, ev.boom, GREEN);
    });
  }
  // 05 — a snowball rolls down and grows (m1); doubling blocks 1-2-4-8 (m2)
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, 'HOW IT WORKS', () => {
      const fade = clamp((t - st.m1 - 0.6) / 0.4);
      if (fade < 1) {
        ctx.save(); ctx.globalAlpha = 1 - fade;
        const hx0 = P.x + 60, hy0 = P.y + 150, hx1 = P.x + P.w - 60, hy1 = P.y + P.h - 90;
        ctx.fillStyle = '#EAF6FF'; ctx.beginPath(); ctx.moveTo(hx0, hy0); ctx.lineTo(hx1, hy1); ctx.lineTo(hx0, hy1); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hx0, hy0); ctx.lineTo(hx1, hy1); ctx.stroke();
        const u = ease.inCubic(clamp((t - st.t - 0.3) / (st.m1 - st.t - 0.3)));
        const r = lerp(34, 130, u), ang = Math.atan2(hy1 - hy0, hx1 - hx0), px = lerp(hx0 + 30, hx1 - 150, u), py = lerp(hy0, hy1, (px - hx0) / (hx1 - hx0));
        const cx = px - Math.sin(ang) * r * -1 * 0, cy = py - r / Math.cos(ang);
        ctx.fillStyle = WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(93,184,255,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, r * 0.6, u * 20, u * 20 + 2); ctx.stroke();
        for (let i = 0; i < 5; i++) coin(ctx, cx + Math.cos(u * 20 + i * 1.3) * r * 0.55, cy + Math.sin(u * 20 + i * 1.3) * r * 0.55, Math.max(6, r * 0.14));
        if (t >= st.m1) popChip(ctx, t, st.m1, 'it picks up more as it rolls', PC.x - 40, P.y + 90, GOLD, 26);
        ctx.restore();
      }
      if (fade > 0) {
        ctx.save(); ctx.globalAlpha = fade;
        const n = [1, 2, 4, 8], s0 = 26, xs = [P.x + 110, P.x + 270, P.x + 450, P.x + 650], by = P.y + P.h - 150;
        n.forEach((cnt, i) => {
          const tk = st.m2 - (3 - i) * 0.55, k = popK(t, tk, 0.3); if (t < tk) return;
          const cols = cnt <= 2 ? cnt : cnt <= 4 ? 2 : 4, rows = Math.ceil(cnt / cols);
          ctx.save(); ctx.translate(xs[i], by); ctx.scale(k, k);
          for (let j = 0; j < cnt; j++) { const c = j % cols, r = Math.floor(j / cols); coin(ctx, (c - (cols - 1) / 2) * (s0 * 2.1), -r * (s0 * 2.1), s0); }
          text(ctx, `${cnt}`, 0, 90, { size: 44 }); ctx.restore();
          if (i) popChip(ctx, t, tk, '+100%', (xs[i] + xs[i - 1]) / 2, by - 200, RED, 22, WHITE);
        });
        text(ctx, 'new money makes new money', PC.x, P.y + 110, { size: 34, weight: 800, color: MUTED, alpha: clamp((t - st.m1 - 0.8) / 0.3) });
        ctx.restore();
      }
      sparkle(ctx, P.x + P.w - 200, P.y + P.h - 220, t, st.m1); sparkle(ctx, P.x + 650, P.y + P.h - 300, t, st.m2);
    });
  }
  // 06 — 72 ÷ 7 ≈ 10 years (m1); a lifetime of doubling stacks $1k → $16k (m2)
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, 'REAL LIFE', () => {
      const out = clamp((t - st.m1 - 0.9) / 0.4);
      if (out < 1) {
        ctx.save(); ctx.globalAlpha = 1 - out;
        text(ctx, 'the rule of 72', PC.x, P.y + 130, { size: 40, weight: 800, color: MUTED });
        dotted(ctx, [[PC.x - 280, P.y + 420], [PC.x - 200, P.y + 330]], RED, preA(t, st.m1));
        { const done = t >= st.m1, k = done ? stampK(t, st.m1, 0.25) : popK(t, st.t + 0.4, 0.3);
          ctx.save(); ctx.translate(PC.x, P.y + 320); ctx.scale(k, k); ctx.rotate(-0.03);
          sticker(ctx, -330, -95, 660, 170, 30, done ? GOLD : CREAM, 10, 6); text(ctx, done ? '72 ÷ 7% ≈ 10' : '72 ÷ 7% = ?', 0, 22, { size: 96 }); ctx.restore();
          text(ctx, done ? 'years to double' : 'how long to double?', PC.x, P.y + 480, { size: 44, alpha: clamp((t - st.t - 0.6) / 0.3) }); }
        ctx.restore();
      }
      if (out > 0) {
        ctx.save(); ctx.globalAlpha = out;
        const ages = [25, 35, 45, 55, 65], vals = ['$1k', '$2k', '$4k', '$8k', '$16k'], base = P.y + P.h - 120;
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(P.x + 50, base + 8); ctx.lineTo(P.x + P.w - 50, base + 8); ctx.stroke();
        ages.forEach((age, i) => {
          const x = P.x + 120 + i * 140, tk = st.m2 - 1.6 + i * 0.4, k = clamp((t - tk) / 0.3), nCoins = Math.pow(2, i);
          text(ctx, `age ${age}`, x, base + 56, { size: 26, weight: 800, color: MUTED });
          const shown = Math.ceil(nCoins * k);
          for (let j = 0; j < Math.min(shown, 16); j++) coin(ctx, x + (j % 2 ? 9 : -9) * (i > 2 ? 1 : 0), base - 10 - j * 19, 34, 0, 0.42);
          if (k >= 1) text(ctx, vals[i], x, base - 10 - Math.min(nCoins, 16) * 19 - 30, { size: 34, color: i === 4 ? GREEN_D : INK });
        });
        text(ctx, '*7%/yr is an example, not a promise', PC.x, P.y + 70, { size: 24, weight: 800, color: MUTED });
        ctx.restore();
      }
      sparkle(ctx, PC.x + 300, P.y + 230, t, st.m1); sparkle(ctx, P.x + 680, P.y + 140, t, st.m2, GREEN);
    });
  }

  function sceneOutro(ctx, t) {
    const t0 = S.S.outro[0];
    bg(ctx, t, GREEN_L);
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); ctx.rotate(-0.02); text(ctx, 'Time wins.', 0, 0, { size: 128, color: GREEN_D }); ctx.restore();
    // small money + time = big money
    const items = [
      (x, y) => coin(ctx, x, y, 44),
      (x, y) => { ctx.fillStyle = WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 52, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 34); ctx.moveTo(x, y); const a = t * 3; ctx.lineTo(x + Math.cos(a) * 28, y + Math.sin(a) * 28); ctx.stroke(); },
      (x, y) => cashPile(ctx, x, y + 70, 2, 4, 66, 26),
    ];
    const xs = [CX - 300, CX, CX + 300], y = 640, labs = ['small money', 'lots of time', 'big money'];
    items.forEach((fn, i) => {
      const tk = ev.land + i * BEAT; if (t < tk) return; const kk = popK(t, tk, 0.3);
      ctx.save(); ctx.translate(xs[i], y); ctx.scale(kk, kk); ctx.translate(-xs[i], -y); fn(xs[i], y); ctx.restore();
      text(ctx, labs[i], xs[i], y + 120, { size: 30, weight: 800, color: MUTED, alpha: clamp((t - tk) / 0.2) });
      if (i) text(ctx, i === 1 ? '+' : '=', (xs[i] + xs[i - 1]) / 2, y + 26, { size: 80, alpha: clamp((t - tk) / 0.2) });
    });
    penny(ctx, CX + 360, 900 + 8 * Math.sin(t * 4), 64, { mood: t >= ev.subscribe ? 'wow' : 'happy', t, look: -1 });
    const by = 1060, sub = t >= ev.subscribe;
    const bk = sub ? 1 + 0.12 * pulse(t, ev.subscribe, 10) : 1;
    ctx.save(); ctx.translate(CX, by); ctx.scale(bk, bk); sticker(ctx, -250, -52, 500, 104, 52, sub ? GREEN : RED, 8, 5);
    text(ctx, sub ? '✓ Subscribed' : 'Subscribe', 0, 16, { size: 44, weight: 900, color: WHITE }); ctx.restore();
    const ca = clamp((t - (ev.subscribe - 0.8)) / 0.6);
    if (ca > 0) {
      const x = lerp(CX + 330, CX + 120, ease.outCubic(ca)), yy = lerp(by + 260, by + 20, ease.outCubic(ca));
      ctx.save(); ctx.translate(x, yy); ctx.scale(1.4, 1.4); ctx.fillStyle = WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 36); ctx.lineTo(9, 27); ctx.lineTo(16, 42); ctx.lineTo(22, 39); ctx.lineTo(15, 25); ctx.lineTo(27, 25); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    const q = 'Penny or the million? Comment!';
    text(ctx, q, CX, by + 150, { size: fit(ctx, q, SAFE.w - 60, 46), alpha: clamp((t - ev.subscribe - 0.3) / 0.4) });
    text(ctx, 'Education only — not financial advice', CX, by + 210, { size: 24, weight: 800, color: MUTED, alpha: clamp((t - ev.land) / 0.4) });
  }

  // ---------- the progress bar (sticker style) ----------
  function stageAt(t) {
    if (t < T(2)) return { i: 0, t0: 0 };
    if (t >= S.S.outro[0]) return { i: 5, t0: S.S.outro[0] };
    const st = S.steps.filter((x) => x.t <= t).pop(), first = S.steps.find((x) => x.stage === st.stage);
    return { i: st.stage, t0: first.t };
  }
  function progressBar(ctx, t) {
    const { i: cur, t0 } = stageAt(t), n = S.STAGES.length, x0 = SAFE.x + 90, x1 = SAFE.x + SAFE.w - 90;
    const xs = S.STAGES.map((_, k) => lerp(x0, x1, k / (n - 1)));
    sticker(ctx, SAFE.x + 10, BAR_Y - 62, SAFE.w - 20, 128, 36, WHITE, 7, 5);
    const prev = Math.max(0, Math.min(cur, n - 1) - 1), target = Math.min(cur, n - 1);
    const fx = lerp(xs[prev], xs[target], ease.inOutCubic(clamp((t - t0) / 0.45)));
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(23,23,28,0.15)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0, BAR_Y - 14); ctx.lineTo(x1, BAR_Y - 14); ctx.stroke();
    ctx.strokeStyle = GREEN; ctx.beginPath(); ctx.moveTo(x0, BAR_Y - 14); ctx.lineTo(cur === 0 && t < T(2) ? x0 : cur >= 5 ? x1 : fx, BAR_Y - 14); ctx.stroke();
    S.STAGES.forEach((name, k) => {
      const x = xs[k], y = BAR_Y - 14, done = k < cur || cur === 5, active = k === cur && cur < 5;
      if (done) { coin(ctx, x, y, 18); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 2, y + 6); ctx.lineTo(x + 8, y - 6); ctx.stroke(); }
      else if (active) { const k2 = popK(t, t0, 0.3) * (1 + 0.12 * Math.max(0, 1 - clock.phase(t) * 4)); ctx.save(); ctx.translate(x, y); ctx.scale(k2, k2); ctx.fillStyle = 'rgba(255,194,61,0.35)'; ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.fill(); coin(ctx, 0, 0, 20); ctx.restore(); }
      else { ctx.strokeStyle = 'rgba(23,23,28,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.stroke(); }
      text(ctx, name, x, BAR_Y + 44, { size: 24, weight: 800, color: active ? INK : done ? GREEN_D : MUTED });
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
    post: { paper: 0, vignette: 0.06, grain: 0.012 },
    fadeOut: 0.8,
  });
})();
