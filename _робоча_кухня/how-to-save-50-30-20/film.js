// THE FILM — "How to Save: the 50/30/20 Rule". Every visual is a pure function of t.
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

  // =============== the money kit ===============
  const M = S.MONEY, fmt = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const CASH = '#7CC48A', CASH_D = '#4E9A5E', GLASS = 'rgba(214,236,250,0.55)', NEEDS_C = '#3DA36B', WANTS_C = '#E86A43', SAVE_C = '#D4963A', GOLD = '#F7C531';
  const JX = [CARD_C.x - 250, CARD_C.x, CARD_C.x + 250], JBASE = () => CARD.y + CARD.h - 95, JW = 190, JH = 290;
  const JARS = [{ pct: '50%', name: 'NEEDS', c: NEEDS_C, fill: 0.9 }, { pct: '30%', name: 'WANTS', c: WANTS_C, fill: 0.54 }, { pct: '20%', name: 'SAVE', c: SAVE_C, fill: 0.36 }];
  function bill(ctx, x, y, rot = 0, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,30,60,0.15)'; ctx.fillRect(-72, -34, 150, 76);
    rr(ctx, -75, -38, 150, 76, 8, CASH, INK, 4); rr(ctx, -62, -26, 124, 52, 6, null, CASH_D, 3);
    ctx.fillStyle = '#E3F4E6'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill(); ctx.strokeStyle = CASH_D; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '$', 0, 10, { size: 28, weight: 900, color: CASH_D }); ctx.restore();
  }
  function coin(ctx, x, y, r = 22) { ctx.save(); ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); text(ctx, '$', x, y + r * 0.4, { size: r * 1.1, weight: 900, color: '#B9802C' }); ctx.restore(); }
  // a glass jar: (x, base) = bottom centre; fill 0..1; label shows the % (and an amount underneath)
  function jar(ctx, x, base, w, h, fill, color, pct, amt = '', alpha = 1, k = 1) {
    if (alpha <= 0.01 || k <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, base); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(40,30,60,0.14)'; ctx.beginPath(); ctx.ellipse(8, 6, w * 0.55, 14, 0, 0, 7); ctx.fill();
    rr(ctx, -w / 2, -h, w, h, 28, GLASS);
    const fh = (h - 40) * clamp(fill);
    if (fh > 1) {
      ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, 28); ctx.clip();
      ctx.fillStyle = color; ctx.globalAlpha *= 0.85; ctx.fillRect(-w / 2, -fh, w, fh); ctx.globalAlpha /= 0.85;
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4; for (let yy = -16; yy > -fh; yy -= 26) { ctx.beginPath(); ctx.moveTo(-w / 2 + 14, yy); ctx.lineTo(w / 2 - 14, yy); ctx.stroke(); }
      ctx.restore();
    }
    rr(ctx, -w / 2, -h, w, h, 28, null, INK, 5);
    rr(ctx, -w / 2 - 10, -h - 34, w + 20, 40, 10, '#8E97A3', INK, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-w / 2 + 14, -h + 30, 12, h * 0.55);
    if (pct) { rr(ctx, -w * 0.36, -h * 0.62, w * 0.72, 66, 14, '#FFFFFF', INK, 4); text(ctx, pct, 0, -h * 0.62 + 48, { size: 44, weight: 900, color }); }
    if (amt) text(ctx, amt, 0, 52, { size: 40, weight: 900, color: INK });
    ctx.restore();
  }
  function paycheck(ctx, x, y, s = 1, rot = 0, amtK = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,30,60,0.15)'; ctx.fillRect(-250, -120, 510, 250);
    rr(ctx, -260, -130, 520, 250, 18, '#FFFDF6', INK, 5);
    rr(ctx, -260, -130, 520, 54, [18, 18, 0, 0], '#B8A6F2', INK, 5);
    text(ctx, 'PAYCHECK', -120, -92, { size: 30, weight: 900, color: '#FFFFFF' });
    ctx.strokeStyle = 'rgba(43,43,51,0.25)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const [a, b2, yy] of [[-220, 20, -20], [-220, -60, 30], [-220, 60, 80]]) { ctx.beginPath(); ctx.moveTo(a, yy); ctx.lineTo(b2, yy); ctx.stroke(); }
    if (amtK > 0) { const k = popK(amtK, 0, 1); ctx.save(); ctx.translate(140, 40); ctx.scale(k, k); text(ctx, fmt(M.PAY), 0, 18, { size: 62, weight: 900, color: '#5B45C9' }); ctx.restore(); }
    ctx.restore();
  }
  function stamp(ctx, t, t0, str, x, y, color, rot = -0.12, size = 40) {
    if (t < t0) return; const k = stampK(t, t0, 0.18), w = G.measure(ctx, str, size, F, 900) + 40;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); rr(ctx, -w / 2, -size * 0.85, w, size * 1.4, 12, 'rgba(255,255,255,0.85)', color, 6); text(ctx, str, 0, size * 0.35, { size, weight: 900, color }); ctx.restore();
  }
  // a round icon badge with a tiny glyph
  function icon(ctx, kind, x, y, k = 1, c = INK) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const P = (pts) => { ctx.beginPath(); pts.forEach(([a, b2], i) => (i ? ctx.lineTo(a, b2) : ctx.moveTo(a, b2))); };
    if (kind === 'home') { P([[-22, 0], [0, -22], [22, 0]]); ctx.stroke(); ctx.fillRect(-16, 0, 32, 22); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-5, 8, 10, 14); }
    if (kind === 'cart') { P([[-26, -16], [-16, -16], [-8, 12], [20, 12], [26, -8], [-12, -8]]); ctx.stroke(); ctx.beginPath(); ctx.arc(-4, 22, 5, 0, 7); ctx.arc(16, 22, 5, 0, 7); ctx.fill(); }
    if (kind === 'bolt') { P([[6, -26], [-14, 4], [0, 4], [-6, 26], [14, -4], [0, -4]]); ctx.closePath(); ctx.fill(); }
    if (kind === 'bus') { rr(ctx, -22, -22, 44, 38, 8, c); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-16, -16, 32, 14); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-12, 20, 6, 0, 7); ctx.arc(12, 20, 6, 0, 7); ctx.fill(); }
    if (kind === 'game') { rr(ctx, -28, -14, 56, 30, 14, c); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-20, -2, 14, 5); ctx.fillRect(-15.5, -7, 5, 14); ctx.beginPath(); ctx.arc(12, -2, 4, 0, 7); ctx.arc(20, 5, 4, 0, 7); ctx.fill(); }
    if (kind === 'burger') { ctx.beginPath(); ctx.arc(0, -4, 24, Math.PI, 0); ctx.fill(); ctx.fillRect(-24, 2, 48, 6); ctx.fillStyle = '#7BC86C'; ctx.fillRect(-26, -2, 52, 5); ctx.fillStyle = c; rr(ctx, -24, 10, 48, 12, 6, c); }
    if (kind === 'shirt') { P([[-10, -22], [-28, -12], [-20, 2], [-14, -2], [-14, 24], [14, 24], [14, -2], [20, 2], [28, -12], [10, -22], [0, -14]]); ctx.closePath(); ctx.fill(); }
    if (kind === 'cal') { rr(ctx, -24, -20, 48, 44, 8, '#FFFFFF', c, 5); ctx.fillRect(-24, -20, 48, 12); text(ctx, '1', 0, 18, { size: 26, weight: 900, color: c }); }
    ctx.restore();
  }
  // three bills fly along a guide arc into a jar; the last one lands on t1
  function billsInto(ctx, t, t1, P0, P1, color) {
    const C = [(P0[0] + P1[0]) / 2, Math.min(P0[1], P1[1]) - 160];
    guide(ctx, t, { t1, P0, C, P1 }, color);
    for (let i = 0; i < 3; i++) {
      const ti = t1 - (2 - i) * 0.14, u = moveU(t, ti);
      if (u <= 0 || u >= 1) continue;
      const P = bez(P0, C, P1, u); bill(ctx, P[0], P[1], (u - 0.5) * 1.2 + i * 0.2, lerp(0.8, 0.45, u));
    }
  }
  const fillAt = (t, t1, target) => target * ease.outCubic(clamp((t - (t1 - 0.35)) / 0.7));

  // ---------- hook: coins drop into three jars that fill to 50 / 30 / 20 ----------
  function sceneHook(ctx, t) {
    G.bg(ctx, CREAM); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(184,166,242,0.4)', 'rgba(158,216,179,0.4)');
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 150, 250, 300, 56, 28, '#FFFFFF', 'rgba(43,43,51,0.15)', 2);
    text(ctx, 'MONEY · BASICS', CX, 289, { size: 28, weight: 800, color: INK }); ctx.restore();
    const [t1, t2, t3] = ev.titleWords;
    const s1 = 110;
    const wA = G.measure(ctx, 'How to ', s1, F, 900), wF = G.measure(ctx, 'How to save', s1, F, 900), x0 = CX - wF / 2, wH = G.measure(ctx, 'How to', s1, F, 900);
    if (t >= t1) { const k = stampK(t, t1); ctx.save(); ctx.translate(x0 + wH / 2, 440); ctx.scale(k, k); text(ctx, 'How to', 0, 0, { size: s1 }); ctx.restore(); }
    if (t >= t2) { const k = stampK(t, t2), wS = wF - wA; ctx.save(); ctx.translate(x0 + wA + wS / 2, 440); ctx.scale(k, k); text(ctx, 'save', 0, 0, { size: s1 }); ctx.restore(); }
    if (t >= t3) { const k = stampK(t, t3); ctx.save(); ctx.translate(CX, 610); ctx.scale(k, k); text(ctx, '50/30/20', 0, 0, { size: 170, color: '#5B45C9' }); ctx.restore(); }
    if (t >= ev.pill) {
      const k = popK(t, ev.pill, 0.3);
      ctx.save(); ctx.translate(CX + 230, 700); ctx.rotate(-0.06); ctx.scale(k, k); rr(ctx, -150, -38, 300, 76, 38, INK);
      text(ctx, 'in 6 steps', 0, 14, { size: 38, weight: 800, color: '#FFFFFF' }); ctx.restore();
    }
    rr(ctx, CX - 360, 770, 720, 400, 30, '#FFFFFF', 'rgba(43,43,51,0.15)', 3);
    const [s0] = ev.shake, base = 1110;
    JARS.forEach((j, i) => {
      const x = CX - 230 + i * 230, fill = j.fill * ease.outCubic(clamp((t - s0 - i * 0.2) / 0.9));
      jar(ctx, x, base, 160, 240, fill, j.c, j.pct);
      for (let c = 0; c < 2; c++) { const tc = s0 - 0.4 + i * 0.2 + c * 0.3, u = clamp((t - tc) / 0.4); if (u > 0 && u < 1) coin(ctx, x + (c ? 18 : -14), lerp(760, base - 120, ease.inQuad(u)), 18); }
    });
    if (t >= T(1)) claude(ctx, t, CX + 320, 1200, 0.5, 'happy');
    if (t >= T(1)) caption(ctx, ['Know where every', ['dollar goes', '#FFFFFF', INK]], t, T(1), 1270);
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
  // draw the three jars with the fills reached so far (active = the one being filled now)
  function jarsRow(ctx, t, fills, active = -1, amts = []) {
    JARS.forEach((j, i) => jar(ctx, JX[i], JBASE(), JW, JH, fills[i], j.c, j.pct, amts[i] || '', active < 0 || i === active ? 1 : 0.45));
  }
  const PILE = () => [CARD_C.x, CARD.y + 150];
  function pile(ctx, n) { for (let i = 0; i < n; i++) bill(ctx, PILE()[0] - 10 + i * 6, PILE()[1] - i * 10, -0.05 + i * 0.04, 0.8); }

  // 01 — the paycheck glides in (m1), the amount + AFTER TAX stamp land (m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const mv = { t1: st.m1, P0: [CARD.x + CARD.w + 300, CARD.y + 120], C: [CARD.x + CARD.w - 40, CARD.y + 80], P1: [CARD_C.x, CARD_C.y - 20] };
      guide(ctx, t, mv, st.accent);
      const u = moveU(t, st.m1);
      if (u > 0) { const P = bez(mv.P0, mv.C, mv.P1, u); paycheck(ctx, P[0], P[1], 1, (1 - u) * 0.25, clamp((t - st.m2 + 0.4) / 0.4)); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'take-home pay', CARD_C.x, CARD.y + 120, inkOf(st));
      stamp(ctx, t, st.m2, 'AFTER TAX', CARD_C.x - 120, CARD_C.y + 170, '#5B45C9', -0.1);
      sparkle(ctx, CARD_C.x, CARD_C.y - 20, t, st.m1); sparkle(ctx, CARD_C.x + 140, CARD_C.y + 20, t, st.m2);
    });
  }
  // 02 — three empty jars drop in (m1), the 50 / 30 / 20 labels stamp on (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      pile(ctx, 4);
      if (t >= st.t) popLabel(ctx, t, st.t + 0.2, fmt(M.PAY), PILE()[0] + 190, PILE()[1] - 10, '#5B45C9');
      dotted(ctx, [[CARD_C.x, CARD.y + 230], [CARD_C.x, JBASE() - JH - 60]], st.accent, preA(t, st.m1) * 0.9);
      JARS.forEach((j, i) => {
        const ti = st.m1 - (2 - i) * 0.15, u = ease.outBack(clamp((t - (ti - 0.45)) / 0.45));
        if (u <= 0) return;
        const lab = t >= st.m2 + i * 0.15;
        jar(ctx, JX[i], lerp(CARD.y - 40, JBASE(), clamp(u)) + (u > 1 ? (u - 1) * 40 : 0), JW, JH, 0, j.c, lab ? j.pct : '', '', 1, lab ? stampK(t, st.m2 + i * 0.15, 0.18) * 0 + 1 : 1);
        if (lab) sparkle(ctx, JX[i], JBASE() - JH * 0.62 + 20, t, st.m2 + i * 0.15);
      });
    });
  }
  // 03/04/05 — bills fly from the pile into one jar (m1); what it pays for pops up (m2)
  function fillScene(ctx, t, st, idx, prevFills, amt, icons, iconColor, lab) {
    stepFrame(ctx, t, st, () => {
      { const pa = 1 - clamp((t - st.m1 - 0.1) / 0.3); if (pa > 0) { ctx.save(); ctx.globalAlpha = pa; pile(ctx, 4 - idx + 2); ctx.restore(); } }
      const fills = prevFills.slice(); fills[idx] = fillAt(t, st.m1, JARS[idx].fill);
      const amts = []; amts[idx] = t >= st.m1 ? fmt(amt) : '';
      jarsRow(ctx, t, fills, idx, amts);
      billsInto(ctx, t, st.m1, PILE(), [JX[idx], JBASE() - JH - 30], JARS[idx].c);
      // what this jar pays for: a row of icons across the top of the card
      icons.forEach((k, i) => {
        const n = icons.length, x = n === 1 ? JX[idx] : lerp(CARD.x + 170, CARD.x + CARD.w - 170, i / (n - 1)), y = CARD.y + 150;
        const k2 = popK(t, st.m2 - 1.9 + i * 0.45, 0.3) * (1 - clamp((t - st.m2 - 1.5) / 0.3));
        icon(ctx, k, x, y, k2, iconColor);
      });
      if (lab && t >= st.m2 + 1.6) popLabel(ctx, t, st.m2 + 1.6, lab, CARD_C.x, CARD.y + 120, inkOf(st));
      sparkle(ctx, JX[idx], JBASE() - JH - 20, t, st.m1);
    });
  }
  const F3 = [0, 0, 0], F4 = [JARS[0].fill, 0, 0], F5 = [JARS[0].fill, JARS[1].fill, 0];
  function scene3(ctx, t, st) { fillScene(ctx, t, st, 0, F3, M.NEEDS, ['home', 'cart', 'bolt', 'bus'], NEEDS_C, 'rent · food · bills'); }
  function scene4(ctx, t, st) { fillScene(ctx, t, st, 1, F4, M.WANTS, ['game', 'burger', 'shirt'], WANTS_C, 'fun is in the plan'); }
  function scene5(ctx, t, st) {
    fillScene(ctx, t, st, 2, F5, M.SAVE, ['cal'], SAVE_C, null);
    stamp(ctx, t, st.m2, 'PAYDAY → SAVE FIRST', CARD_C.x, CARD.y + 130, SAVE_C, -0.05, 34);
  }
  // 06 — the savings jar grows month by month (m1 → m2), $4,800 after a year
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      const g = clamp((t - st.m1) / (st.m2 - st.m1)), month = t < st.m1 ? 1 : 1 + Math.floor(11 * g);
      const fill = lerp(0.12, 0.95, t < st.m1 ? 0 : ease.inOutCubic(g));
      dotted(ctx, [[CARD_C.x + 250, JBASE() - 40], [CARD_C.x + 250, JBASE() - 380]], st.accent, preA(t, st.m1) * 0.9);
      jar(ctx, CARD_C.x - 40, JBASE(), 260, 380, fill, SAVE_C, '20%', '');
      // a coin drops in every month
      if (t >= st.m1 - 0.3 && t < st.m2) { const ph = ((t - st.m1 + 0.3) * 11 / (st.m2 - st.m1 + 0.3)) % 1; coin(ctx, CARD_C.x - 40, lerp(CARD.y + 90, JBASE() - 380 * fill, ease.inQuad(ph)), 22); }
      // the month counter
      const mk = popK(t, st.m1 - 0.5, 0.3);
      if (mk > 0) { ctx.save(); ctx.translate(CARD_C.x + 250, CARD.y + 200); ctx.scale(mk, mk); rr(ctx, -110, -70, 220, 140, 20, '#FFFFFF', INK, 5); rr(ctx, -110, -70, 220, 40, [20, 20, 0, 0], st.accent, INK, 5); text(ctx, 'MONTH', 0, -40, { size: 24, weight: 900, color: '#FFFFFF' }); text(ctx, String(month), 0, 50, { size: 70, weight: 900, color: INK }); ctx.restore(); }
      if (t >= st.m2) { stamp(ctx, t, st.m2, fmt(M.YEAR), CARD_C.x + 230, CARD.y + 420, '#B23A5B', 0.06, 56); popLabel(ctx, t, st.m2 + 0.3, '$400 × 12', CARD_C.x + 230, CARD.y + 520, inkOf(st)); }
      sparkle(ctx, CARD_C.x - 40, JBASE() - 380 * fill, t, st.m1); sparkle(ctx, CARD_C.x + 230, CARD.y + 420, t, st.m2);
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
    const hy = 930;
    rr(ctx, CX - 380, hy - 430, 760, 510, 34, '#FFFFFF', 'rgba(43,43,51,0.18)', 3);
    JARS.forEach((j, i) => {
      const x = CX - 240 + i * 240, tf = clamp((t - (ev.land - 0.45 + i * 0.12)) / 0.45);
      const k = t < ev.land - 0.45 ? 0 : ease.outBack(tf);
      jar(ctx, x, hy, 180, 270, j.fill * ease.outCubic(clamp((t - ev.land) / 0.8)), j.c, j.pct, '', 1, k);
      if (t >= ev.land + 0.5) text(ctx, j.name, x, hy + 50, { size: 30, weight: 900, color: j.c, alpha: clamp((t - ev.land - 0.5) / 0.3) });
    });
    if (t >= ev.land) {
      [['bills paid', BEAT], ['money saved', BEAT * 2]].forEach(([w, d], i) => {
        const b = popK(t, ev.land + d, 0.3);
        ctx.save(); ctx.translate(CX - 180 + i * 360, hy - 375); ctx.rotate(i ? -0.04 : 0.05); ctx.scale(b, b);
        rr(ctx, -150, -40, 300, 80, 20, '#FFFFFF', 'rgba(43,43,51,0.12)', 2); check(ctx, -105, 0, 22); text(ctx, w, 20, 11, { size: 30, weight: 800 }); ctx.restore();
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
