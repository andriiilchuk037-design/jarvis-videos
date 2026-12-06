// THE FILM — "A Million Seconds = 11 Days" (Money, Simply #1). Style: "money you can see" — cream paper, ink outlines,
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

  // ---------- time machines ----------
  const tickNow = (t) => S.dayAt(t);
  const lastTick = (t) => { let tt = -9; for (const x of S.days) if (x.t <= t) tt = x.t; return tt; };
  const bumpK = (t) => 1 + 0.1 * Math.max(0, 1 - (t - lastTick(t)) / 0.18);
  // a stopwatch: hand angle in turns
  function watch(ctx, x, y, r, turns, accent = GOLD) {
    ctx.save(); ctx.translate(x, y);
    rr(ctx, -r * 0.16, -r - r * 0.32, r * 0.32, r * 0.24, 6, accent, INK, 4);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(r * 0.08, r * 0.08, r, 0, 7); ctx.fill();
    ctx.fillStyle = WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); ctx.stroke(); }
    const a = turns * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = accent; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.78, -Math.PI / 2, a); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill();
    ctx.restore();
  }
  // a big rolling money counter
  function counter(ctx, t, x, y, w, str, accent, label) {
    sticker(ctx, x - w / 2, y - 80, w, 150, 26, CREAM, 7, 5);
    if (label) chip(ctx, label, x - w / 2 + 20 + G.measure(ctx, label, 24, F, 800) / 2 + 18, y - 76, accent, 24);
    const size = fit(ctx, str, w - 70, 92), k = bumpK(t);
    ctx.save(); ctx.translate(x, y + 38); ctx.scale(k, k); text(ctx, str, 0, 0, { size }); ctx.restore();
  }
  function stamp(ctx, t, t0, str, x, y, fill, color = INK, size = 64, rot = -0.06) {
    if (t < t0) return; const k = stampK(t, t0, 0.2), w = G.measure(ctx, str, size, F, 900);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); sticker(ctx, -w / 2 - 30, -size * 0.92, w + 60, size * 1.3, 22, fill, 8, 5); text(ctx, str, 0, 0, { size, color }); ctx.restore();
  }
  const countTo = (t, t0, t1, max) => max * ease.inCubic(clamp((t - t0) / (t1 - t0)));
  const usd = (v) => '$' + Math.round(v).toLocaleString('en-US');
  function sunMoon(ctx, x, y, r, t) {
    const a = t * 1.6; ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(23,23,28,0.25)'; ctx.lineWidth = 4; ctx.setLineDash([2, 12]); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const sx = Math.cos(a) * r, sy = Math.sin(a) * r; ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(sx, sy, 26, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E8E4F7'; ctx.beginPath(); ctx.arc(-sx, -sy, 22, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(-sx + 10, -sy - 6, 18, 0, 7); ctx.fill();
    ctx.restore();
  }

  // =============== scenes ===============
  function scenePreview(ctx, t) {
    bg(ctx, t, PLUM);
    const k = stampK(t, -0.06);
    ctx.save(); ctx.translate(CX, 390); ctx.scale(k, k); ctx.rotate(-0.03);
    sticker(ctx, -400, -120, 800, 170, 28, WHITE, 10, 6); text(ctx, '1,000,000 sec', 0, -48, { size: 58, color: MUTED }); text(ctx, '= 11 days', 0, 28, { size: 74 }); ctx.restore();
    ctx.save(); ctx.translate(CX, 690); ctx.rotate(0.03); sticker(ctx, -420, -120, 840, 180, 28, GREEN, 10, 6); text(ctx, '1,000,000,000 sec', 0, -44, { size: 56, color: WHITE }); text(ctx, '= ???', 0, 38, { size: 84, color: WHITE }); ctx.restore();
    penny(ctx, CX, 960 + 12 * Math.sin(t * 5), 110, { mood: 'wow', t });
    if (t >= T(0, 1)) {
      const b = popK(t, T(0, 1), 0.3); ctx.save(); ctx.translate(CX, 1175); ctx.scale(b, b);
      sticker(ctx, -190, -50, 380, 100, 50, GOLD, 7, 5); text(ctx, 'Guess!', -24, 18, { size: 54 });
      const yb = 4 * Math.sin(t * 12); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(96, -12 + yb); ctx.lineTo(136, -12 + yb); ctx.lineTo(116, 14 + yb); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  function sceneHook(ctx, t) {
    bg(ctx, t, SKY);
    chip(ctx, 'MONEY, SIMPLY · #2', CX, 286, GREEN_L, 28, INK, clamp((t - 0.05) / 0.25));
    text(ctx, '1 million seconds', CX, 440, { size: fit(ctx, '1 million seconds', SAFE.w - 60, 96) });
    text(ctx, '= 11 days', CX, 550, { size: 96, color: PLUM });
    const k = stampK(t, ev.titleWords[2]); ctx.save(); ctx.translate(CX, 720); ctx.scale(k, k); ctx.rotate(-0.03);
    const s2 = '1 billion = ?', sz = fit(ctx, s2, SAFE.w - 40, 140); text(ctx, s2, 0, 0, { size: sz, color: GREEN_D }); ctx.restore();
    watch(ctx, CX - 180, 960, 110, t * 0.5, SKY);
    penny(ctx, CX + 190, 960, 100, { mood: 'nervous', t, look: -1 });
    if (t >= ev.pill) popChip(ctx, t, ev.pill, '$1 per second', CX + 240, 830, GOLD, 32, INK, -0.06);
    if (t >= T(1)) caption(ctx, ['Most people', ['guess wrong.', WHITE, RED]], t, T(1), 1240);
  }

  // 01 — the stopwatch lands (m1); one coin per second drops onto a pile; sun and moon circle (24/7, m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, 'THE DEAL', () => {
      const wx = PC.x - 170, wy = P.y + 250, u = moveU(t, st.m1);
      dotted(ctx, [[P.x + P.w - 120, P.y + 110], [wx + 140, wy - 60]], GOLD_D, preA(t, st.m1));
      if (u > 0) watch(ctx, lerp(P.x + P.w + 150, wx, u), lerp(P.y + 60, wy, u), 140, t >= st.m1 ? (t - st.m1) / 6 : 0, GOLD);
      const n = tickNow(t);
      for (let i = 0; i < Math.min(n, 5); i++) coin(ctx, PC.x + 230, P.y + P.h - 90 - i * 22, 40, 0, 0.45);
      if (n > 0) text(ctx, usd(Math.min(n, 5)), PC.x + 230, P.y + P.h - 220 - Math.min(n, 5) * 22, { size: 60, color: GREEN_D });
      if (t >= st.m2 - 0.6) { sunMoon(ctx, PC.x - 170, P.y + 250, 210, t); }
      if (t >= st.m2) stamp(ctx, t, st.m2, '24 / 7', PC.x + 220, P.y + 150, SKY, INK, 56, 0.06);
      sparkle(ctx, wx, wy, t, st.m1);
    });
  }
  // 02 — the counter runs to $1,000 (m1 → m2): the stopwatch shows ~17 minutes
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, 'THOUSAND', () => {
      const v = countTo(t, st.t + 0.7, st.m2, 1000);
      counter(ctx, t, PC.x, P.y + 160, 600, usd(v), SKY, 'EARNED');
      watch(ctx, PC.x - 160, P.y + 450, 130, v / 1000 * (1000 / 3600), SKY);
      const mins = Math.floor(v / 60), secs = Math.floor(v % 60);
      text(ctx, `${mins}:${String(secs).padStart(2, '0')}`, PC.x + 190, P.y + 430, { size: 96 });
      text(ctx, 'min : sec', PC.x + 190, P.y + 480, { size: 26, weight: 800, color: MUTED });
      stamp(ctx, t, st.m2, '≈ 17 MIN', PC.x + 190, P.y + 580, GOLD, INK, 50, -0.05);
    });
  }
  // 03 — the counter runs to $1,000,000; a 12-day strip fills (m2: 11.6 days)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, 'MILLION', () => {
      const v = countTo(t, st.t + 0.7, st.m2, 1e6), days = v / 86400;
      counter(ctx, t, PC.x, P.y + 160, 640, usd(v), PLUM, 'EARNED');
      const cw = 104, gap = 10, x0 = PC.x - (6 * cw + 5 * gap) / 2;
      for (let i = 0; i < 12; i++) {
        const c = i % 6, r = Math.floor(i / 6), x = x0 + c * (cw + gap), y = P.y + 300 + r * (cw * 0.8 + gap), f = clamp(days - i);
        rr(ctx, x + 4, y + 4, cw, cw * 0.8, 12, INK); rr(ctx, x, y, cw, cw * 0.8, 12, CREAM, INK, 3);
        if (f > 0) { ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, cw, cw * 0.8, 12); ctx.clip(); ctx.fillStyle = PLUM; ctx.fillRect(x, y, cw * f, cw * 0.8); ctx.restore(); rr(ctx, x, y, cw, cw * 0.8, 12, null, INK, 3); }
        text(ctx, `${i + 1}`, x + cw / 2, y + cw * 0.52, { size: 34, color: f >= 1 ? WHITE : MUTED });
      }
      stamp(ctx, t, st.m2, '11.6 DAYS', PC.x, P.y + 560, GOLD, INK, 60, -0.04);
    });
  }
  // 04 — "a month?" gets crossed out (m1); a 32-year bar fills, candles tick (m2: 31.7 years)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, 'BILLION', () => {
      // the wrong guess
      const gA = 1 - clamp((t - st.m1 - 0.5) / 0.3);
      if (gA > 0) { ctx.save(); ctx.globalAlpha = gA; stamp(ctx, t, st.m1 - 0.6, 'a month?', PC.x, P.y + 200, CREAM, MUTED, 70, -0.04);
        if (t >= st.m1) { const w = 360 * clamp((t - st.m1) / 0.2); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(PC.x - 180, P.y + 180); ctx.lineTo(PC.x - 180 + w, P.y + 180 - w * 0.15); ctx.stroke(); } ctx.restore(); }
      // the years bar
      const yr = 31.7 * ease.inOutCubic(clamp((t - st.m1 - 0.2) / (st.m2 - st.m1 - 0.2)));
      if (t >= st.m1) {
        const bx = P.x + 70, bw = P.w - 140, by = P.y + 360;
        sticker(ctx, bx, by, bw, 70, 35, CREAM, 6, 4);
        if (yr > 0.3) { ctx.save(); ctx.beginPath(); ctx.roundRect(bx, by, bw, 70, 35); ctx.clip(); ctx.fillStyle = GREEN; ctx.fillRect(bx, by, bw * yr / 32, 70); ctx.restore(); rr(ctx, bx, by, bw, 70, 35, null, INK, 4); }
        for (const yy of [0, 10, 20, 30]) { const x = bx + bw * yy / 32; text(ctx, String(yy), x, by + 112, { size: 26, weight: 800, color: MUTED }); }
        const k = bumpK(t); ctx.save(); ctx.translate(PC.x, P.y + 270); ctx.scale(k, k); text(ctx, `${yr.toFixed(1)} years`, 0, 0, { size: 84, color: yr >= 31.6 ? GREEN_D : INK }); ctx.restore();
      }
      if (t >= st.m2) { stamp(ctx, t, st.m2, '31.7 YEARS', PC.x, P.y + 560, GREEN, WHITE, 64, -0.05); penny(ctx, P.x + P.w - 90, P.y + 110, 56, { mood: 'wow', t }); }
    });
  }
  // 05 — one million = one small square (m1); a billion = 1,000 of them (m2)
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, 'WHY?', () => {
      const cols = 40, rows = 25, cs = 15, gx = PC.x - (cols * cs) / 2, gy = P.y + 140;
      const n = t < st.m2 - 0.8 ? 0 : Math.floor(1000 * ease.inCubic(clamp((t - (st.m2 - 0.8)) / 0.8)));
      for (let i = 0; i < 1000; i++) {
        const c = i % cols, r = Math.floor(i / cols), x = gx + c * cs, y = gy + r * cs;
        if (i === 0) { if (t >= st.m1 - 0.3) { ctx.fillStyle = GOLD; ctx.fillRect(x, y, cs - 2, cs - 2); } }
        else if (i < n) { ctx.fillStyle = (i % 7) ? GREEN : GREEN_D; ctx.fillRect(x, y, cs - 2, cs - 2); }
        else { ctx.strokeStyle = 'rgba(23,23,28,0.12)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, cs - 2, cs - 2); }
      }
      if (t >= st.m1) { ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(gx + 6, gy + 6); ctx.lineTo(gx + 90, gy - 60); ctx.stroke(); popChip(ctx, t, st.m1, '= 1 million', gx + 180, gy - 60, GOLD, 30, INK); }
      if (t >= st.m2) stamp(ctx, t, st.m2, '1,000 of them = 1 BILLION', PC.x, P.y + 580, GREEN, WHITE, 40, -0.03);
    });
  }
  // 06 — a timeline back into the past: pyramids (4,500 yrs) → the Ice Age (31,700 yrs, m2)
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, 'TRILLION', () => {
      const lx0 = P.x + P.w - 80, lx1 = P.x + 80, ly = P.y + 380;
      const u = ease.inOutCubic(clamp((t - st.m1 + 0.2) / (st.m2 - st.m1 + 0.2))), years = 31700 * u, x = lerp(lx0, lx1, u);
      ctx.strokeStyle = 'rgba(23,23,28,0.2)'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx0, ly); ctx.lineTo(lx1, ly); ctx.stroke();
      ctx.strokeStyle = RED; ctx.beginPath(); ctx.moveTo(lx0, ly); ctx.lineTo(x, ly); ctx.stroke();
      const mark = (yrs, lab, dy) => { const mx = lerp(lx0, lx1, yrs / 31700); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(mx, ly, 9, 0, 7); ctx.fill(); if (years >= yrs) text(ctx, lab, mx, ly + dy, { size: 26, weight: 800, color: MUTED }); };
      mark(0, 'TODAY', 50); mark(4500, 'PYRAMIDS', -30); mark(11700, 'ICE AGE ENDS', 50);
      if (t >= st.m1 - 0.2) { const k = bumpK(t); ctx.save(); ctx.translate(PC.x, P.y + 220); ctx.scale(k, k); text(ctx, `${Math.round(years).toLocaleString('en-US')} years`, 0, 0, { size: 80 }); ctx.restore(); }
      text(ctx, 'ago', PC.x, P.y + 270, { size: 30, weight: 800, color: MUTED, alpha: clamp((t - st.m1) / 0.3) });
      if (t >= st.m2) {
        // snowflake at the far end
        ctx.save(); ctx.translate(lx1 + 10, ly - 70); ctx.strokeStyle = SKY; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-32, 0); ctx.lineTo(32, 0); ctx.stroke(); } ctx.restore();
        stamp(ctx, t, st.m2, '31,700 YEARS', PC.x, P.y + 560, RED, WHITE, 60, -0.04);
      }
    });
  }

  function sceneOutro(ctx, t) {
    const t0 = S.S.outro[0];
    bg(ctx, t, GREEN_L);
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 370); ctx.scale(k, k); ctx.rotate(-0.02); text(ctx, 'Huge difference.', 0, 0, { size: fit(ctx, 'Huge difference.', SAFE.w - 60, 110), color: GREEN_D }); ctx.restore();
    const rows = [['MILLION', '11.6 days', PLUM], ['BILLION', '31.7 years', GREEN], ['TRILLION', '31,700 years', RED]];
    rows.forEach(([a, b, c], i) => {
      const tk = ev.land + i * BEAT; if (t < tk) return; const kk = popK(t, tk, 0.3), y = 530 + i * 125;
      ctx.save(); ctx.translate(CX, y); ctx.scale(kk, kk); sticker(ctx, -400, -50, 800, 100, 24, WHITE, 7, 5);
      chip(ctx, a, -250, 12, c, 30, c === GOLD ? INK : WHITE); text(ctx, b, 140, 18, { size: 50 }); ctx.restore();
    });
    penny(ctx, CX + 360, 940 + 8 * Math.sin(t * 4), 56, { mood: t >= ev.subscribe ? 'wow' : 'happy', t, look: -1 });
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
    const q = 'Full video: how tall is $1 billion? ▶ on my channel';
    text(ctx, q, CX, by + 150, { size: fit(ctx, q, SAFE.w - 60, 40), alpha: clamp((t - ev.subscribe - 0.3) / 0.4) });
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
