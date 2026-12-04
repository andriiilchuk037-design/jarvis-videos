// THE FILM — "How to Sew On a Button". Every visual is a pure function of t.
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

  // =============== the sewing kit ===============
  const THREAD = '#E0475B', BTN = '#F4E9D2', BTN_D = '#D8C7A3', FAB = '#CFE0F7', FAB_D = '#B4CAEA', PICK = '#E8C48A';
  function fabric(ctx, back = false) {
    const x = CARD.x, y = CARD.y + 72, w = CARD.w, h = CARD.h;
    ctx.fillStyle = back ? FAB_D : FAB; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 2;
    for (let i = x; i < x + w; i += 16) { ctx.beginPath(); ctx.moveTo(i, y); ctx.lineTo(i, y + h); ctx.stroke(); }
    for (let j = y; j < y + h; j += 16) { ctx.beginPath(); ctx.moveTo(x, j); ctx.lineTo(x + w, j); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(43,43,51,0.18)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  const HOLES = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  const holeAt = (x, y, r, i) => [x + HOLES[i][0] * r * 0.27, y + HOLES[i][1] * r * 0.27];
  function button(ctx, x, y, r, rot = 0, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(40,30,60,0.16)'; ctx.beginPath(); ctx.arc(5, 9, r, 0, 7); ctx.fill();
    ctx.fillStyle = BTN; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, r * 0.055); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = BTN_D; ctx.lineWidth = Math.max(2, r * 0.05); ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, 7); ctx.stroke();
    ctx.fillStyle = INK; for (let i = 0; i < 4; i++) { const [hx, hy] = holeAt(0, 0, r, i); ctx.beginPath(); ctx.arc(hx, hy, r * 0.085, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function threadLine(ctx, pts, a = 1, lw = 7) {
    if (a <= 0.01 || pts.length < 2) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = THREAD; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]); ctx.stroke(); ctx.restore();
  }
  function stitch(ctx, A, B, n = 1, u = 1) {
    if (u <= 0.001) return;
    const E = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 10 + n * 1.6; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(E[0], E[1]); ctx.stroke();
    ctx.strokeStyle = THREAD; ctx.lineWidth = 5 + n * 1.6; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(E[0], E[1]); ctx.stroke();
    ctx.restore();
  }
  // a needle: tip at (x, y), pointing along ang; vis = how much of it is visible from the tip (fabric hides the rest)
  const NL = 230;
  const eyeOf = (x, y, ang) => [x - Math.cos(ang) * (NL - 12), y - Math.sin(ang) * (NL - 12)];
  function needle(ctx, x, y, ang, vis = NL) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.rect(-vis - 12, -20, vis + 30, 40); ctx.clip();
    ctx.fillStyle = METAL; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-50, -6); ctx.lineTo(-NL, -7); ctx.arc(-NL, 0, 7, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(-50, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(-NL + 12, 0, 10, 2.8, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function spool(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(ctx, -42, -60, 84, 120, 6, THREAD, INK, 5);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; for (let i = -50; i < 56; i += 12) { ctx.beginPath(); ctx.moveTo(-38, i); ctx.lineTo(38, i + 6); ctx.stroke(); }
    rr(ctx, -58, -84, 116, 26, 9, '#C99A6B', INK, 5); rr(ctx, -58, 58, 116, 26, 9, '#C99A6B', INK, 5);
    ctx.restore();
  }
  // scissors: pivot (x, y), blades point along rot + PI (left at rot 0); open 0..1
  function scissors(ctx, x, y, s, open, rot = 0, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
    for (const d of [-1, 1]) {
      ctx.save(); ctx.rotate(-d * open * 0.38);
      ctx.strokeStyle = '#E86A43'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(58, d * 30, 30, 19, d * 0.35, 0, 7); ctx.stroke();
      ctx.fillStyle = METAL; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-150, d * 3); ctx.quadraticCurveTo(-70, d * 24, 18, d * 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill(); ctx.restore();
  }
  function toothpick(ctx, x, y, len, ang, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = PICK; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-len / 2, 0); ctx.lineTo(-len / 2 + 30, -8); ctx.lineTo(len / 2 - 30, -8); ctx.lineTo(len / 2, 0); ctx.lineTo(len / 2 - 30, 8); ctx.lineTo(-len / 2 + 30, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function knot(ctx, x, y, k, r = 13) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = THREAD; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  // a dotted measuring bracket
  function ruler(ctx, x0, x1, y, a) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y - 14); ctx.lineTo(x0, y + 14); ctx.moveTo(x1, y - 14); ctx.lineTo(x1, y + 14); ctx.stroke();
    ctx.setLineDash([2, 14]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore();
  }
  // the top-view base used by steps 3-4: fabric, button, needle parked top-right
  const BX = () => CARD_C.x, BY = () => CARD.y + 330, BR = 125;

  // ---------- hook: a shirt loses its button ----------
  function sceneHook(ctx, t) {
    G.bg(ctx, CREAM); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(240,124,79,0.32)', 'rgba(184,166,242,0.4)');
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 165, 250, 330, 56, 28, '#FFFFFF', 'rgba(43,43,51,0.15)', 2);
    text(ctx, 'STYLE · BASICS', CX, 289, { size: 28, weight: 800, color: INK }); ctx.restore();
    const [t1, t2, t3] = ev.titleWords;
    const l1 = 'How to sew on a', s1 = fit(ctx, l1, SAFE.w - 40, 104);
    if (t >= t1) {
      const wA = G.measure(ctx, 'How to ', s1, F, 900), wFull = G.measure(ctx, l1, s1, F, 900), x0 = CX - wFull / 2;
      let k = stampK(t, t1); ctx.save(); ctx.translate(x0 + G.measure(ctx, 'How to', s1, F, 900) / 2, 440); ctx.scale(k, k); G.text(ctx, 'How to', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore();
      if (t >= t2) { const wv = wFull - wA; k = stampK(t, t2); ctx.save(); ctx.translate(x0 + wA + wv / 2 + 6, 440); ctx.scale(k, k); G.text(ctx, 'sew on a', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore(); }
    }
    if (t >= t3) { const k = stampK(t, t3); ctx.save(); ctx.translate(CX, 590); ctx.scale(k, k); text(ctx, 'button', 0, 0, { size: 160, color: '#E86A43' }); ctx.restore(); }
    if (t >= ev.pill) {
      const k = popK(t, ev.pill, 0.3);
      ctx.save(); ctx.translate(CX + 220, 680); ctx.rotate(-0.06); ctx.scale(k, k); rr(ctx, -150, -38, 300, 76, 38, INK);
      text(ctx, 'in 6 steps', 0, 14, { size: 38, weight: 800, color: '#FFFFFF' }); ctx.restore();
    }
    const sx = CX - 70, sy = 770, ss = 0.9;
    shirt(ctx, sx, sy, ss);
    const M = sp(sx, sy, ss, 14, 230);
    const [s0, s1t] = ev.shake;
    // cover the shirt's own 3rd button: it is the one that falls off
    ctx.fillStyle = SHIRT; ctx.beginPath(); ctx.arc(M[0], M[1], 14, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6 / ss; ctx.beginPath(); ctx.moveTo(sx, M[1] - 16); ctx.lineTo(sx, M[1] + 16); ctx.stroke();
    if (t >= s0) threadLine(ctx, [[M[0] - 4, M[1]], [M[0] + 10, M[1] + 14], [M[0] + 4, M[1] + 30]], 1, 5);
    const L = [CX + 140, 1130];
    const f = clamp((t - s0) / (s1t - s0));
    const P = t < s0 ? M : [lerp(M[0], L[0], f), lerp(M[1], L[1], f) - Math.sin(Math.PI * f) * 120 * (1 - f)];
    const r = lerp(9 * ss, 40, ease.outCubic(clamp((t - s0 + 0.15) / 0.3)));
    const bounce = t >= s1t ? Math.abs(Math.sin((t - s1t) * 12)) * 30 * Math.exp(-(t - s1t) * 5) : 0;
    button(ctx, P[0], P[1] - bounce, r, (t - s0) * 6 * (t > s0 ? 1 : 0) * (1 - clamp((t - s1t) / 0.6)));
    if (t >= s0) popLabel(ctx, t, s0 + 0.05, 'pop!', M[0] + 120, M[1] - 40, '#E86A43');
    if (t >= T(1)) claude(ctx, t, CX + 300, 1150, 0.55, 'worried');
    if (t >= T(1)) caption(ctx, ['Button off?', ['Sew it back', '#FFFFFF', INK]], t, T(1), 1250);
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

  // 01 — thread unrolls to 60 cm and is snipped (m1), its end glides into the needle's eye, knot pops (m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const SP = [ox - 290, y0 + 120], ty = y0 + 130;
      spool(ctx, SP[0], SP[1], 0.9);
      const u1 = moveU(t, st.m1);
      const xs = SP[0] + 45, cutX = ox - 190, xe = lerp(xs + 20, ox + 300, u1);
      dotted(ctx, [[ox - 160, y0 + 50], [ox + 300, y0 + 50]], INK, preA(t, st.m1) * 0.9);
      const cut = t >= st.m1;
      const N = [ox + 250, y0 + 360], na = 0, E = eyeOf(N[0], N[1], na);
      needle(ctx, N[0], N[1], na);
      if (!cut) threadLine(ctx, [[xs, ty], [(xs + xe) / 2, ty + 18], [xe, ty]]);
      else {
        threadLine(ctx, [[xs, ty], [cutX - 14, ty]]);
        const mv = { t1: st.m2, P0: [ox + 300, ty], C: [ox + 170, ty + 90], P1: [E[0] - 40, E[1] + 4] };
        const u2 = moveU(t, st.m2), P = bez(mv.P0, mv.C, mv.P1, u2);
        guide(ctx, t, mv, INK);
        const mid = [lerp(cutX, P[0], 0.5), lerp(ty, P[1], 0.5) + 40];
        threadLine(ctx, [[cutX, ty], mid, P]);
        if (t >= st.m2) threadLine(ctx, [[E[0] - 40, E[1] + 4], [E[0] + 6, E[1]], [E[0] + 40, E[1] + 30], [E[0] + 30, E[1] + 70]]);
        knot(ctx, cutX, ty, popK(t, st.m2 + 0.15, 0.25));
        if (t >= st.m2 + 0.15) tag(ctx, [cutX, ty], 'knot', INK, -10, 120);
      }
      const sa = clamp((t - (st.m1 - 0.9)) / 0.2) * (1 - clamp((t - st.m1 - 0.5) / 0.3));
      scissors(ctx, cutX - 6, ty - 70, 0.8, t < st.m1 ? 0.9 : 0, Math.PI / 2, sa);
      ruler(ctx, cutX, ox + 300, y0 + 50, clamp((t - st.m1) / 0.2));
      popLabel(ctx, t, st.m1, '24 in / 60 cm', ox + 55, y0 + 60, INK);
      sparkle(ctx, cutX, ty - 30, t, st.m1); sparkle(ctx, E[0], E[1] - 40, t, st.m2);
    });
  }

  // 02 — the needle pokes up from the back at the old marks (m1), the button slides down the thread onto them (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      fabric(ctx);
      const bx = ox - 40, by = y0 + 260;
      const H0 = holeAt(bx, by, BR, 0);
      ctx.fillStyle = 'rgba(224,71,91,0.45)';
      for (let i = 0; i < 4; i++) { const [hx, hy] = holeAt(bx, by, BR, i); ctx.beginPath(); ctx.arc(hx, hy, 7, 0, 7); ctx.fill(); }
      if (t < st.m1 + 0.6) tag(ctx, holeAt(bx, by, BR, 2), 'old marks', inkOf(st), -110, 110, 1 - clamp((t - st.m1 - 0.3) / 0.3));
      const ang = -0.75, dir = [Math.cos(ang), Math.sin(ang)];
      const u1 = moveU(t, st.m1), d = 330 * u1;
      const tip = [H0[0] + dir[0] * d, H0[1] + dir[1] * d];
      dotted(ctx, [[H0[0] + 30, H0[1] - 10], [H0[0] + dir[0] * 300 + 30, H0[1] + dir[1] * 300 - 10]], st.accent, preA(t, st.m1) * 0.9);
      const E = eyeOf(tip[0], tip[1], ang);
      if (d > NL) threadLine(ctx, [H0, E]);
      // the button slides down the thread (m2)
      const u2 = moveU(t, st.m2);
      const Btop = [lerp(E[0], bx, 0), 0];
      const P = [lerp(E[0] - 20, bx, u2), lerp(E[1] + 20, by, u2)];
      const ba = clamp((t - (st.m2 - TR - 0.3)) / 0.2);
      dotted(ctx, [[E[0] - 60, E[1] + 50], [bx + 30, by - 90]], st.accent, preA(t, st.m2) * 0.9);
      if (ba > 0) button(ctx, P[0], P[1], lerp(BR * 0.75, BR, u2), 0, ba);
      if (d > 2) needle(ctx, tip[0], tip[1], ang, Math.min(NL, d));
      if (t >= st.m2) threadLine(ctx, [H0, [H0[0] + 4, H0[1] - 4], E]);
      popLabel(ctx, t, st.m1, 'up from the back', ox + 180, y0 + 470, inkOf(st));
      sparkle(ctx, H0[0] + 20, H0[1] - 20, t, st.m1); sparkle(ctx, bx + 90, by - 80, t, st.m2);
    });
  }

  function baseTop(ctx, t, st, ox, y0, { pick = 1, pickX = 0 } = {}) {
    fabric(ctx);
    const bx = BX(), by = BY();
    button(ctx, bx, by, BR);
    return { bx, by, H: [0, 1, 2, 3].map((i) => holeAt(bx, by, BR, i)) };
  }

  // 03 — a toothpick slides across the button (m1), the first stitch goes over it (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const { bx, by, H } = baseTop(ctx, t, st, ox, y0);
      const u1 = moveU(t, st.m1);
      const px = lerp(CARD.x - 200, bx, u1);
      dotted(ctx, [[CARD.x + 30, by + 100], [bx - 180, by + 100]], st.accent, preA(t, st.m1) * 0.9);
      const u2 = moveU(t, st.m2);
      toothpick(ctx, px, by, 340, 0);
      stitch(ctx, H[0], H[2], 1, u2);
      const E = [lerp(H[0][0], H[2][0], u2), lerp(H[0][1], H[2][1], u2)];
      const na = -0.9 + 1.6 * u2;
      if (u2 < 0.98) { if (t < st.m2 - TR - 0.9) needle(ctx, H[0][0] + 150, H[0][1] - 170, Math.PI, NL); else needle(ctx, E[0], E[1], 2.24, NL); }
      dotted(ctx, [[H[0][0] - 50, H[0][1]], [H[2][0] - 50, H[2][1]]], st.accent, preA(t, st.m2) * 0.9);
      if (u2 < 0.02 && t < st.m2 - TR - 0.9) threadLine(ctx, [H[0], [H[0][0] + 120, H[0][1] - 60], eyeOf(H[0][0] + 150, H[0][1] - 170, Math.PI)]);
      popLabel(ctx, t, st.m1, 'toothpick', bx + 240, by + 100, inkOf(st));
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'over it', bx - 230, by - 140, inkOf(st));
      sparkle(ctx, bx + 170, by - 20, t, st.m1); sparkle(ctx, H[2][0] - 30, H[2][1] + 30, t, st.m2);
    });
  }

  // 04 — the second pair of holes gets its stitch (m1), both stitches build up 5–6 passes (m2)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const { bx, by, H } = baseTop(ctx, t, st, ox, y0);
      toothpick(ctx, bx, by, 340, 0);
      const u1 = moveU(t, st.m1), u2 = moveU(t, st.m2);
      const n = 1 + Math.round(5 * u2);
      stitch(ctx, H[0], H[2], n, 1);
      stitch(ctx, H[1], H[3], n, u1);
      dotted(ctx, [[H[1][0] + 50, H[1][1]], [H[3][0] + 50, H[3][1]]], st.accent, preA(t, st.m1) * 0.9);
      // the needle loops between the holes during move 2
      const loop = clamp((t - (st.m2 - TR)) / TR);
      const ph = loop * Math.PI * 4;
      const NP = t < st.m1 ? [lerp(H[1][0], H[3][0], u1) + 8, lerp(H[1][1], H[3][1], u1)] : [H[3][0] + 8, lerp(H[3][1], H[1][1], (1 - Math.cos(ph)) / 2)];
      needle(ctx, NP[0] + 150, NP[1] - 150, 2.36, NL);
      turnArrow(ctx, bx, by, BR + 40, 1, preA(t, st.m2) * 0.9, st.accent);
      if (t >= st.m1) popLabel(ctx, t, st.m1, '×2', bx + 250, by + 120, inkOf(st));
      if (t >= st.m2) { popLabel(ctx, t, st.m2, '×6', bx - 250, by + 120, GREEN); check(ctx, bx - 165, by + 110, 24, GREEN, popK(t, st.m2 + 0.05, 0.25)); }
      sparkle(ctx, H[3][0] + 40, H[3][1] + 30, t, st.m1); sparkle(ctx, bx, by - BR - 20, t, st.m2);
    });
  }

  // 05 — side view: the toothpick slides out leaving a gap (m1), thread wraps the stem 3× (m2)
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const yF = y0 + 300, bx = ox - 60, bw = 340, gap = 64, bh = 50;
      rr(ctx, CARD.x - 20, yF, CARD.w + 40, 70, 0, FAB, INK, 5);
      ctx.fillStyle = FAB_D; ctx.fillRect(CARD.x - 20, yF + 40, CARD.w + 40, 30);
      label(ctx, 'fabric', CARD.x + 120, yF + 150, INK);
      const bTop = yF - gap - bh;
      // the stitch threads through the gap
      for (const dx of [-55, 55]) { ctx.strokeStyle = THREAD; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(bx + dx, bTop + 10); ctx.lineTo(bx + dx, yF + 8); ctx.stroke(); }
      rr(ctx, bx - bw / 2, bTop, bw, bh, 22, BTN, INK, 5);
      ctx.strokeStyle = THREAD; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx - 55, bTop - 4); ctx.lineTo(bx + 55, bTop - 4); ctx.stroke();
      // the toothpick (end-on: a round dot on top) slides out on m1
      const u1 = moveU(t, st.m1);
      const pX = lerp(bx, CARD.x + CARD.w + 80, u1);
      dotted(ctx, [[bx + 70, bTop - 70], [bx + 280, bTop - 70]], st.accent, preA(t, st.m1) * 0.9);
      ctx.fillStyle = PICK; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pX, bTop - 22, 14, 0, 7); ctx.fill(); ctx.stroke();
      if (t >= st.m1) {
        ctx.strokeStyle = inkOf(st); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx + bw / 2 + 30, bTop + bh); ctx.lineTo(bx + bw / 2 + 30, yF); ctx.stroke();
        popLabel(ctx, t, st.m1, 'gap', bx + bw / 2 + 110, yF - gap / 2 + 10, inkOf(st));
      }
      // wraps: 3 coils appear one by one during line B, the last lands on m2
      const coil = (k) => clamp((t - (st.m2 - TR + (k - 2) * 0.5)) / 0.25);
      for (let k = 0; k < 3; k++) {
        const a = coil(k); if (a <= 0) continue;
        const y = yF - 10 - k * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx - 75, y + 6); ctx.lineTo(lerp(bx - 75, bx + 75, a), y - 6); ctx.stroke();
        ctx.strokeStyle = THREAD; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(bx - 75, y + 6); ctx.lineTo(lerp(bx - 75, bx + 75, a), y - 6); ctx.stroke();
      }
      turnArrow(ctx, bx, yF - gap / 2, 120, 1, preA(t, st.m2) * 0.9, st.accent);
      const nT = t < st.m2 ? [bx + 330, yF - 150] : [bx + 360, yF - 180];
      needle(ctx, nT[0], nT[1], -0.8, NL);
      threadLine(ctx, [[bx + 75, yF - 40], [bx + 140, yF - 60], eyeOf(nT[0], nT[1], -0.8)]);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'strong stem', bx - 40, bTop - 120, inkOf(st));
      sparkle(ctx, bx + 170, bTop - 40, t, st.m1); sparkle(ctx, bx - 110, yF - 30, t, st.m2);
    });
  }

  // 06 — back side: the needle comes through (m1), three tiny knots, then snip (m2)
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      fabric(ctx, true);
      label(ctx, 'back side', CARD.x + 150, CARD.y + 130, INK);
      const C = [ox - 60, y0 + 270];
      for (const dx of [-34, 34]) stitch(ctx, [C[0] + dx, C[1] - 34], [C[0] + dx, C[1] + 34], 4, 1);
      const ang = -0.6, dir = [Math.cos(ang), Math.sin(ang)];
      const u1 = moveU(t, st.m1), d = 300 * u1;
      const tip = [C[0] + dir[0] * d, C[1] + dir[1] * d];
      dotted(ctx, [[C[0] + 40, C[1] - 40], [C[0] + dir[0] * 280 + 40, C[1] + dir[1] * 280 - 40]], INK, preA(t, st.m1) * 0.9);
      const E = eyeOf(tip[0], tip[1], ang);
      const cutU = clamp((t - st.m2) / 0.6);
      const tail = [C, [lerp(C[0], E[0], 0.5), lerp(C[1], E[1], 0.5) + 30], E];
      if (t < st.m2) { if (d > NL) threadLine(ctx, tail); if (d > 2) needle(ctx, tip[0], tip[1], ang, Math.min(NL, d)); }
      else {
        threadLine(ctx, [C, [C[0] + 40, C[1] + 6]]);
        ctx.save(); ctx.globalAlpha = 1 - cutU; ctx.translate(0, 220 * cutU * cutU);
        threadLine(ctx, [[C[0] + 52, C[1] + 8], tail[1], E]); needle(ctx, tip[0], tip[1], ang, NL); ctx.restore();
      }
      [[0, 0], [16, -12], [-14, 12]].forEach(([dx, dy], k) => knot(ctx, C[0] + dx, C[1] + dy, popK(t, st.m1 + 0.5 + k * 0.45, 0.25), 15));
      if (t >= st.m1 + 1.4) popLabel(ctx, t, st.m1 + 1.4, '3 knots', C[0] - 10, C[1] + 130, INK);
      const sa = clamp((t - (st.m2 - 0.9)) / 0.2) * (1 - clamp((t - st.m2 - 0.6) / 0.3));
      scissors(ctx, C[0] + 120, C[1] - 60, 0.75, t < st.m2 ? 0.9 * (1 - clamp((t - (st.m2 - 0.12)) / 0.12)) : 0, Math.PI * 0.62, sa);
      if (t >= st.m2) { check(ctx, ox + 250, y0 + 380, 34, GREEN, popK(t, st.m2 + 0.1, 0.25)); popLabel(ctx, t, st.m2 + 0.1, 'cut', ox + 250, y0 + 460, INK); }
      sparkle(ctx, tip[0] - 20, tip[1] - 20, t, st.m1); sparkle(ctx, C[0] + 60, C[1] - 20, t, st.m2);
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
    const cx = CX - 90, hy = 570;
    const tf = clamp((t - (ev.shirtLand - 0.45)) / 0.45);
    if (tf > 0) {
      const land = t >= ev.shirtLand ? Math.exp(-(t - ev.shirtLand) * 6) * Math.sin((t - ev.shirtLand) * 18) : 0;
      const yy = lerp(-500, hy, ease.inQuad(tf));
      shirt(ctx, cx, yy, 0.8, { sy: 1 - land * 0.06 });
      const B3 = sp(cx, yy, 0.8, 14, 230);
      button(ctx, B3[0], B3[1], 16);
      if (t >= ev.shirtLand) { ctx.save(); ctx.globalAlpha = 1 - clamp((t - ev.shirtLand - 0.6) / 0.4); ctx.strokeStyle = '#E86A43'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(B3[0], B3[1], 30 + 30 * clamp((t - ev.shirtLand) / 0.5), 0, 7); ctx.stroke(); ctx.restore(); }
    }
    if (t >= ev.shirtLand) {
      [['strong', BEAT], ['neat', BEAT * 2]].forEach(([w, d], i) => {
        const b = popK(t, ev.shirtLand + d, 0.3);
        ctx.save(); ctx.translate(cx + 340, hy + 90 + i * 110); ctx.rotate(i ? -0.04 : 0.05); ctx.scale(b, b);
        rr(ctx, -115, -40, 230, 80, 20, '#FFFFFF', 'rgba(43,43,51,0.12)', 2); check(ctx, -75, 0, 22); text(ctx, w, 20, 11, { size: 32, weight: 800 }); ctx.restore();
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
