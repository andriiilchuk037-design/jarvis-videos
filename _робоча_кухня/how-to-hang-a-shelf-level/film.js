// THE FILM — "How to Hang a Shelf Level". Every visual is a pure function of t.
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

  // =============== the DIY kit ===============
  const WALL = '#F5EFE6', WALL_D = '#E7DED0', WOOD = '#D9A86C', WOOD_D = '#B98549', WOOD_L = '#E9C08A', LEVEL_G = '#7BC86C', TOOL = '#F2B632', TOOL_D = '#C98F14', PENCIL = '#F7C531';
  const SX1 = () => CARD.x + 230, SX2 = () => CARD.x + 550, LY = () => CARD.y + 250, FLOOR = () => CARD.y + CARD.h - 60;
  function wall(ctx, reveal = 0, floor = true) {
    ctx.fillStyle = WALL; ctx.fillRect(CARD.x, CARD.y, CARD.w, CARD.h);
    ctx.strokeStyle = WALL_D; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const x = CARD.x + 40 + i * 90; ctx.beginPath(); ctx.moveTo(x, CARD.y + 70); ctx.lineTo(x, CARD.y + CARD.h); ctx.stroke(); }
    if (floor) { const fy = FLOOR(); rr(ctx, CARD.x - 10, fy, CARD.w + 20, 26, 0, '#FFFFFF', INK, 4); ctx.fillStyle = WOOD; ctx.fillRect(CARD.x, fy + 26, CARD.w, 60); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(CARD.x, fy + 26); ctx.lineTo(CARD.x + CARD.w, fy + 26); ctx.stroke(); }
    if (reveal > 0) {
      ctx.save(); ctx.globalAlpha = reveal; ctx.setLineDash([14, 10]); ctx.strokeStyle = '#B98549'; ctx.lineWidth = 4; ctx.fillStyle = 'rgba(217,168,108,0.16)';
      for (const x of [SX1(), SX2()]) { ctx.fillRect(x - 32, CARD.y, 64, FLOOR() - CARD.y); ctx.strokeRect(x - 32, CARD.y - 10, 64, FLOOR() - CARD.y + 10); }
      ctx.restore();
    }
  }
  function studFinder(ctx, x, y, lit = 0, mode = 'stud') {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(40,30,60,0.15)'; ctx.beginPath(); ctx.roundRect(-58, -82, 124, 180, 30); ctx.fill();
    rr(ctx, -64, -92, 128, 180, 30, TOOL, INK, 5);
    rr(ctx, -42, -66, 84, 56, 10, '#2B3A33', INK, 4);
    if (mode === 'stud') { text(ctx, lit > 0.5 ? 'STUD' : '· · ·', 0, -30, { size: 22, weight: 800, color: lit > 0.5 ? '#9EF0A0' : '#6F8F7A' }); }
    else { text(ctx, lit > 0.5 ? 'SAFE' : 'AC ?', 0, -30, { size: 22, weight: 800, color: lit > 0.5 ? '#9EF0A0' : '#F7C531' }); }
    ctx.fillStyle = lit > 0.5 ? '#5BE36B' : '#E86A43'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 26, 14, 0, 7); ctx.fill(); ctx.stroke();
    if (lit > 0.5) { ctx.strokeStyle = 'rgba(91,227,107,0.6)'; ctx.lineWidth = 4; for (const r of [24, 34]) { ctx.beginPath(); ctx.arc(0, 26, r, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 26, r, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); } }
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, 70); ctx.lineTo(0, 84); ctx.lineTo(14, 70); ctx.stroke();
    ctx.restore();
  }
  function pencil(ctx, x, y, rot = -0.6) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round';
    ctx.fillStyle = WOOD_L; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, -12); ctx.lineTo(30, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -4); ctx.lineTo(10, 4); ctx.closePath(); ctx.fill();
    rr(ctx, 30, -12, 170, 24, 2, PENCIL, INK, 4); rr(ctx, 200, -12, 18, 24, 2, METAL, INK, 4); rr(ctx, 218, -12, 22, 24, 8, '#F4A7B9', INK, 4);
    ctx.restore();
  }
  function mark(ctx, x, y, k) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; const d = 16 * clamp(k); ctx.beginPath(); ctx.moveTo(x - d, y); ctx.lineTo(x + d, y); ctx.moveTo(x, y - d * 0.7); ctx.lineTo(x, y + d * 0.7); ctx.stroke(); ctx.restore(); }
  function tape(ctx, x, fy, ytop, u) {
    const y1 = lerp(fy - 70, ytop, u);
    ctx.save();
    rr(ctx, x - 14, y1, 28, fy - 70 - y1 + 4, 3, '#F7D64A', INK, 4);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; for (let yy = fy - 80; yy > y1 + 6; yy -= 16) { ctx.beginPath(); ctx.moveTo(x - 14, yy); ctx.lineTo(x - ((Math.round((fy - yy) / 16) % 4) ? 4 : -2), yy); ctx.stroke(); }
    rr(ctx, x - 20, y1 - 8, 40, 12, 3, METAL, INK, 3);
    rr(ctx, x - 66, fy - 100, 132, 110, 28, TOOL, INK, 5); ctx.fillStyle = '#2B2B33'; ctx.beginPath(); ctx.arc(x, fy - 45, 26, 0, 7); ctx.fill(); ctx.fillStyle = METAL; ctx.beginPath(); ctx.arc(x, fy - 45, 10, 0, 7); ctx.fill();
    ctx.restore();
  }
  function level(ctx, x, y, w, bub = 0, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(40,30,60,0.15)'; ctx.fillRect(-w / 2 + 6, -26 + 8, w, 52);
    rr(ctx, -w / 2, -26, w, 52, 10, LEVEL_G, INK, 5);
    rr(ctx, -w / 2 + 16, -12, 40, 24, 6, '#5DA84F'); rr(ctx, w / 2 - 56, -12, 40, 24, 6, '#5DA84F');
    rr(ctx, -60, -15, 120, 30, 15, '#E9FBD8', INK, 4);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const dx of [-20, 20]) { ctx.beginPath(); ctx.moveTo(dx, -15); ctx.lineTo(dx, 15); ctx.stroke(); }
    const bx = clamp(bub, -1, 1) * 36; ctx.fillStyle = '#C5F05A'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(bx, 0, 15, 10, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(bx - 5, -4, 5, 3, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drill(ctx, x, y, rot = 0, spin = 0, t = 0) {
    // (x, y) = the bit's tip
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = METAL; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(70, -6); ctx.lineTo(70, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (spin > 0) { ctx.strokeStyle = INK; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const xx = 14 + ((i * 14 + t * 400) % 56); ctx.beginPath(); ctx.moveTo(xx, -5); ctx.lineTo(xx + 6, 5); ctx.stroke(); } }
    rr(ctx, 70, -22, 40, 44, 8, '#2B2B33', INK, 4);
    rr(ctx, 108, -44, 170, 88, 30, TOOL, INK, 5);
    ctx.fillStyle = TOOL; ctx.beginPath(); ctx.moveTo(190, 40); ctx.lineTo(240, 40); ctx.lineTo(262, 180); ctx.lineTo(202, 180); ctx.closePath(); ctx.fill(); ctx.stroke();
    rr(ctx, 186, 170, 100, 46, 12, '#2B2B33', INK, 4);
    rr(ctx, 172, 40, 18, 34, 6, '#2B2B33');
    ctx.restore();
  }
  function hole(ctx, x, y, k) { if (k <= 0) return; ctx.save(); ctx.fillStyle = '#5B4A3A'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 8 * popK(k, 0, 1), 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  function screw(ctx, x, y, k = 1, rot = 0) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(rot); ctx.fillStyle = METAL; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.stroke(); ctx.restore(); }
  // an L-bracket on the wall: (x, y) = the top of the plate (where the shelf sits)
  function bracket(ctx, x, y, s = 1, screws = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(40,30,60,0.15)'; ctx.fillRect(-14, 6, 40, 130);
    ctx.fillStyle = '#4A4F5A'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(20, 120); ctx.lineTo(-20, 120); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5E6470'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(34, -16); ctx.lineTo(-6, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    for (const [dy, i] of [[30, 0], [92, 1]]) { const k = clamp(screws * 2 - i); if (k > 0) screw(ctx, x, y + dy * s, k * s, k * 3); else { ctx.fillStyle = '#2B2B33'; ctx.beginPath(); ctx.arc(x, y + dy * s, 6 * s, 0, 7); ctx.fill(); } }
  }
  // the shelf board (front view): (x, y) = centre of its bottom edge
  function shelf(ctx, x, y, w, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(40,30,60,0.14)'; ctx.fillRect(-w / 2 + 8, 6, w, 18);
    ctx.fillStyle = WOOD_L; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-w / 2, -34); ctx.lineTo(w / 2, -34); ctx.lineTo(w / 2 + 20, -56); ctx.lineTo(-w / 2 + 20, -56); ctx.closePath(); ctx.fill(); ctx.stroke();
    rr(ctx, -w / 2, -34, w, 34, 4, WOOD, INK, 5);
    ctx.strokeStyle = WOOD_D; ctx.lineWidth = 3; for (const [a, b2, yy] of [[-0.4, -0.1, -22], [0.05, 0.35, -12]]) { ctx.beginPath(); ctx.moveTo(w * a, yy); ctx.lineTo(w * b2, yy); ctx.stroke(); }
    ctx.restore();
  }
  // books + a little plant standing on a shelf top (x = shelf centre, y = shelf bottom)
  function shelfStuff(ctx, x, y, w, k = 1, t = 0) {
    if (k <= 0) return;
    const top = y - 46;
    const books = [['#F07C4F', 40, 150], ['#9ED8B3', 34, 130], ['#B8A6F2', 44, 162], ['#F7D64A', 30, 120]];
    let bx = x - w / 2 + 50;
    books.forEach(([c, bw, bh], i) => { const kk = popK(k, i * 0.12, 0.5); if (kk <= 0) { bx += bw + 6; return; } ctx.save(); ctx.translate(bx + bw / 2, top); ctx.scale(1, kk); rr(ctx, -bw / 2, -bh, bw, bh, 5, c, INK, 4); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-bw / 2 + 7, -bh + 18, bw - 14, 8); ctx.restore(); bx += bw + 6; });
    const kp = popK(k, 0.5, 0.5);
    if (kp > 0) { ctx.save(); ctx.translate(x + w / 2 - 110, top); ctx.scale(kp, kp);
      ctx.fillStyle = '#7BC86C'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const a of [-0.9, -0.35, 0.25, 0.8]) { ctx.save(); ctx.translate(0, -70); ctx.rotate(a + 0.05 * Math.sin(t * 2 + a)); ctx.beginPath(); ctx.ellipse(0, -40, 18, 44, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = '#E86A43'; ctx.beginPath(); ctx.moveTo(-44, -80); ctx.lineTo(44, -80); ctx.lineTo(34, 0); ctx.lineTo(-34, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    const kc = popK(k, 0.7, 0.5);
    if (kc > 0) { ctx.save(); ctx.translate(x + w / 2 - 230, top); ctx.scale(kc, kc); rr(ctx, -34, -64, 68, 64, 12, '#FFFFFF', INK, 4); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(36, -32, 14, -1.3, 1.3); ctx.stroke(); ctx.restore(); }
  }
  // a dimension arrow with text
  function dim(ctx, x0, x1, y, str, a, color = INK) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    for (const [xx, d] of [[x0, 1], [x1, -1]]) { ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx + 16 * d, y - 10); ctx.lineTo(xx + 16 * d, y + 10); ctx.closePath(); ctx.fill(); }
    ctx.restore(); popLabel(ctx, 1, 0, str, (x0 + x1) / 2, y - 40, color); ctx.globalAlpha = 1;
  }

  // ---------- hook: a shelf drops onto its brackets and settles dead level ----------
  function sceneHook(ctx, t) {
    G.bg(ctx, CREAM); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(240,124,79,0.32)', 'rgba(158,216,179,0.4)');
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 150, 250, 300, 56, 28, '#FFFFFF', 'rgba(43,43,51,0.15)', 2);
    text(ctx, 'FIX IT · BASICS', CX, 289, { size: 28, weight: 800, color: INK }); ctx.restore();
    const [t1, t2, t3] = ev.titleWords;
    const l1 = 'How to hang a shelf', s1 = fit(ctx, l1, SAFE.w - 40, 100);
    if (t >= t1) {
      const wA = G.measure(ctx, 'How to ', s1, F, 900), wFull = G.measure(ctx, l1, s1, F, 900), x0 = CX - wFull / 2;
      let k = stampK(t, t1); ctx.save(); ctx.translate(x0 + G.measure(ctx, 'How to', s1, F, 900) / 2, 440); ctx.scale(k, k); G.text(ctx, 'How to', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore();
      if (t >= t2) { const wv = wFull - wA; k = stampK(t, t2); ctx.save(); ctx.translate(x0 + wA + wv / 2 + 6, 440); ctx.scale(k, k); G.text(ctx, 'hang a shelf', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore(); }
    }
    if (t >= t3) { const k = stampK(t, t3); ctx.save(); ctx.translate(CX, 600); ctx.scale(k, k); text(ctx, 'level', 0, 0, { size: 170, color: '#3DA36B' }); ctx.restore(); }
    if (t >= ev.pill) {
      const k = popK(t, ev.pill, 0.3);
      ctx.save(); ctx.translate(CX + 230, 690); ctx.rotate(-0.06); ctx.scale(k, k); rr(ctx, -150, -38, 300, 76, 38, INK);
      text(ctx, 'in 6 steps', 0, 14, { size: 38, weight: 800, color: '#FFFFFF' }); ctx.restore();
    }
    const sx = CX - 30, sy = 960, sw = 520;
    rr(ctx, CX - 340, 760, 620, 380, 30, WALL, 'rgba(43,43,51,0.2)', 3);
    bracket(ctx, sx - 170, sy, 1); bracket(ctx, sx + 170, sy, 1);
    const [s0] = ev.shake;
    let rot = 0, yy = sy;
    if (t < s0) { const u = clamp((t - (s0 - 0.5)) / 0.5); yy = lerp(700, sy, ease.inQuad(u)); rot = 0.18 * (1 - u); }
    else rot = 0.07 * Math.exp(-(t - s0) * 3) * Math.sin((t - s0) * 14);
    shelf(ctx, sx, yy, sw, rot);
    if (t >= s0) { level(ctx, sx, sy - 82, 260, rot * 12, rot); if (Math.abs(rot) < 0.004 && t > s0 + 0.9) popLabel(ctx, t, s0 + 0.9, 'level!', sx + 230, sy - 150, GREEN); }
    if (t >= T(1)) claude(ctx, t, CX + 320, 1150, 0.55, 'happy');
    if (t >= T(1)) caption(ctx, ['No more', ['crooked shelves', '#FFFFFF', INK]], t, T(1), 1250);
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


  // 01 — the stud finder slides to the stud and beeps (m1), a pencil marks it (m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const x1 = SX1(), x2 = SX2(), ly = LY();
      wall(ctx, clamp((t - st.m1) / 0.4));
      const mv = { t1: st.m1, P0: [CARD.x + CARD.w - 110, ly + 40], C: [CARD.x + CARD.w / 2, ly + 120], P1: [x1, ly + 40] };
      guide(ctx, t, mv, INK);
      const P = bez(mv.P0, mv.C, mv.P1, moveU(t, st.m1));
      const fa = 1 - clamp((t - (st.m2 - TR - 0.2)) / 0.3);
      mark(ctx, x1, ly - 70, clamp((t - st.m2) / 0.15));
      if (fa > 0) { ctx.save(); ctx.globalAlpha = fa; studFinder(ctx, P[0], P[1], t >= st.m1 ? 1 : 0); ctx.restore(); }
      const mv2 = { t1: st.m2, P0: [x1 + 260, ly - 230], C: [x1 + 180, ly - 120], P1: [x1, ly - 70] };
      guide(ctx, t, mv2, INK);
      if (t >= st.m2 - TR - 0.3 && t < st.m2 + 0.9) { const Q = bez(mv2.P0, mv2.C, mv2.P1, moveU(t, st.m2)); ctx.save(); ctx.globalAlpha = 1 - clamp((t - st.m2 - 0.5) / 0.4); pencil(ctx, Q[0] + 4 * Math.sin(t * 40) * clamp((t - st.m2) * 5) * (t < st.m2 + 0.3), Q[1], -0.7); ctx.restore(); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'beep!', x1 + 150, ly - 10, INK);
      if (t >= st.m2 + 0.35) dim(ctx, x1, x2, ly + 230, '16 in / 40 cm', clamp((t - st.m2 - 0.35) / 0.3), '#B98549');
      sparkle(ctx, x1, ly, t, st.m1); sparkle(ctx, x1, ly - 70, t, st.m2);
    });
  }
  // 02 — a tape measure runs up from the floor (m1), a pencil marks the height (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const x1 = SX1(), ly = LY(), fy = FLOOR();
      wall(ctx, 1);
      mark(ctx, x1, ly - 70, 1);
      const u1 = moveU(t, st.m1);
      dotted(ctx, [[x1 + 70, fy - 110], [x1 + 70, ly + 20]], INK, preA(t, st.m1) * 0.9);
      if (t >= st.m1 - TR - 0.4) tape(ctx, x1, fy, ly, u1);
      mark(ctx, x1 + 50, ly, clamp((t - st.m2) / 0.15));
      const mv2 = { t1: st.m2, P0: [x1 + 300, ly - 180], C: [x1 + 220, ly - 60], P1: [x1 + 50, ly] };
      guide(ctx, t, mv2, INK);
      if (t >= st.m2 - TR - 0.3 && t < st.m2 + 0.9) { const Q = bez(mv2.P0, mv2.C, mv2.P1, moveU(t, st.m2)); ctx.save(); ctx.globalAlpha = 1 - clamp((t - st.m2 - 0.5) / 0.4); pencil(ctx, Q[0], Q[1], -0.7); ctx.restore(); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'your height', x1 + 230, (ly + fy) / 2, INK);
      if (t >= st.m2 + 0.35) popLabel(ctx, t, st.m2 + 0.35, 'from the floor', x1 + 230, fy - 40, INK);
      sparkle(ctx, x1, ly - 8, t, st.m1); sparkle(ctx, x1 + 50, ly, t, st.m2);
    });
  }
  // 03 — the level lands on the mark, bubble settles in the middle (m1), a pencil draws the line (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const x1 = SX1(), x2 = SX2(), ly = LY(), cx = (x1 + x2) / 2;
      wall(ctx, 1);
      mark(ctx, x1 + 50, ly, 1);
      const L0 = [cx + 40, CARD.y - 120], u1 = moveU(t, st.m1);
      dotted(ctx, [[cx + 300, CARD.y + 90], [cx + 300, ly - 50]], st.accent, preA(t, st.m1) * 0.9);
      const lx = lerp(L0[0], cx, u1), lyy = lerp(L0[1], ly - 28, ease.outCubic(u1));
      // the pencil line below the level
      const dl = clamp((t - (st.m2 - TR)) / TR), xa = x1 - 90, xb = lerp(xa, x2 + 90, dl);
      if (dl > 0) { ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(xa, ly); ctx.lineTo(xb, ly); ctx.stroke(); }
      const bub = t < st.m1 ? -0.9 : -0.9 * Math.exp(-(t - st.m1) * 4) * Math.cos((t - st.m1) * 9);
      if (u1 > 0) level(ctx, lx, lyy, 460, bub, (1 - u1) * -0.15);
      if (dl > 0 && t < st.m2 + 0.9) { ctx.save(); ctx.globalAlpha = 1 - clamp((t - st.m2 - 0.5) / 0.4); pencil(ctx, xb, ly, 0.6); ctx.restore(); }
      if (t >= st.m1 + 0.4) popLabel(ctx, t, st.m1 + 0.4, 'bubble centered', cx, ly - 130, inkOf(st));
      if (t >= st.m2) { popLabel(ctx, t, st.m2, 'level line', cx, ly + 90, inkOf(st)); check(ctx, x2 + 110, ly + 90, 24, GREEN, popK(t, st.m2 + 0.05, 0.25)); }
      sparkle(ctx, cx, ly - 30, t, st.m1); sparkle(ctx, x2 + 90, ly, t, st.m2);
    });
  }
  // 04 — the scanner says no wires here (m1), the drill makes pilot holes on the line (m2)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const x1 = SX1(), x2 = SX2(), ly = LY();
      wall(ctx, 1);
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1 - 90, ly); ctx.lineTo(x2 + 90, ly); ctx.stroke();
      const u1 = moveU(t, st.m1);
      const sa = 1 - clamp((t - (st.m2 - TR - 0.3)) / 0.3);
      if (sa > 0) { const P = [lerp(CARD.x + CARD.w - 110, x1 + 160, u1), ly + 170]; ctx.save(); ctx.globalAlpha = sa; studFinder(ctx, P[0], P[1], t >= st.m1 ? 1 : 0, 'ac'); ctx.restore(); }
      dotted(ctx, [[CARD.x + CARD.w - 180, ly + 300], [x1 + 240, ly + 300]], st.accent, preA(t, st.m1) * 0.9);
      const hk = (x, y, t0) => hole(ctx, x, y, clamp((t - t0) / 0.3));
      const holes = [[x1, ly + 30, st.m2], [x1, ly + 92, st.m2 + 0.15], [x2, ly + 30, st.m2 + 0.5], [x2, ly + 92, st.m2 + 0.65]];
      holes.forEach(([x, y, t0]) => hk(x, y, t0));
      const u2 = moveU(t, st.m2), da = 1 - clamp((t - st.m2 - 1.0) / 0.4);
      if (t >= st.m2 - TR - 0.3 && da > 0) {
        let dx = lerp(x1 + 160, x1, u2), dy = lerp(ly + 200, ly + 30, u2);
        if (t > st.m2 + 0.3) { const k = clamp((t - st.m2 - 0.3) / 0.25); dx = lerp(x1, x2, k); }
        ctx.save(); ctx.globalAlpha = da; drill(ctx, dx, dy, 0.15, t >= st.m2 - 0.6 ? 1 : 0, t); ctx.restore();
      }
      if (t >= st.m1) { popLabel(ctx, t, st.m1, 'no wires', x1 + 160, ly + 300, GREEN); }
      if (t >= st.m2 + 0.35) popLabel(ctx, t, st.m2 + 0.35, 'no stud? anchors', CARD.x + CARD.w / 2, CARD.y + 120, inkOf(st));
      sparkle(ctx, x1 + 160, ly + 120, t, st.m1); sparkle(ctx, x1, ly + 30, t, st.m2);
    });
  }
  // 05 — the first bracket lands on the line (m1), screws drive in (m2), then the second bracket
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const x1 = SX1(), x2 = SX2(), ly = LY();
      wall(ctx, 1);
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1 - 90, ly); ctx.lineTo(x2 + 90, ly); ctx.stroke();
      for (const x of [x1, x2]) { hole(ctx, x, ly + 30, 1); hole(ctx, x, ly + 92, 1); }
      const mv = { t1: st.m1, P0: [CARD.x + 90, CARD.y + CARD.h - 90], C: [CARD.x + 80, ly + 40], P1: [x1, ly] };
      guide(ctx, t, mv, st.accent);
      const u1 = moveU(t, st.m1);
      if (u1 > 0) { const P = bez(mv.P0, mv.C, mv.P1, u1); bracket(ctx, P[0], P[1], 1, clamp((t - (st.m2 - 0.4)) / 0.5)); }
      const b2 = clamp((t - st.m2 - 0.35) / 0.4);
      if (b2 > 0) bracket(ctx, x2, lerp(ly + 200, ly, ease.outCubic(b2)), 1, clamp((t - st.m2 - 1.0) / 0.5));
      if (t >= st.m2 - TR - 0.2 && t < st.m2 + 0.5) { const k = clamp((t - (st.m2 - TR - 0.2)) / 0.3) * (1 - clamp((t - st.m2) / 0.4)); ctx.save(); ctx.globalAlpha = k; drill(ctx, x1 + 6, ly + 30 + 62 * clamp((t - (st.m2 - 0.4)) / 0.4), 0.1, 1, t); ctx.restore(); }
      if (b2 >= 1 && t > st.m2 + 1.6) { level(ctx, (x1 + x2) / 2, ly - 40, 420, 0); popLabel(ctx, t, st.m2 + 1.6, 'level ✓', (x1 + x2) / 2, ly - 110, GREEN); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'on the line', x1 - 20, ly + 200, inkOf(st));
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'into the stud', x1 + 160, ly + 300, inkOf(st));
      sparkle(ctx, x1, ly, t, st.m1); sparkle(ctx, x1, ly + 60, t, st.m2);
    });
  }
  // 06 — the shelf drops onto the brackets (m1), screws go in from below (m2) → level
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const x1 = SX1(), x2 = SX2(), ly = LY(), cx = (x1 + x2) / 2, sw = x2 - x1 + 280;
      wall(ctx, 0.5);
      bracket(ctx, x1, ly, 1, 1); bracket(ctx, x2, ly, 1, 1);
      dotted(ctx, [[cx, CARD.y + 80], [cx, ly - 90]], st.accent, preA(t, st.m1) * 0.9);
      const u1 = moveU(t, st.m1);
      const land = t >= st.m1 ? 0.04 * Math.exp(-(t - st.m1) * 5) * Math.sin((t - st.m1) * 16) : 0;
      if (u1 > 0) shelf(ctx, cx, lerp(CARD.y - 120, ly - 16, ease.inQuad(u1)) + 16, sw, land);
      const u2 = moveU(t, st.m2);
      if (t >= st.m2 - TR - 0.4 && t < st.m2 + 0.6) { const k = clamp((t - (st.m2 - TR - 0.4)) / 0.3) * (1 - clamp((t - st.m2 - 0.2) / 0.4)); ctx.save(); ctx.globalAlpha = k; drill(ctx, x1 + 30, lerp(ly + 160, ly + 6, u2), Math.PI / 2, 1, t); ctx.restore(); }
      if (t >= st.m2) { screw(ctx, x1 + 30, ly + 6, 0.8); screw(ctx, x2 + 30, ly + 6, popK(t, st.m2 + 0.3, 0.3) * 0.8); }
      if (t >= st.m2 + 0.35) { level(ctx, cx, ly - 72, 380, 0); check(ctx, cx + 240, ly - 72, 26, GREEN, popK(t, st.m2 + 0.4, 0.25)); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'shelf on', CARD.x + 130, CARD.y + 130, inkOf(st));
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'screw from below', cx, ly + 230, inkOf(st));
      sparkle(ctx, cx, ly - 40, t, st.m1); sparkle(ctx, x1 + 30, ly + 10, t, st.m2);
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
    const cx = CX - 70, hy = 820, sw = 600;
    const tf = clamp((t - (ev.land - 0.45)) / 0.45);
    rr(ctx, cx - 340, hy - 330, 680, 520, 34, WALL, 'rgba(43,43,51,0.18)', 3);
    bracket(ctx, cx - 190, hy, 1, 1); bracket(ctx, cx + 190, hy, 1, 1);
    if (tf > 0) {
      const land = t >= ev.land ? 0.05 * Math.exp(-(t - ev.land) * 6) * Math.sin((t - ev.land) * 18) : 0;
      const yy = lerp(-200, hy, ease.inQuad(tf));
      shelf(ctx, cx, yy, sw, land);
      shelfStuff(ctx, cx, yy, sw, clamp((t - ev.land) / 1.2), t);
      if (t >= ev.land) { ctx.save(); ctx.globalAlpha = 1 - clamp((t - ev.land - 0.6) / 0.4); ctx.strokeStyle = '#3DA36B'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(cx - 360 - 30 * clamp((t - ev.land) / 0.5), hy - 350 - 30 * clamp((t - ev.land) / 0.5), 720 + 60 * clamp((t - ev.land) / 0.5), 560 + 60 * clamp((t - ev.land) / 0.5), 40); ctx.stroke(); ctx.restore(); }
    }
    if (t >= ev.land) {
      [['level', BEAT], ['secure', BEAT * 2]].forEach(([w, d], i) => {
        const b = popK(t, ev.land + d, 0.3);
        ctx.save(); ctx.translate(cx + 350, hy + 150 + i * 100); ctx.rotate(i ? -0.04 : 0.05); ctx.scale(b, b);
        rr(ctx, -110, -40, 220, 80, 20, '#FFFFFF', 'rgba(43,43,51,0.12)', 2); check(ctx, -70, 0, 22); text(ctx, w, 25, 11, { size: 30, weight: 800 }); ctx.restore();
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
