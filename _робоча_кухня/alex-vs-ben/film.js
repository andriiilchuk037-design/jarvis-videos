// THE FILM — "Alex ($100/mo from 20) vs Ben ($500/mo from 40)" (Money, Simply #33). Style: "money you can see" — cream paper, ink outlines,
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
    return '$' + Math.round(v).toLocaleString('en-US');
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
  // the age counter: AGE nn, bumps on every birthday
  function ageCounter(ctx, t, x, y, accent) {
    const age = dayNow(t), bump = 1 + 0.1 * Math.max(0, 1 - (t - lastTick(t)) / 0.18);
    sticker(ctx, x - 150, y - 62, 300, 110, 26, CREAM, 7, 5);
    chip(ctx, 'AGE', x - 150 + 60, y - 58, accent, 24);
    ctx.save(); ctx.translate(x, y + 26); ctx.scale(bump, bump); text(ctx, `${age}`, 0, 0, { size: 84 }); ctx.restore();
  }
  // a person badge: coloured circle + initial + name
  function badge(ctx, x, y, r, name, color, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    rr(ctx, -r + 6, -r + 6, 2 * r, 2 * r, r, INK); rr(ctx, -r, -r, 2 * r, 2 * r, r, color, INK, 5);
    text(ctx, name[0], 0, r * 0.36, { size: r * 1.05, color: WHITE });
    ctx.restore();
  }
  // two bars: ALEX (sky) and BEN (plum), heights on a fixed scale
  function race(ctx, t, a, b, max, o = {}) {
    const base = P.y + P.h - 90, hmax = (o.hmax || P.h - 300), bw = 190, xs = [PC.x - 170, PC.x + 170];
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(P.x + 50, base + 6); ctx.lineTo(P.x + P.w - 50, base + 6); ctx.stroke();
    [[a, SKY, 'ALEX'], [b, PLUM, 'BEN']].forEach(([v, c, name], i) => {
      const h = Math.max(v / max * hmax, 6), win = o.win === i;
      sticker(ctx, xs[i] - bw / 2, base - h, bw, h, 10, c, 6, 4);
      if (win) rr(ctx, xs[i] - bw / 2 - 14, base - h - 14, bw + 28, h + 28, 16, null, GREEN, 8);
      text(ctx, money(v), xs[i], base - h - 24, { size: fit(ctx, money(v), bw + 70, 44), color: win ? GREEN_D : INK });
      text(ctx, name, xs[i], base + 46, { size: 28, weight: 800, color: MUTED });
    });
  }

  // =============== scenes ===============
  // the first 1.5 s: the choice, already on screen at frame 0
  function scenePreview(ctx, t) {
    bg(ctx, t, GREEN_L);
    const k = stampK(t, -0.06);
    ctx.save(); ctx.translate(CX, 300); ctx.scale(k, k); ctx.rotate(-0.02);
    text(ctx, 'Who has more at 65?', 0, 0, { size: fit(ctx, 'Who has more at 65?', SAFE.w - 80, 84) }); ctx.restore();
    const bob = 10 * Math.sin(t * 5);
    [[CX - 210, 'Alex', SKY, '$100/mo', 'from age 20'], [CX + 210, 'Ben', PLUM, '$500/mo', 'from age 40']].forEach(([x, n, c, a1, a2], i) => {
      badge(ctx, x, 560 + (i ? -bob : bob), 110, n, c);
      text(ctx, n.toUpperCase(), x, 735, { size: 44 });
      chip(ctx, a1, x, 830, i ? PLUM : SKY, 40, WHITE);
      text(ctx, a2, x, 900, { size: 34, weight: 800, color: MUTED });
    });
    ctx.save(); ctx.translate(CX, 600); ctx.rotate(-0.1); sticker(ctx, -54, -44, 108, 88, 22, RED, 6, 5); text(ctx, 'VS', 0, 20, { size: 50, color: WHITE }); ctx.restore();
    if (t >= T(0, 1)) {
      const b = popK(t, T(0, 1), 0.3); ctx.save(); ctx.translate(CX, 1090); ctx.scale(b, b);
      sticker(ctx, -190, -50, 380, 100, 50, GOLD, 7, 5); text(ctx, 'Which?', -24, 18, { size: 54 });
      const yb = 4 * Math.sin(t * 12); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(96, -12 + yb); ctx.lineTo(136, -12 + yb); ctx.lineTo(116, 14 + yb); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  function sceneHook(ctx, t) {
    bg(ctx, t, GOLD);
    chip(ctx, 'MONEY, SIMPLY', CX, 286, GREEN_L, 28, INK, clamp((t - 0.05) / 0.25));
    text(ctx, 'Start early', CX, 445, { size: fit(ctx, 'Start early', SAFE.w - 60, 120) });
    const k = stampK(t, ev.titleWords[2]); ctx.save(); ctx.translate(CX, 600); ctx.scale(k, k); ctx.rotate(-0.02);
    const s2 = 'or pay more?', sz = fit(ctx, s2, SAFE.w - 40, 130); text(ctx, s2, 0, 0, { size: sz, color: GREEN_D }); ctx.restore();
    const wob = Math.max(...ev.shake.map((e) => (t >= e ? Math.exp(-(t - e) * 4) * Math.sin((t - e) * 16) : 0)));
    badge(ctx, CX - 210, 900, 100, 'Alex', SKY, 1 + 0.05 * wob); badge(ctx, CX + 210, 900, 100, 'Ben', PLUM, 1 - 0.05 * wob);
    ctx.save(); ctx.translate(CX, 910); ctx.rotate(-0.1); sticker(ctx, -54, -44, 108, 88, 22, RED, 6, 5); text(ctx, 'VS', 0, 20, { size: 50, color: WHITE }); ctx.restore();
    if (t >= ev.pill) popChip(ctx, t, ev.pill, '7% a year', CX + 250, 720, SKY, 34, INK, -0.06);
    if (t >= T(1)) caption(ctx, ['Closer than', ['you think.', WHITE, RED]], t, T(1), 1240);
  }

  // 01 — Alex pops in (m1); Ben pops in (m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, 'THE PLAN', () => {
      [[PC.x - 190, 'Alex', SKY, '$100 / month', 'from age 20', st.m1], [PC.x + 190, 'Ben', PLUM, '$500 / month', 'from age 40', st.m2]].forEach(([x, n, c, a1, a2, tk], i) => {
        const pre = preA(t, tk);
        if (t < tk) { dotted(ctx, [[x + (i ? 160 : -160), P.y + 560], [x, P.y + 300]], c, pre); return; }
        badge(ctx, x, P.y + 190, 96, n, c, popK(t, tk, 0.35));
        text(ctx, n.toUpperCase(), x, P.y + 345, { size: 46 });
        chip(ctx, a1, x, P.y + 440, c, 36, WHITE, clamp((t - tk) / 0.2));
        text(ctx, a2, x, P.y + 520, { size: 34, weight: 800, color: MUTED, alpha: clamp((t - tk) / 0.2) });
        sparkle(ctx, x + 80, P.y + 120, t, tk, c);
      });
    });
  }
  // 02 — ages 21..40 tick (to m1): Alex grows to $52,093; Ben stays at $0 (m2 chip)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, 'AGE 20 → 40', () => {
      ageCounter(ctx, t, P.x + 190, P.y + 128, st.accent);
      const age = dayNow(t);
      race(ctx, t, S.alexAt(age), S.benAt(age), 60000, { hmax: 330 });
      if (t >= st.m2) popChip(ctx, t, st.m2, 'Ben: $0 so far', PC.x + 190, P.y + 110, RED, 30, WHITE, 0.04);
      sparkle(ctx, PC.x - 170, P.y + 250, t, st.m1, SKY);
    });
  }
  // 03 — money paid in: Alex $54,000 (m1), Ben $150,000 (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, 'MONEY PAID IN', () => {
      const ga = ease.outCubic(clamp((t - (st.m1 - TR)) / TR)), gb = ease.outCubic(clamp((t - (st.m2 - TR)) / TR));
      race(ctx, t, 54000 * ga, 150000 * gb, 160000, { hmax: 420 });
      text(ctx, '45 years × $100', PC.x - 170, P.y + 80, { size: 30, weight: 800, color: MUTED, alpha: clamp((t - st.m1) / 0.3) });
      text(ctx, '25 years × $500', PC.x + 170, P.y + 80, { size: 30, weight: 800, color: MUTED, alpha: clamp((t - st.m2) / 0.3) });
      if (t >= st.m2) popChip(ctx, t, st.m2 + 0.3, '≈ 3× more', PC.x + 170, P.y + 150, RED, 30, WHITE, -0.04);
    });
  }
  // 04 — ages 41..60 (to m1: neck and neck), 61..65 (to m2: Ben wins by $25,777)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, 'AGE 40 → 65', () => {
      const boom = t >= ev.boom, age = Math.max(40, dayNow(t));
      const shake = boom ? 8 * Math.exp(-(t - ev.boom) * 6) * Math.sin((t - ev.boom) * 50) : 0;
      ctx.save(); ctx.translate(shake, 0);
      ageCounter(ctx, t, P.x + 190, P.y + 128, st.accent);
      race(ctx, t, S.alexAt(age), S.benAt(age), 420000, { hmax: 330, win: boom ? 1 : -1 });
      if (t >= st.m1 && age <= 60) popChip(ctx, t, st.m1, 'neck and neck!', PC.x + 190, P.y + 110, GOLD, 30, INK, -0.03);
      if (age >= 61 && !boom) popChip(ctx, t, S.days.find((x) => x.d === 61).t, 'Ben passes Alex', PC.x + 190, P.y + 110, PLUM, 30, WHITE, 0.03);
      if (boom) popChip(ctx, t, ev.boom, 'Ben wins by $25,777', PC.x + 190, P.y + 110, GREEN, 30, WHITE, 0.03);
      ctx.restore();
      sparkle(ctx, PC.x + 170, P.y + 260, t, ev.boom, GREEN);
    });
  }
  // 05 — Alex's first $100 grows to $2,312 (m1); Ben's first $100 to $573 (m2)
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, 'THE FIRST $100', () => {
      [[PC.x - 190, 'Alex', SKY, 2312, 'age 20 → 65', st.m1], [PC.x + 190, 'Ben', PLUM, 573, 'age 40 → 65', st.m2]].forEach(([x, n, c, v, lab, tk], i) => {
        const g = ease.outCubic(clamp((t - (tk - TR - 0.4)) / (TR + 0.4))), val = lerp(100, v, g), r = 72 + 103 * Math.sqrt((val - 100) / 2212);
        const cy = P.y + 340;
        coin(ctx, x, cy, Math.min(r, 175));
        text(ctx, money(val), x, cy + 20, { size: fit(ctx, money(val), r * 1.45, 64), color: INK });
        badge(ctx, x - 120, P.y + 110, 40, n, c);
        text(ctx, lab, x, P.y + P.h - 60, { size: 30, weight: 800, color: MUTED });
        if (t >= tk) popChip(ctx, t, tk, i ? '5.7×' : '23×', x + 90, P.y + 140, i ? PLUM : GREEN, 32, WHITE, 0.05);
      });
    });
  }
  // 06 — "if Ben started at 20 too": a third, huge bar $1,896,297 (m1); example-rate note (m2)
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, 'WHAT IF', () => {
      const base = P.y + P.h - 90, hmax = P.h - 230, max = 1.95e6, bw = 160, xs = [PC.x - 230, PC.x, PC.x + 230];
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(P.x + 40, base + 6); ctx.lineTo(P.x + P.w - 40, base + 6); ctx.stroke();
      const g = ease.outCubic(clamp((t - (st.m1 - 1.4)) / 1.4));
      [[379259, SKY, 'ALEX'], [405036, PLUM, 'BEN'], [1896297 * g, GREEN, 'BEN AT 20']].forEach(([v, c, n], i) => {
        if (i === 2 && g <= 0) return;
        const h = Math.max(v / max * hmax, 6); sticker(ctx, xs[i] - bw / 2, base - h, bw, h, 10, c, 6, 4);
        text(ctx, short$(v), xs[i], base - h - 22, { size: 40, color: i === 2 ? GREEN_D : INK });
        text(ctx, n, xs[i], base + 44, { size: 24, weight: 800, color: MUTED });
      });
      if (t >= st.m2) text(ctx, '*7%/yr is an example, not a promise', PC.x, P.y + 60, { size: 24, weight: 800, color: MUTED });
      sparkle(ctx, xs[2], P.y + 120, t, st.m1, GREEN);
    });
  }

  function sceneOutro(ctx, t) {
    const t0 = S.S.outro[0];
    bg(ctx, t, GREEN_L);
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); ctx.rotate(-0.02); text(ctx, 'Start early.', 0, 0, { size: 120, color: GREEN_D }); ctx.restore();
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
    const q = 'Alex or Ben? Comment!';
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
