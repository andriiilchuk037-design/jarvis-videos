// THE FILM — "How to Fry the Perfect Egg". Every visual is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { BEAT, ev, clock, T } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = S.SAFE;
  const CX = SAFE.x + SAFE.w / 2;
  const INK = '#2B2B33', CREAM = '#F6EFE6', SHIRT = '#DCE9FF', SHIRT_D = '#B9CDEE', WRINKLE = '#7F97C2';
  const F = 'Rubik';
  let VO = null;
  const CARD = { x: CX - 390, y: 495, w: 780, h: 610 };
  const CAP_Y = 1205;
  const CARD_C = { x: CX, y: CARD.y + CARD.h / 2 };

  // ---------- small helpers ----------
  const fit = (ctx, str, maxW, size, weight = 900) => Math.min(size, (size * maxW) / G.measure(ctx, str, size, F, weight));
  const stampK = (t, t0, d = 0.2) => { const a = clamp((t - t0) / d); return a <= 0 ? 0 : 1 + 0.35 * (1 - ease.outCubic(a)); };
  const popK = (t, t0, d = 0.3) => ease.outBack(clamp((t - t0) / d), 2.2);
  const beatSquash = (t) => Math.max(0, 1 - clock.phase(t) * 5);
  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));

  function text(ctx, str, x, y, o) { G.text(ctx, str, x, y, { fam: F, weight: 900, color: INK, align: 'center', boil: 0, ...o }); }

  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 5) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function blobs(ctx, t, a, b) {
    const spots = [[0.15, 0.2, a, 520], [0.85, 0.75, b, 600], [0.75, 0.12, b, 380], [0.2, 0.85, a, 420]];
    spots.forEach(([fx, fy, c, r], i) => {
      const x = fx * W + U.noise1(t * 0.3, i + 1) * 60, y = fy * H + U.noise1(t * 0.3, i + 9) * 60;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    });
  }

  function card(ctx, t, t0) {
    const k = lerp(0.88, 1, popK(t, t0, 0.35));
    ctx.save(); ctx.translate(CARD_C.x, CARD_C.y + 6 * Math.sin((t - t0) * Math.PI)); ctx.rotate(0.006 * Math.sin((t - t0) * Math.PI * 0.5)); ctx.scale(k, k); ctx.translate(-CARD_C.x, -CARD_C.y);
    ctx.save(); ctx.shadowColor = 'rgba(40,30,60,0.18)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
    rr(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 36, '#FFFFFF'); ctx.restore();
    // window dots like a little app
    ['#F07C4F', '#F7D64A', '#9ED8B3'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(CARD.x + 40 + i * 30, CARD.y + 38, 9, 0, 7); ctx.fill(); });
    return () => ctx.restore();
  }

  function sparkle(ctx, x, y, t, t0, color = '#F7C531') {
    const a = (t - t0) / 0.45; if (a < 0 || a > 1) return;
    const r = 34 * Math.sin(Math.PI * a);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * 0.8); ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const ang = (i * Math.PI) / 4, rad = i % 2 ? r * 0.28 : r; ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  // ---------- the shirt (front or back), unit width ≈ 530 ----------
  const SHIRT_PTS = [[-55, -20], [-160, 10], [-265, 185], [-200, 228], [-140, 125], [-140, 430], [140, 430], [140, 125], [200, 228], [265, 185], [160, 10], [55, -20]];
  function shirt(ctx, x, y, s, { back = false, rot = 0, sx = 1, sy = 1, noWings = false } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx, s * sy);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); SHIRT_PTS.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath();
    ctx.fillStyle = SHIRT; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6 / s; ctx.stroke();
    // cuffs
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(d * 265, 185); ctx.lineTo(d * 200, 228); ctx.lineTo(d * 183, 200); ctx.lineTo(d * 245, 158); ctx.closePath();
      ctx.fillStyle = SHIRT_D; ctx.fill(); ctx.stroke();
    }
    if (back) {
      ctx.beginPath(); ctx.moveTo(-150, 60); ctx.quadraticCurveTo(0, 90, 150, 60); ctx.stroke(); // yoke seam
      ctx.beginPath(); ctx.moveTo(0, 82); ctx.lineTo(0, 120); ctx.stroke(); // box pleat
      ctx.beginPath(); ctx.moveTo(-60, -20); ctx.quadraticCurveTo(0, 0, 60, -20); ctx.lineTo(55, -36); ctx.quadraticCurveTo(0, -18, -55, -36); ctx.closePath(); ctx.fillStyle = SHIRT_D; ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(0, 430); ctx.stroke(); // placket
      for (const by of [70, 150, 230, 310, 390]) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(14, by, 9, 0, 7); ctx.fill(); ctx.lineWidth = 4 / s; ctx.stroke(); }
      ctx.lineWidth = 6 / s;
      if (!noWings) wingsPath(ctx);
      rr(ctx, -90, 200, 60, 70, 10, null, INK, 4 / s); // pocket
    }
    ctx.restore();
  }
  function wingsPath(ctx) {
    for (const d of [-1, 1]) { // collar wings
      ctx.beginPath(); ctx.moveTo(d * 62, -24); ctx.lineTo(d * 8, 52); ctx.lineTo(0, 12); ctx.lineTo(d * 30, -34); ctx.closePath();
      ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.stroke();
    }
  }
  function wings(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6 / s; wingsPath(ctx); ctx.restore(); }
  // a point of the shirt in frame coordinates
  const sp = (x, y, s, px, py) => [x + px * s, y + py * s];

  function check(ctx, x, y, r, color = '#3DA36B', k = 1, mark = '#FFFFFF') {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.strokeStyle = mark; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.42, 0); ctx.lineTo(-r * 0.1, r * 0.32); ctx.lineTo(r * 0.45, -r * 0.3); ctx.stroke();
    ctx.restore();
  }

  // ---------- captions with highlighted words (reveal word by word) ----------
  function caption(ctx, items, t, t0, y, size0 = 56) {
    let size = size0;
    const toks = [];
    for (const it of items) {
      if (typeof it === 'string') {
        it.split(/(\n)/).forEach((part) => {
          if (part === '\n') { toks.push({ nl: true }); return; }
          part.split(' ').filter(Boolean).forEach((w) => toks.push({ w }));
        });
      } else toks.push({ w: it[0], color: it[1], bg: it[2] });
    }
    const lines = [[]];
    toks.forEach((k) => (k.nl ? lines.push([]) : lines[lines.length - 1].push(k)));
    const lineW = (ln, sz) => ln.reduce((a, k, j) => a + G.measure(ctx, k.w, sz, F, 800) + (k.bg ? 28 : 0) + (j && !/^[,.]/.test(k.w) ? G.measure(ctx, ' ', sz, F, 800) : 0), 0);
    const widest = Math.max(...lines.map((ln) => lineW(ln, size)));
    if (widest > SAFE.w - 30) size = (size * (SAFE.w - 30)) / widest;
    const sp = G.measure(ctx, ' ', size, F, 800), pad = 14;
    let i = 0;
    const appear = clamp((t - t0) / 0.2);
    lines.forEach((ln, li) => {
      const ws = ln.map((k) => G.measure(ctx, k.w, size, F, 800) + (k.bg ? pad * 2 : 0));
      const gap = (k) => (/^[,.]/.test(k.w) ? 0 : sp);
      const total = ws.reduce((a, b) => a + b, 0) + ln.slice(1).reduce((a, k) => a + gap(k), 0);
      let x = CX - total / 2;
      const yy = y + li * size * 1.3 + (1 - appear) * 20;
      ln.forEach((k, j) => {
        if (j) x += gap(k);
        const lit = t >= t0 + 0.2 + i * 0.11;
        const a = appear * (lit ? 1 : 0.38);
        if (k.bg) {
          ctx.save(); ctx.globalAlpha = a; ctx.translate(x + ws[j] / 2, yy - size * 0.35); ctx.rotate(-0.02); rr(ctx, -ws[j] / 2, -size * 0.66, ws[j], size * 1.25, 12, k.bg); ctx.restore();
          G.text(ctx, k.w, x + pad, yy, { size, fam: F, weight: 800, color: k.color, boil: 0, alpha: a });
        } else G.text(ctx, k.w, x, yy, { size, fam: F, weight: 800, color: k.color || INK, boil: 0, alpha: a });
        x += ws[j]; i++;
      });
    });
  }

  function stepHeader(ctx, t, st) {
    { const a = clamp((t - st.t) / 0.15), lab = `STEP ${+st.n} / ${S.steps.length}`, w = G.measure(ctx, lab, 30, F, 800) + 48;
      ctx.save(); ctx.globalAlpha = a; rr(ctx, CX - w / 2, 246, w, 50, 25, 'rgba(255,255,255,0.92)'); text(ctx, lab, CX, 282, { size: 30, weight: 800, color: INK }); ctx.restore(); }
    const size = fit(ctx, st.title, SAFE.w - 40, 128);
    const k = stampK(t, st.t);
    ctx.save(); ctx.translate(CX, 410); ctx.scale(k, k);
    text(ctx, st.title, 0, 0, { size, color: st.ink === '#FFFFFF' ? '#FFFFFF' : st.ink });
    ctx.restore();
  }

  function claude(ctx, t, x, y, s, mood) {
    const sq = beatSquash(t);
    const o = { x, y: y - (mood === 'worried' ? 0 : hop(t, 26)), s, eyes: mood === 'worried' ? 'worried' : 'happy', blush: 0.5, armL: 0.3, armR: 0.3, sy: 1 - 0.12 * sq, sx: 1 + 0.08 * sq };
    if (mood === 'worried') { o.x += U.noise1(t * 30, 3) * 2; o.armL = o.armR = 0.9; o.sy = 1; o.sx = 1; }
    if (mood === 'cheer') { o.armL = 1.2 + 0.3 * Math.sin(t * 10); o.armR = 1.2 + 0.3 * Math.sin(t * 10 + 1.5); o.mouth = 'open'; }
    if (VO && mood !== 'cheer') { const mo = globalThis.Subs.mouth(VO, t, 'claude'); if (mo && mo.open > 0.05) o.mouth = mo; }
    Ch.claude(ctx, o);
  }

  // =============== generic move helpers ===============
  const pathOf = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
  const bez = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
  const bezPts = (a, c, b, u0 = 0, u1 = 1, n = 24) => Array.from({ length: n + 1 }, (_, i) => bez(a, c, b, lerp(u0, u1, i / n)));
  function dotted(ctx, pts, color, alpha, head = true) {
    if (alpha <= 0.01 || pts.length < 2) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.setLineDash([1, 18]); pathOf(ctx, pts); ctx.stroke(); ctx.setLineDash([]);
    if (head) {
      const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1];
      ctx.translate(x2, y2); ctx.rotate(Math.atan2(y2 - y1, x2 - x1)); ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-12, -16); ctx.lineTo(-12, 16); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  const TR = S.TRAVEL;
  const moveU = (t, t1) => ease.inOutCubic(clamp((t - (t1 - TR)) / TR));
  const preA = (t, t1) => clamp((t - (t1 - TR - 0.9)) / 0.25) * (1 - clamp((t - (t1 - TR)) / 0.15));
  function guide(ctx, t, mv, color) {
    const { t1, P0, C, P1 } = mv;
    dotted(ctx, bezPts(P0, C, P1, 0, 0.94), color, preA(t, t1) * 0.9);
    const u = moveU(t, t1);
    if (u > 0.02) dotted(ctx, bezPts(P0, C, P1, 0, u), color, 0.55 * (1 - clamp((t - t1) / 0.8)), false);
  }
  const label = (ctx, str, x, y, color) => { const w = G.measure(ctx, str, 30, F, 800); rr(ctx, x - w / 2 - 16, y - 33, w + 32, 48, 14, '#FFFFFF', color, 3); text(ctx, str, x, y, { size: 30, weight: 800, color }); };
  function tag(ctx, E, txt, color, dx = 80, dy = -55, alpha = 1) {
    if (alpha <= 0.01) return;
    const x = clamp(E[0] + dx, CARD.x + 110, CARD.x + CARD.w - 110), y = clamp(E[1] + dy, CARD.y + 80, CARD.y + CARD.h - 40);
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(E[0], E[1]); ctx.lineTo(x, y); ctx.stroke();
    label(ctx, txt, x, y + 10, color); ctx.restore();
  }
  function popLabel(ctx, t, t0, str, x, y, color) { if (t < t0) return; const k = popK(t, t0, 0.3); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); label(ctx, str, 0, 0, color); ctx.restore(); }
  const RED = '#D9483B', GREEN = '#3DA36B', METAL = '#BFC6CF', METAL_D = '#8E97A3';

  // =============== the kitchen kit ===============
  const PAN = '#3A3D46', PAN_L = '#5A606C', PAN_IN = '#474B55', YOLK = '#FFB21E', YOLK_D = '#E8900C', BUTTER = '#FFE27A', SHELL = '#F3E3C8', SHELL_D = '#D9C29E', FLAME = '#4C8DF6', WOOD = '#D9A86C', WOOD_D = '#B98549';
  const PANC = () => [CX - 40, CARD.y + 350], PR = 195;
  const KNOB = () => [CARD.x + CARD.w - 120, CARD.y + 175];
  const HANDLE_A = 0.55;
  function pan(ctx, x, y, r) {
    ctx.save(); ctx.lineJoin = 'round';
    // handle
    ctx.save(); ctx.translate(x, y); ctx.rotate(HANDLE_A); rr(ctx, r - 10, -22, 190, 44, 20, '#2B2B33', INK, 5); rr(ctx, r + 150, -8, 24, 16, 8, PAN_L); ctx.restore();
    ctx.fillStyle = 'rgba(40,30,60,0.16)'; ctx.beginPath(); ctx.arc(x + 8, y + 14, r + 14, 0, 7); ctx.fill();
    ctx.fillStyle = PAN_L; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r + 14, 0, 7); ctx.fill(); ctx.stroke();
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 10, x, y, r); g.addColorStop(0, PAN_IN); g.addColorStop(1, PAN);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, r - 22, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    ctx.restore();
  }
  // gas flames around the pan; level 0 off .. 1 low .. 2 medium
  function flames(ctx, x, y, r, level, t) {
    if (level <= 0.02) return;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, f = 1 + 0.18 * Math.sin(t * 22 + i * 1.7), h = (12 + 14 * level) * f;
      ctx.save(); ctx.translate(x + Math.cos(a) * (r + 24), y + Math.sin(a) * (r + 24)); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = FLAME; ctx.globalAlpha = clamp(level); ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(0, -h * 2.2, 7, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#BFD8FF'; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(0, -h, 3, 0); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  // a stove knob: level 0 OFF, 1 LOW, 2 MED, 3 HIGH (pointer angle)
  function knob(ctx, x, y, level) {
    const angOf = (l) => -Math.PI * 5 / 6 + (l - 1) * Math.PI / 3;
    ctx.save();
    [['LOW', 1], ['MED', 2], ['HIGH', 3]].forEach(([w, l]) => { const a = angOf(l); text(ctx, w, x + Math.cos(a) * 80, y + Math.sin(a) * 80 + 7, { size: 20, weight: 800, color: Math.round(level) === l ? INK : 'rgba(43,43,51,0.4)' }); });
    ctx.fillStyle = 'rgba(40,30,60,0.15)'; ctx.beginPath(); ctx.arc(x + 4, y + 7, 50, 0, 7); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 50, 0, 7); ctx.fill(); ctx.stroke();
    const a = angOf(level); ctx.save(); ctx.translate(x, y); ctx.rotate(a); rr(ctx, -10, -14, 52, 28, 12, '#E9E3DA', INK, 4); ctx.fillStyle = '#E86A43'; ctx.beginPath(); ctx.arc(32, 0, 6, 0, 7); ctx.fill(); ctx.restore();
    ctx.restore();
  }
  // the fried egg, top view: cook 0 = raw (see-through white) .. 1 = set; spread 0..1
  function friedEgg(ctx, x, y, s, { cook = 0, spread = 1, t = 0, bubbles = 0, film = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const R = lerp(70, 128, spread);
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, rr2 = R * (1 + 0.11 * Math.sin(3 * a + 1) + 0.07 * Math.sin(5 * a + 2) + 0.012 * Math.sin(t * 6 + a * 4) * bubbles); const px = Math.cos(a) * rr2, py = Math.sin(a) * rr2 * 0.92; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fillStyle = `rgba(255,255,255,${lerp(0.5, 1, cook)})`; ctx.fill();
    ctx.strokeStyle = `rgba(43,43,51,${lerp(0.35, 0.9, cook)})`; ctx.lineWidth = 5 / s; ctx.stroke();
    if (bubbles > 0) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.strokeStyle = 'rgba(43,43,51,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = i * 0.63 + t * 0.6, ph = (t * 3 + i * 0.37) % 1, rad = R * (1.02 + 0.06 * Math.sin(i)); ctx.globalAlpha = bubbles * Math.sin(Math.PI * ph); ctx.beginPath(); ctx.arc(Math.cos(a) * rad, Math.sin(a) * rad * 0.92, 4 + 5 * ph, 0, 7); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = 1; }
    ctx.fillStyle = 'rgba(40,30,60,0.12)'; ctx.beginPath(); ctx.arc(10, 14, 44, 0, 7); ctx.fill();
    ctx.fillStyle = YOLK; ctx.strokeStyle = INK; ctx.lineWidth = 5 / s; ctx.beginPath(); ctx.arc(6, 4, 44, 0, 7); ctx.fill(); ctx.stroke();
    if (film > 0) { ctx.fillStyle = `rgba(255,248,230,${0.35 * film})`; ctx.beginPath(); ctx.arc(6, 4, 44, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-8, -12, 13, 8, -0.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  // a whole egg (side view), rot in rad; crack 0..1 draws the zigzag
  function egg(ctx, x, y, s, rot = 0, crack = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,30,60,0.14)'; ctx.beginPath(); ctx.ellipse(6, 10, 62, 80, 0, 0, 7); ctx.fill();
    ctx.fillStyle = SHELL; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -82); ctx.bezierCurveTo(48, -82, 64, 10, 62, 30); ctx.bezierCurveTo(60, 70, 32, 82, 0, 82); ctx.bezierCurveTo(-32, 82, -60, 70, -62, 30); ctx.bezierCurveTo(-64, 10, -48, -82, 0, -82); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-24, -30, 10, 20, 0.3, 0, 7); ctx.fill();
    if (crack > 0) { ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'miter'; ctx.beginPath(); const n = Math.round(8 * crack); for (let i = 0; i <= n; i++) { const px = -60 + i * 15, py = 40 + (i % 2 ? -10 : 8); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    ctx.restore();
  }
  // an open shell half (cup up or down)
  function shellHalf(ctx, x, y, s, rot, down) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, down ? -s : s);
    ctx.fillStyle = SHELL; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60, 0);
    for (let i = 0; i <= 8; i++) ctx.lineTo(-60 + i * 15, i % 2 ? -10 : 0);
    ctx.bezierCurveTo(62, 40, 34, 70, 0, 70); ctx.bezierCurveTo(-34, 70, -62, 40, -60, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  // a small bowl, side view; fill 0..1 shows the egg inside
  function bowlSide(ctx, x, y, s, fill = 0, tilt = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    if (fill > 0) { ctx.fillStyle = YOLK; ctx.beginPath(); ctx.ellipse(10, -6, 30 * fill, 16 * fill, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#9CC9F0'; ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(-100, 90, 0, 92); ctx.quadraticCurveTo(100, 90, 110, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-80, 24); ctx.quadraticCurveTo(-70, 60, -40, 70); ctx.stroke();
    ctx.restore();
  }
  // a small bowl, top view, with an egg inside
  function bowlTop(ctx, x, y, s, full = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,30,60,0.14)'; ctx.beginPath(); ctx.arc(6, 10, 100, 0, 7); ctx.fill();
    ctx.fillStyle = '#9CC9F0'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#DCEEFC'; ctx.beginPath(); ctx.arc(0, 0, 78, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    if (full > 0.02) friedEgg(ctx, x, y, s * 0.5 * full, { cook: 0, spread: 0.3 });
  }
  function butterPat(ctx, x, y, s, melt = 0, t = 0) {
    const k = 1 - 0.85 * melt;
    if (melt > 0) { ctx.save(); ctx.fillStyle = 'rgba(255,226,122,0.55)'; ctx.beginPath(); ctx.arc(x, y, (60 + 90 * melt) * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#FFF6CF'; ctx.strokeStyle = 'rgba(185,128,44,0.5)'; ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) { const a = i * 0.9, ph = (t * 2.5 + i * 0.29) % 1, rad = (30 + 100 * melt * ((i * 37) % 10) / 10) * s; ctx.globalAlpha = melt * Math.sin(Math.PI * ph); ctx.beginPath(); ctx.arc(x + Math.cos(a) * rad, y + Math.sin(a) * rad, (5 + 6 * ph) * s, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.restore(); }
    if (k > 0.2) { ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); rr(ctx, -46, -34, 92, 68, 14, BUTTER, INK, 5); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-34, -24, 30, 10); ctx.restore(); }
  }
  function lid(ctx, x, y, r, a = 1, t = 0, steam = 0) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(200,225,245,0.42)'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r + 20, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = METAL_D; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, r + 14, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r - 30, Math.PI * 1.15, Math.PI * 1.4); ctx.stroke();
    ctx.fillStyle = '#2B2B33'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
    if (steam > 0) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 7; for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1, sx = x - 60 + i * 60, sy = y - r - 30 - ph * 90; ctx.globalAlpha = a * steam * Math.sin(Math.PI * ph); ctx.beginPath(); ctx.moveTo(sx, sy + 40); ctx.bezierCurveTo(sx + 20, sy + 25, sx - 20, sy + 15, sx, sy); ctx.stroke(); } }
    ctx.restore();
  }
  function timer(ctx, x, y, r, u, color) {
    ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    rr(ctx, x - 14, y - r - 20, 28, 18, 5, INK);
    if (u > 0) { ctx.fillStyle = color; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 10, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; const a = -Math.PI / 2 + u * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 16), y + Math.sin(a) * (r - 16)); ctx.stroke();
    ctx.restore();
  }
  function spatula(ctx, x, y, ang, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.lineJoin = 'round';
    rr(ctx, 60, -12, 230, 24, 12, '#2B2B33', INK, 4);
    rr(ctx, -70, -55, 140, 110, 16, METAL, INK, 5);
    ctx.fillStyle = METAL_D; for (let i = 0; i < 3; i++) rr(ctx, -45 + i * 34, -35, 18, 70, 8, METAL_D);
    ctx.restore();
  }
  function plate(ctx, x, y, r) {
    ctx.save(); ctx.fillStyle = 'rgba(40,30,60,0.16)'; ctx.beginPath(); ctx.arc(x + 8, y + 14, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#E9E3DA'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, 7); ctx.stroke(); ctx.restore();
  }
  function specks(ctx, x, y, r, k, seed = 1) {
    if (k <= 0) return;
    for (let i = 0; i < 22; i++) { const h = Math.sin(i * 12.9898 + seed) * 43758.5453, u = h - Math.floor(h), a = i * 2.4, rad = r * Math.sqrt((i + 0.5) / 22); if (u > k) continue; ctx.fillStyle = i % 3 ? '#2B2B33' : '#FFFFFF'; ctx.strokeStyle = 'rgba(43,43,51,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.9, 4, 0, 7); ctx.fill(); if (i % 3 === 0) ctx.stroke(); }
  }
  function shaker(ctx, x, y, rot, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rr(ctx, -34, -60, 68, 110, 18, '#FFFFFF', INK, 5); rr(ctx, -36, -78, 72, 26, 10, METAL, INK, 5);
    ctx.fillStyle = INK; for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.arc(dx, -66, 3, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  // ---------- hook: an egg drops into a hot pan ----------
  function sceneHook(ctx, t) {
    G.bg(ctx, CREAM); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(247,214,74,0.4)', 'rgba(240,124,79,0.32)');
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 175, 250, 350, 56, 28, '#FFFFFF', 'rgba(43,43,51,0.15)', 2);
    text(ctx, 'KITCHEN · BASICS', CX, 289, { size: 28, weight: 800, color: INK }); ctx.restore();
    const [t1, t2, t3] = ev.titleWords;
    const l1 = 'How to fry the perfect', s1 = fit(ctx, l1, SAFE.w - 40, 96);
    if (t >= t1) {
      const wA = G.measure(ctx, 'How to ', s1, F, 900), wFull = G.measure(ctx, l1, s1, F, 900), x0 = CX - wFull / 2;
      let k = stampK(t, t1); ctx.save(); ctx.translate(x0 + G.measure(ctx, 'How to', s1, F, 900) / 2, 440); ctx.scale(k, k); G.text(ctx, 'How to', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore();
      if (t >= t2) { const wv = wFull - wA; k = stampK(t, t2); ctx.save(); ctx.translate(x0 + wA + wv / 2 + 6, 440); ctx.scale(k, k); G.text(ctx, 'fry the perfect', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore(); }
    }
    if (t >= t3) { const k = stampK(t, t3); ctx.save(); ctx.translate(CX, 600); ctx.scale(k, k); text(ctx, 'egg', 0, 0, { size: 170, color: '#E86A43' }); ctx.restore(); }
    if (t >= ev.pill) {
      const k = popK(t, ev.pill, 0.3);
      ctx.save(); ctx.translate(CX + 230, 690); ctx.rotate(-0.06); ctx.scale(k, k); rr(ctx, -150, -38, 300, 76, 38, INK);
      text(ctx, 'in 6 steps', 0, 14, { size: 38, weight: 800, color: '#FFFFFF' }); ctx.restore();
    }
    const px = CX - 40, py = 920;
    pan(ctx, px, py, 170);
    const [s0, s1t] = ev.shake;
    if (t < s0) { const u = clamp((t - (s0 - 0.5)) / 0.5); egg(ctx, px, lerp(560, py - 60, ease.inQuad(u)), 0.8, u * 2); }
    else {
      const w = Math.exp(-(t - s0) * 3) * Math.sin((t - s0) * 14), sp2 = ease.outBack(clamp((t - s0) / 0.35), 1.6);
      friedEgg(ctx, px, py, 1 + 0.04 * w, { cook: lerp(0.2, 0.7, clamp((t - s0) / 1.5)), spread: lerp(0.3, 1, sp2), t, bubbles: 1 });
      popLabel(ctx, t, s0 + 0.05, 'sizzle!', px + 190, py - 150, '#E86A43');
    }
    if (t >= T(1)) claude(ctx, t, CX + 320, 1150, 0.55, 'happy');
    if (t >= T(1)) caption(ctx, ['No more', ['burnt edges', '#FFFFFF', INK]], t, T(1), 1250);
  }
  function stepBg(ctx, t, st) { ctx.fillStyle = st.bg; ctx.fillRect(0, 0, W, H); blobs(ctx, t, st.bg2, 'rgba(255,255,255,0.35)'); }
  function stepFrame(ctx, t, st, body) {
    stepBg(ctx, t, st); stepHeader(ctx, t, st);
    const done = card(ctx, t, st.t);
    const ox = CARD_C.x, y0 = CARD.y + 120;
    ctx.save(); ctx.beginPath(); ctx.roundRect(CARD.x, CARD.y, CARD.w, CARD.h, 36); ctx.clip();
    body(ox, y0);
    ctx.restore();
    ['#F07C4F', '#F7D64A', '#9ED8B3'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(CARD.x + 40 + i * 30, CARD.y + 38, 9, 0, 7); ctx.fill(); });
    done();
    caption(ctx, st.cap, t, st.t + BEAT, CAP_Y);
  }
  const inkOf = (st) => (st.ink === '#FFFFFF' ? INK : st.ink);


  // 01 — the knob turns to medium and the flames grow (m1), a pat of butter lands and foams (m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const [x, y] = PANC(), [kx, ky] = KNOB();
      const u1 = moveU(t, st.m1), lvl = lerp(0, 2, u1);
      flames(ctx, x, y, PR, lvl, t); pan(ctx, x, y, PR);
      knob(ctx, kx, ky, lvl);
      dotted(ctx, Array.from({ length: 12 }, (_, i) => { const a = Math.PI * 5 / 6 + i * (Math.PI * 2 / 3) / 11; return [kx + Math.cos(a) * 64, ky + Math.sin(a) * 64]; }), INK, preA(t, st.m1) * 0.9);
      const mv = { t1: st.m2, P0: [CARD.x + 110, CARD.y + 140], C: [x - 140, y - 220], P1: [x, y] };
      guide(ctx, t, mv, INK);
      const u2 = moveU(t, st.m2);
      if (t >= st.m2 - TR - 0.3) { const P = bez(mv.P0, mv.C, mv.P1, u2); butterPat(ctx, P[0], P[1], 1, clamp((t - st.m2) / 1.6), t); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'medium', kx - 30, ky + 110, INK);
      if (t >= st.m2 + 0.2) popLabel(ctx, t, st.m2 + 0.2, 'butter', x + 170, y - 170, '#B9802C');
      sparkle(ctx, kx, ky - 60, t, st.m1); sparkle(ctx, x + 60, y - 50, t, st.m2);
    });
  }
  // 02 — side view: the egg taps a flat counter and cracks (m1), opens over a bowl, the egg drops in (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const cy = y0 + 330;
      ctx.fillStyle = WOOD; ctx.fillRect(CARD.x, cy, CARD.w, CARD.h); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(CARD.x, cy); ctx.lineTo(CARD.x + CARD.w, cy); ctx.stroke();
      ctx.strokeStyle = WOOD_D; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(CARD.x + 40 + i * 190, cy + 40 + (i % 2) * 30); ctx.lineTo(CARD.x + 160 + i * 190, cy + 40 + (i % 2) * 30); ctx.stroke(); }
      const ex = ox - 170, bx = ox + 170;
      bowlSide(ctx, bx, cy - 92, 1, clamp((t - st.m2) / 0.2));
      const u1 = moveU(t, st.m1);
      dotted(ctx, [[ex - 90, y0 + 60], [ex - 90, cy - 40]], INK, preA(t, st.m1) * 0.9);
      if (t < st.m2 - TR) {
        const ey = lerp(y0 + 110, cy - 82, u1) - (t >= st.m1 ? 22 * Math.exp(-(t - st.m1) * 8) * Math.sin((t - st.m1) * 30) : 0);
        egg(ctx, ex, ey, 1, 0, t >= st.m1 ? clamp((t - st.m1) / 0.15) : 0);
      } else {
        const u2 = moveU(t, st.m2), hx = lerp(ex, bx, ease.outCubic(clamp(u2 * 2))), hy = lerp(cy - 82, cy - 250, ease.outCubic(clamp(u2 * 2)));
        const open = clamp((u2 - 0.5) * 2);
        shellHalf(ctx, hx - 20 - 60 * open, hy - 10 * open, 0.9, -0.2 - 0.6 * open, true);
        shellHalf(ctx, hx + 20 + 60 * open, hy + 10, 0.9, 0.2 + 0.6 * open, false);
        if (open > 0 && t < st.m2) { const fy = lerp(hy, cy - 100, open); ctx.fillStyle = YOLK; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(bx, fy, 26, 0, 7); ctx.fill(); ctx.stroke(); }
        if (u2 < 0.02) egg(ctx, ex, cy - 82, 1, 0, 1);
      }
      dotted(ctx, [[ex + 40, cy - 200], [bx - 40, cy - 280]], INK, preA(t, st.m2) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'flat surface', ex, cy + 110, INK);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'bowl first', bx, cy + 110, INK);
      sparkle(ctx, ex, cy - 20, t, st.m1); sparkle(ctx, bx, cy - 150, t, st.m2);
    });
  }
  // 03 — the bowl comes close and low to the pan (m1), the egg slides in and spreads (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const [x, y] = PANC();
      flames(ctx, x, y, PR, 2, t); pan(ctx, x, y, PR);
      const u1 = moveU(t, st.m1), u2 = moveU(t, st.m2);
      const B0 = [CARD.x + CARD.w - 120, CARD.y + 170], B1 = [x + 120, y - 120];
      const mvB = { t1: st.m1, P0: B0, C: [B0[0] - 20, B0[1] + 80], P1: B1 };
      guide(ctx, t, mvB, st.accent);
      const BP = bez(mvB.P0, mvB.C, mvB.P1, u1);
      const away = clamp((t - st.m2) / 0.5);
      if (away < 1) { ctx.save(); ctx.globalAlpha = 1 - away; bowlTop(ctx, BP[0] + 160 * away, BP[1] - 60 * away, lerp(0.75, 0.6, u1), 1 - u2); ctx.restore(); }
      const mvE = { t1: st.m2, P0: B1, C: [x + 80, y - 30], P1: [x, y] };
      guide(ctx, t, mvE, st.accent);
      if (u2 > 0.01) { const P = bez(mvE.P0, mvE.C, mvE.P1, u2); friedEgg(ctx, P[0], P[1], 1, { cook: 0, spread: lerp(0.3, 1, ease.outCubic(clamp((t - (st.m2 - 0.3)) / 0.8))), t, bubbles: clamp((t - st.m2) / 0.4) }); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'close & low', CARD.x + 160, CARD.y + 140, inkOf(st));
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'gently', x + 170, y + 190, inkOf(st));
      sparkle(ctx, B1[0] + 40, B1[1] - 40, t, st.m1); sparkle(ctx, x + 60, y - 60, t, st.m2);
    });
  }
  // 04 — the knob drops to low, flames shrink (m1), a timer fills 2–3 minutes (m2)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const [x, y] = PANC(), [kx, ky] = KNOB();
      const u1 = moveU(t, st.m1), lvl = lerp(2, 1, u1);
      flames(ctx, x, y, PR, lvl, t); pan(ctx, x, y, PR);
      knob(ctx, kx, ky, lvl);
      dotted(ctx, Array.from({ length: 8 }, (_, i) => { const a = Math.PI * 1.5 - i * (Math.PI / 3) / 7; return [kx + Math.cos(a) * 64, ky + Math.sin(a) * 64]; }), st.accent, preA(t, st.m1) * 0.9);
      const cook = lerp(0.15, 0.6, clamp((t - st.t) / 8));
      friedEgg(ctx, x, y, 1, { cook, t, bubbles: lerp(1, 0.4, u1) });
      const u2 = clamp((t - (st.m2 - 2.2)) / 2.2), tx = CARD.x + 110, ty = CARD.y + CARD.h - 110;
      if (t >= st.m1 - 0.2) { const k = popK(t, st.m1 - 0.2, 0.3); ctx.save(); ctx.translate(tx, ty); ctx.scale(k, k); timer(ctx, 0, 0, 62, u2, st.accent); ctx.restore(); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'low', kx - 30, ky + 110, inkOf(st));
      if (t >= st.m2) { popLabel(ctx, t, st.m2, '2–3 min', tx + 40, ty - 105, inkOf(st)); check(ctx, tx + 60, ty + 40, 22, GREEN, popK(t, st.m2 + 0.05, 0.25)); }
      sparkle(ctx, kx, ky - 60, t, st.m1); sparkle(ctx, tx, ty - 70, t, st.m2);
    });
  }
  // 05 — a lid lands on the pan (m1), steam sets the top of the white (m2)
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const [x, y] = PANC();
      flames(ctx, x, y, PR, 1, t); pan(ctx, x, y, PR);
      const u2 = moveU(t, st.m2);
      friedEgg(ctx, x, y, 1, { cook: lerp(0.6, 1, u2), t, bubbles: 0.3, film: u2 });
      const u1 = moveU(t, st.m1);
      const L0 = [x - 30, CARD.y - 260];
      dotted(ctx, [[x + 250, CARD.y + 110], [x + 250, y - 120]], st.accent, preA(t, st.m1) * 0.9);
      if (u1 > 0) { const ly = lerp(L0[1], y, ease.outCubic(u1)), lx = lerp(L0[0], x, u1); lid(ctx, lx, ly, PR, 1, t, clamp((t - st.m1) / 0.6)); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'lid on', CARD.x + 130, CARD.y + 130, inkOf(st));
      if (t >= st.m2) { popLabel(ctx, t, st.m2, 'top is set', x + 160, y + 205, GREEN); check(ctx, x + 20, y + 205, 22, GREEN, popK(t, st.m2 + 0.05, 0.25)); }
      sparkle(ctx, x, y - PR - 20, t, st.m1); sparkle(ctx, x - 70, y - 60, t, st.m2);
    });
  }
  // 06 — the spatula lifts the egg onto a plate (m1), salt & pepper sprinkle down (m2)
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const px = CX - 210, py = CARD.y + 360, pr = 140, qx = CX + 190, qy = CARD.y + 360, qr = 170;
      pan(ctx, px, py, pr);
      plate(ctx, qx, qy, qr);
      const u1 = moveU(t, st.m1);
      const mv = { t1: st.m1, P0: [px, py], C: [CX, py - 200], P1: [qx, qy] };
      guide(ctx, t, mv, st.accent);
      const P = bez(mv.P0, mv.C, mv.P1, u1);
      friedEgg(ctx, P[0], P[1], 0.92, { cook: 1, film: 1 });
      if (t >= st.m1 - TR - 0.6 && t < st.m1 + 0.5) { const sa = clamp((t - (st.m1 - TR - 0.6)) / 0.3) * (1 - clamp((t - st.m1) / 0.4)); ctx.save(); ctx.globalAlpha = sa; spatula(ctx, P[0] + 20, P[1] + 30, 0.25, 0.9); ctx.restore(); }
      const sk = clamp((t - (st.m2 - TR)) / TR);
      specks(ctx, qx + 6, qy + 4, 110, sk, 3);
      const sa2 = clamp((t - (st.m2 - TR - 0.5)) / 0.2) * (1 - clamp((t - st.m2 - 0.4) / 0.3));
      if (sa2 > 0) { ctx.save(); ctx.globalAlpha = sa2; shaker(ctx, qx + 90, CARD.y + 130, Math.PI * 0.8 + 0.15 * Math.sin(t * 25), 1); ctx.restore(); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'slide it out', px, py + 200, inkOf(st));
      if (t >= st.m2) { check(ctx, qx + 150, qy + 150, 30, GREEN, popK(t, st.m2 + 0.05, 0.25)); popLabel(ctx, t, st.m2 + 0.1, 'perfect', qx, qy + 210, GREEN); }
      sparkle(ctx, qx, qy - 60, t, st.m1); sparkle(ctx, qx + 70, qy - 30, t, st.m2);
    });
  }
  function turnArrow(ctx, x, y, r, dir, alpha, color) {
    if (alpha <= 0.01) return;
    const a0 = -Math.PI * 0.85, a1 = -Math.PI * 0.85 + dir * Math.PI * 1.25;
    const pts = Array.from({ length: 30 }, (_, i) => { const a = lerp(a0, a1, i / 29); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.42]; });
    dotted(ctx, pts, color, alpha);
  }

  function sceneOutro(ctx, t, preview = false) {
    const t0 = S.S.outro[0];
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(247,214,74,0.45)', 'rgba(158,216,179,0.45)');
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); if (!preview) text(ctx, 'Done!', 0, 0, { size: 140, color: '#E86A43' }); ctx.restore();
    const cx = CX - 90, hy = 700;
    const tf = clamp((t - (ev.land - 0.45)) / 0.45);
    if (tf > 0) {
      const land = t >= ev.land ? Math.exp(-(t - ev.land) * 6) * Math.sin((t - ev.land) * 18) : 0;
      const yy = lerp(-300, hy, ease.inQuad(tf));
      plate(ctx, cx, yy, 210 * (1 - land * 0.03));
      friedEgg(ctx, cx, yy, 1.15, { cook: 1, film: 1 });
      specks(ctx, cx + 6, yy + 4, 130, 1, 3);
      if (t >= ev.land) { ctx.save(); ctx.globalAlpha = 1 - clamp((t - ev.land - 0.6) / 0.4); ctx.strokeStyle = '#E86A43'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, yy, 230 + 40 * clamp((t - ev.land) / 0.5), 0, 7); ctx.stroke(); ctx.restore(); }
    }
    if (t >= ev.land) {
      [['golden yolk', BEAT], ['soft white', BEAT * 2]].forEach(([w, d], i) => {
        const b = popK(t, ev.land + d, 0.3);
        ctx.save(); ctx.translate(cx + 330, hy - 60 + i * 110); ctx.rotate(i ? -0.04 : 0.05); ctx.scale(b, b);
        rr(ctx, -135, -40, 270, 80, 20, '#FFFFFF', 'rgba(43,43,51,0.12)', 2); check(ctx, -95, 0, 22); text(ctx, w, 20, 11, { size: 30, weight: 800 }); ctx.restore();
      });
    }
    if (preview) return;
    const by = 1090, sub = t >= ev.subscribe;
    const bk = sub ? 1 + 0.12 * pulse(t, ev.subscribe, 10) : 1 - 0.06 * clamp(1 - Math.abs(t - ev.subscribe + 0.06) / 0.06);
    ctx.save(); ctx.translate(CX, by); ctx.scale(bk, bk);
    rr(ctx, -250, -50, 500, 100, 50, sub ? '#3DA36B' : INK);
    if (sub) check(ctx, -185, 0, 26, '#FFFFFF', 1, '#3DA36B');
    text(ctx, sub ? 'Subscribed' : 'Subscribe', sub ? 30 : 0, 15, { size: 42, weight: 800, color: '#FFFFFF' });
    ctx.restore();
    const ca = clamp((t - (ev.subscribe - 0.8)) / 0.6);
    if (ca > 0) {
      const [cx0, cy0] = [CX + 330, by + 260], [cx1, cy1] = [CX + 120, by + 20];
      const x = lerp(cx0, cx1, ease.outCubic(ca)), y = lerp(cy0, cy1, ease.outCubic(ca));
      ctx.save(); ctx.translate(x, y); ctx.scale(1.4, 1.4); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 36); ctx.lineTo(9, 27); ctx.lineTo(16, 42); ctx.lineTo(22, 39); ctx.lineTo(15, 25); ctx.lineTo(27, 25); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    claude(ctx, t, CX - 320, by + 60, 0.5, t >= ev.subscribe ? 'cheer' : 'happy');
    { const q = 'What should Dad teach next? Comment!', qa = clamp((t - ev.subscribe - 0.3) / 0.4);
      text(ctx, q, CX, by + 140, { size: fit(ctx, q, SAFE.w - 60, 38, 800), weight: 800, color: INK, alpha: qa }); }
  }

  // ---------- the progress bar: Start → Thread → Sew → Stem → Tie off ----------
  const BAR_Y = 1400;
  function stageAt(t) {
    if (t < T(2)) return { i: 0, t0: 0 };
    if (t >= S.S.outro[0]) return { i: 5, t0: S.S.outro[0] };
    const st = S.steps.filter((x) => x.t <= t).pop();
    const first = S.steps.find((x) => x.stage === st.stage);
    return { i: st.stage, t0: first.t };
  }
  function progressBar(ctx, t) {
    const { i: cur, t0 } = stageAt(t);
    const n = S.STAGES.length, x0 = SAFE.x + 80, x1 = SAFE.x + SAFE.w - 80;
    const xs = S.STAGES.map((_, k) => lerp(x0, x1, k / (n - 1)));
    ctx.save();
    ctx.shadowColor = 'rgba(40,30,60,0.14)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
    rr(ctx, SAFE.x + 6, BAR_Y - 60, SAFE.w - 12, 126, 34, 'rgba(255,255,255,0.94)');
    ctx.restore();
    // the track and its fill (slides to the new stage)
    const prev = Math.max(0, Math.min(cur, n - 1) - 1), target = Math.min(cur, n - 1);
    const fx = lerp(xs[prev], xs[target], ease.inOutCubic(clamp((t - t0) / 0.45)));
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#E7E2DA'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0, BAR_Y - 12); ctx.lineTo(x1, BAR_Y - 12); ctx.stroke();
    ctx.strokeStyle = '#3DA36B'; ctx.beginPath(); ctx.moveTo(x0, BAR_Y - 12); ctx.lineTo(cur === 0 ? x0 : fx, BAR_Y - 12); ctx.stroke();
    S.STAGES.forEach((name, k) => {
      const x = xs[k], y = BAR_Y - 12;
      const done = k < cur || cur === 5, active = k === cur && cur < 5;
      if (done) check(ctx, x, y, 21, '#3DA36B', k === cur - 1 || cur === 5 ? popK(t, t0 + (cur === 5 ? k * 0.08 : 0), 0.3) : 1);
      else if (active) {
        const k2 = popK(t, t0, 0.3) * (1 + 0.12 * Math.max(0, 1 - clock.phase(t) * 4));
        ctx.save(); ctx.translate(x, y); ctx.scale(k2, k2);
        ctx.fillStyle = 'rgba(232,106,67,0.22)'; ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.fill();
        ctx.fillStyle = '#E86A43'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill(); ctx.restore();
      } else { ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#CFC8BD'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill(); ctx.stroke(); }
      text(ctx, name, x, BAR_Y + 46, { size: 24, weight: 800, color: active ? INK : done ? '#2F8C5A' : 'rgba(43,43,51,0.4)' });
    });
  }

  // ---------- the first 1.5 s: the finished result + a promise (stops the scroll) ----------
  const PREVIEW_END = T(0, 2), PROMISE = 'In 1 minute';
  function scenePreview(ctx, t) {
    sceneOutro(ctx, S.S.outro[0] + 2.0 + t * 0.8, true);
    const k = stampK(t, 0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k);
    text(ctx, PROMISE, 0, 0, { size: fit(ctx, PROMISE, SAFE.w - 40, 124), color: '#E86A43' }); ctx.restore();
    if (t >= T(0, 1)) {
      const b = popK(t, T(0, 1), 0.3); ctx.save(); ctx.translate(CX, 1150); ctx.scale(b, b);
      rr(ctx, -200, -46, 400, 92, 46, INK); text(ctx, 'Watch how', -24, 16, { size: 44, weight: 800, color: '#FFFFFF' });
      const yb = 4 * Math.sin(t * 12); ctx.fillStyle = '#F7D64A'; ctx.beginPath(); ctx.moveTo(130, -10 + yb); ctx.lineTo(166, -10 + yb); ctx.lineTo(148, 14 + yb); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  Studio.film({
    async init() {
      const faces = [];
      for (const w of ['500', '800', '900']) {
        faces.push(new FontFace('Rubik', `url(fonts/rubik-latin-${w}-normal.woff2)`, { weight: w, unicodeRange: 'U+0000-00FF, U+2000-206F, U+20AC, U+2122, U+2190-2199' }));
        faces.push(new FontFace('Rubik', `url(fonts/rubik-cyrillic-${w}-normal.woff2)`, { weight: w, unicodeRange: 'U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116' }));
      }
      for (const f of faces) { document.fonts.add(f); await f.load(); }
      VO = await Studio.loadJSON('out/voice.json');
    },
    draw(ctx, t) {
      if (t < PREVIEW_END) { scenePreview(ctx, t); return; }
      if (t < T(2)) sceneHook(ctx, t);
      else if (t >= S.S.outro[0]) sceneOutro(ctx, t);
      else {
        const st = S.steps.filter((x) => x.t <= t).pop();
        [scene1, scene2, scene3, scene4, scene5, scene6][S.steps.indexOf(st)](ctx, t, st);
      }
      progressBar(ctx, t);
    },
    post: { paper: 0, vignette: 0.08, grain: 0.02 },
    fadeOut: 0.8,
  });
})();
