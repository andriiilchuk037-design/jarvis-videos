// THE FILM — "Как завязать шарф". Every visual is a pure function of t.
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

  function wrinkle(ctx, x, y, len, rot, alpha, lw = 6) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
    ctx.strokeStyle = WRINKLE; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-len / 2, 0);
    for (let i = 1; i <= 4; i++) ctx.lineTo(-len / 2 + (len * i) / 4, i % 2 ? -len * 0.16 : 0);
    ctx.stroke(); ctx.restore();
  }
  const wrAlpha = (t, tc) => 1 - clamp((t - tc) / 0.1);

  // ---------- the iron (top view, tip pointing left at rot 0) ----------
  function iron(ctx, x, y, s, rot = 0, lift = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 + lift * 0.12), s * (1 + lift * 0.12));
    ctx.fillStyle = `rgba(40,30,60,${0.18 - lift * 0.08})`;
    ctx.beginPath(); ctx.ellipse(10, 18 + lift * 25, 110, 50, 0, 0, 7); ctx.fill();
    const body = (k) => { ctx.beginPath(); ctx.moveTo(-125 * k, 0); ctx.quadraticCurveTo(-40 * k, -66 * k, 85 * k, -58 * k); ctx.quadraticCurveTo(100 * k, 0, 85 * k, 58 * k); ctx.quadraticCurveTo(-40 * k, 66 * k, -125 * k, 0); ctx.closePath(); };
    body(1); ctx.fillStyle = '#E86A43'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
    body(0.74); ctx.fillStyle = '#F59B6F'; ctx.fill();
    rr(ctx, -60, -15, 125, 30, 15, INK);
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(55, 0, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 0); ctx.bezierCurveTo(130, 10, 150, -20, 190, -10); ctx.stroke();
    ctx.restore();
  }

  function steamPuff(ctx, x, y, t, t0) {
    const a = (t - t0) / 0.9; if (a < 0 || a > 1) return;
    ctx.save(); ctx.globalAlpha = 0.9 * (1 - a); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(43,43,51,0.25)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const px = x + (i - 1) * 26 + Math.sin(a * 6 + i) * 10, py = y - a * 90 - i * 14, r = 16 + a * 22 - i * 3;
      ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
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

  function hanger(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 8 / s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -60); ctx.arc(22, -60, 22, Math.PI, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-175, 18); ctx.lineTo(0, -30); ctx.lineTo(175, 18); ctx.stroke();
    ctx.restore();
  }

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

  // =============== scarf drawing ===============
  const SC = '#D2544A', SC_S = '#F2C14E', SW = 62;
  const pathOf = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
  // a knitted band along pts: outline, body, cross stripes; fringe at the last point or a rounded fold
  function band(ctx, pts, { w = SW, alpha = 1, fringe = false, round = false, dashed = false } = {}) {
    if (pts.length < 2 || alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.lineJoin = 'round'; ctx.lineCap = round ? 'round' : 'butt';
    if (dashed) ctx.setLineDash([22, 14]);
    pathOf(ctx, pts); ctx.strokeStyle = INK; ctx.lineWidth = w + 10; ctx.stroke();
    ctx.setLineDash([]);
    pathOf(ctx, pts); ctx.strokeStyle = SC; ctx.lineWidth = w; ctx.stroke();
    if (!dashed) { ctx.lineCap = 'butt'; ctx.setLineDash([10, 30]); pathOf(ctx, pts); ctx.strokeStyle = SC_S; ctx.lineWidth = w - 6; ctx.stroke(); ctx.setLineDash([]); }
    if (fringe) {
      const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1];
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, dx = (x2 - x1) / L, dy = (y2 - y1) / L, px = -dy, py = dx;
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let k = -2; k <= 2; k++) { const o = (k * w) / 5.2; ctx.beginPath(); ctx.moveTo(x2 + px * o + dx * 4, y2 + py * o + dy * 4); ctx.lineTo(x2 + px * o + dx * 26, y2 + py * o + dy * 26); ctx.stroke(); }
    }
    ctx.restore();
  }
  // the loop at the folded end: back (upper) half or front (lower) half of a ring
  function ring(ctx, c, rx, ry, part) {
    const [a0, a1] = part === 'back' ? [Math.PI, Math.PI * 2] : part === 'front' ? [0, Math.PI] : [0, Math.PI * 2];
    ctx.save(); ctx.lineCap = 'butt';
    const arc = () => { ctx.beginPath(); ctx.ellipse(c[0], c[1], rx, ry, 0, a0, a1); };
    arc(); ctx.strokeStyle = INK; ctx.lineWidth = 40; ctx.stroke();
    arc(); ctx.strokeStyle = SC; ctx.lineWidth = 30; ctx.stroke();
    ctx.setLineDash([8, 22]); arc(); ctx.strokeStyle = SC_S; ctx.lineWidth = 24; ctx.stroke();
    ctx.restore();
  }
  const bez = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
  const bezPts = (a, c, b, u0 = 0, u1 = 1, n = 24) => Array.from({ length: n + 1 }, (_, i) => bez(a, c, b, lerp(u0, u1, i / n)));
  const mix2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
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
  // a move: the end glides from P0 to P1 along a curve through C and LANDS at t1
  const TR = S.TRAVEL;
  const moveU = (t, t1) => ease.inOutCubic(clamp((t - (t1 - TR)) / TR));
  const preA = (t, t1) => clamp((t - (t1 - TR - 0.9)) / 0.25) * (1 - clamp((t - (t1 - TR)) / 0.15));
  function guide(ctx, t, mv, color) {
    const { t1, P0, C, P1 } = mv;
    dotted(ctx, bezPts(P0, C, P1, 0, 0.94), color, preA(t, t1) * 0.9);
    const u = moveU(t, t1);
    if (u > 0.02) dotted(ctx, bezPts(P0, C, P1, 0, u), color, 0.55 * (1 - clamp((t - t1) / 0.8)), false);
  }
  function tipAt(t, mvs, start) {
    let E = start;
    for (const mv of mvs) { if (t >= mv.t1 - TR) E = bez(mv.P0, mv.C, mv.P1, moveU(t, mv.t1)); }
    return E;
  }
  function tag(ctx, E, txt, color, dx = 80, dy = -55, alpha = 1) {
    if (alpha <= 0.01) return;
    const x = clamp(E[0] + dx, CARD.x + 110, CARD.x + CARD.w - 110), y = clamp(E[1] + dy, CARD.y + 80, CARD.y + CARD.h - 40);
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(E[0], E[1]); ctx.lineTo(x, y); ctx.stroke();
    label(ctx, txt, x, y + 10, color); ctx.restore();
  }
  const SH_S = 1.5;
  function cardShirt(ctx, ox, y0) { shirt(ctx, ox, y0 - 12, SH_S); }

  // ----- geometry, in card coordinates (ox, y0 = collar) -----
  const G0 = (ox, y0) => {
    const p = (x, y) => [ox + x, y0 + y];
    return { p, NL: p(-72, -4), NR: p(72, -4), NB: p(0, -58) };
  };
  // the scarf draped on the neck: left side ends in the folded loop, right side in the two loose ends
  function draped(ctx, g, loopY, endsY, dy = 0) {
    const o = (q) => [q[0], q[1] + dy];
    band(ctx, bezPts(o(g.NL), o(g.NB), o(g.NR), 0, 1, 16), { w: SW - 8 });
    band(ctx, [o(g.NL), o(g.p(-100, 120)), o(g.p(-112, loopY))], { round: true });
    band(ctx, [o(g.NR), o(g.p(100, 120)), o(g.p(112, endsY))], { fringe: true, w: SW + 6 });
  }
  // the finished Parisian knot: loop high at the throat, ends hanging through it (spread 0..1 = ends fanned out)
  function knotted(ctx, g, ringC, spread = 0, puff = 1) {
    const rx = 56 * puff, ry = 34 * puff;
    band(ctx, bezPts(g.NL, g.NB, g.NR, 0, 1, 16), { w: SW - 8 });
    band(ctx, [g.NL, mix2(g.NL, [ringC[0] - rx, ringC[1]], 0.5), [ringC[0] - rx + 6, ringC[1]]]);
    ring(ctx, ringC, rx, ry, 'back');
    band(ctx, [g.NR, mix2(g.NR, ringC, 0.55), ringC]); // into the loop
    const b0 = [ringC[0], ringC[1] + 10];
    if (spread <= 0.01) band(ctx, [b0, g.p(ringC[0] - g.p(0, 0)[0], 300), g.p(0, 430)], { fringe: true, w: SW + 10 });
    else {
      band(ctx, [mix2(b0, [b0[0] - 12, b0[1]], spread), g.p(lerp(0, -30, spread), 300), g.p(lerp(0, -58, spread), lerp(430, 425, spread))], { fringe: true, w: lerp(SW + 10, SW - 4, spread) });
      band(ctx, [mix2(b0, [b0[0] + 12, b0[1]], spread), g.p(lerp(0, 34, spread), 300), g.p(lerp(0, 60, spread), lerp(430, 450, spread))], { fringe: true, w: lerp(SW + 10, SW - 4, spread) });
    }
    ring(ctx, ringC, rx, ry, 'front');
  }

  // =============== scenes ===============
  function sceneHook(ctx, t) {
    G.bg(ctx, CREAM); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(240,124,79,0.35)', 'rgba(184,166,242,0.4)');
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 170, 250, 340, 56, 28, '#FFFFFF', 'rgba(43,43,51,0.15)', 2);
    text(ctx, 'STYLE · PART 3', CX, 289, { size: 28, weight: 800, color: INK }); ctx.restore();
    const [t1, t2, t3] = ev.titleWords;
    const l1 = 'How to tie a', s1 = fit(ctx, l1, SAFE.w - 40, 110);
    if (t >= t1) {
      const wA = G.measure(ctx, 'How to ', s1, F, 900), wFull = G.measure(ctx, l1, s1, F, 900), x0 = CX - wFull / 2;
      let k = stampK(t, t1); ctx.save(); ctx.translate(x0 + G.measure(ctx, 'How to', s1, F, 900) / 2, 440); ctx.scale(k, k); G.text(ctx, 'How to', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore();
      if (t >= t2) { const wv = wFull - wA; k = stampK(t, t2); ctx.save(); ctx.translate(x0 + wA + wv / 2 + 6, 440); ctx.scale(k, k); G.text(ctx, 'tie a', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore(); }
    }
    if (t >= t3) { const k = stampK(t, t3); ctx.save(); ctx.translate(CX, 590); ctx.scale(k, k); text(ctx, 'scarf', 0, 0, { size: 170, color: '#E86A43' }); ctx.restore(); }
    if (t >= ev.pill) {
      const k = popK(t, ev.pill, 0.3);
      ctx.save(); ctx.translate(CX + 150, 655); ctx.rotate(-0.06); ctx.scale(k, k); rr(ctx, -150, -38, 300, 76, 38, INK);
      text(ctx, 'in 5 steps', 0, 14, { size: 38, weight: 800, color: '#FFFFFF' }); ctx.restore();
    }
    const sx = CX - 40, sy = 770, s = 0.8;
    const sw = Math.max(...ev.shake.map((e) => (t >= e ? Math.exp(-(t - e) * 4) : 0)));
    const swing = Math.sin((t - ev.shake[0]) * 9) * 0.12 * sw;
    shirt(ctx, sx, sy - 10, s);
    ctx.save(); ctx.translate(sx, sy); ctx.scale(s, s); ctx.translate(-sx, -sy);
    const g = G0(sx, sy);
    band(ctx, bezPts(g.NL, g.NB, g.NR, 0, 1, 16), { w: SW - 8 });
    ctx.save(); ctx.translate(g.NL[0], g.NL[1]); ctx.rotate(swing); ctx.translate(-g.NL[0], -g.NL[1]); band(ctx, [g.NL, g.p(-95, 160), g.p(-105, 360)], { fringe: true }); ctx.restore();
    ctx.save(); ctx.translate(g.NR[0], g.NR[1]); ctx.rotate(-swing); ctx.translate(-g.NR[0], -g.NR[1]); band(ctx, [g.NR, g.p(95, 160), g.p(105, 360)], { fringe: true }); ctx.restore();
    ctx.restore();
    if (t >= T(1)) claude(ctx, t, CX + 300, 1150, 0.55, 'worried');
    if (t >= T(1)) caption(ctx, ['Looks boring?', ['Let us fix that', '#FFFFFF', INK]], t, T(1), 1250);
  }

  function stepBg(ctx, t, st) {
    ctx.fillStyle = st.bg; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, st.bg2, 'rgba(255,255,255,0.35)');
  }
  function stepFrame(ctx, t, st, body, { noShirt = false } = {}) {
    stepBg(ctx, t, st); stepHeader(ctx, t, st);
    const done = card(ctx, t, st.t);
    const ox = CARD_C.x, y0 = CARD.y + 120;
    ctx.save(); ctx.beginPath(); ctx.roundRect(CARD.x, CARD.y, CARD.w, CARD.h, 36); ctx.clip();
    if (!noShirt) cardShirt(ctx, ox, y0);
    body(ox, y0);
    ctx.restore();
    ['#F07C4F', '#F7D64A', '#9ED8B3'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(CARD.x + 40 + i * 30, CARD.y + 38, 9, 0, 7); ctx.fill(); });
    done();
    caption(ctx, st.cap, t, st.t + BEAT, CAP_Y);
  }
  const label = (ctx, str, x, y, color) => { const w = G.measure(ctx, str, 30, F, 800); rr(ctx, x - w / 2 - 16, y - 33, w + 32, 48, 14, '#FFFFFF', color, 3); text(ctx, str, x, y, { size: 30, weight: 800, color }); };
  const RED = '#C8402F';

  // 01 — lay the scarf flat and fold it in half: the right half flips over onto the left
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const g = G0(ox, y0);
      const A = g.p(-320, 210), M = g.p(0, 210), B = g.p(320, 210);
      const mv = { t1: st.m1, P0: B, C: g.p(150, -60), P1: g.p(-310, 192) };
      const E = tipAt(t, [mv], B);
      // the doubled scarf settles a touch when it lands
      band(ctx, [M, A], { fringe: true });
      band(ctx, [M, E], { fringe: true, round: true });
      guide(ctx, t, mv, st.accent);
      if (t < st.m1 - TR) tag(ctx, M, 'middle', INK, 0, 120, clamp((t - st.t - 0.3) / 0.25));
      sparkle(ctx, E[0], E[1] - 50, t, st.m1, '#F7C531');
      // labels: the loop (fold) and the ends
      if (t >= ev.loopLabel) { const k = popK(t, ev.loopLabel, 0.3); ctx.save(); ctx.translate(M[0] + 40, M[1] - 120); ctx.scale(k, k); label(ctx, 'loop', 0, 0, st.ink === '#FFFFFF' ? INK : st.ink); ctx.restore(); }
      if (t >= st.m2) { const k = popK(t, st.m2, 0.3); ctx.save(); ctx.translate(A[0] + 90, A[1] + 130); ctx.scale(k, k); label(ctx, 'ends', 0, 0, INK); ctx.restore(); }
      if (t >= ev.loopLabel) { ctx.save(); ctx.globalAlpha = clamp((t - ev.loopLabel) / 0.2); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(M[0] + 30, M[1] - 30); ctx.lineTo(M[0] + 40, M[1] - 105); ctx.stroke(); ctx.restore(); }
      if (t >= st.m2) { ctx.save(); ctx.globalAlpha = clamp((t - st.m2) / 0.2); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(A[0] + 30, A[1] + 40); ctx.lineTo(A[0] + 80, A[1] + 100); ctx.stroke(); ctx.restore(); }
    }, { noShirt: true });
  }

  // 02 — onto the neck (drops on m1), then the loop side shortens and the ends side lengthens (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const g = G0(ox, y0);
      const dy = lerp(-560, 0, ease.outBack(clamp((t - (st.m1 - TR)) / TR), 1.3));
      const u2 = moveU(t, st.m2);
      const loopY = lerp(320, 240, u2), endsY = lerp(320, 410, u2);
      dotted(ctx, [g.p(-250, -60), g.p(-250, 150)], st.accent, preA(t, st.m1) * 0.9);
      dotted(ctx, [g.p(250, -60), g.p(250, 150)], st.accent, preA(t, st.m1) * 0.9);
      draped(ctx, g, loopY, endsY, dy);
      dotted(ctx, [g.p(-210, 330), g.p(-210, 230)], st.accent, preA(t, st.m2) * 0.9);
      dotted(ctx, [g.p(210, 300), g.p(210, 410)], st.accent, preA(t, st.m2) * 0.9);
      const la = clamp((t - st.m1) / 0.25);
      tag(ctx, g.p(-112, loopY + 25), u2 > 0.02 ? 'loop ↑' : 'loop', st.ink, -150, 40, la);
      tag(ctx, g.p(112, endsY + 20), u2 > 0.02 ? 'ends ↓' : 'ends', st.ink, 150, 40, la);
      sparkle(ctx, ox, y0 - 60, t, st.m1, '#F7C531'); sparkle(ctx, g.p(112, 0)[0], y0 + 430, t, st.m2, '#F7C531');
    });
  }

  // 03 — the ends go into the loop (m1) and are pulled through it, down (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const g = G0(ox, y0);
      const RC = g.p(-112, 238), rx = 50, ry = 38;
      const mv1 = { t1: st.m1, P0: g.p(112, 410), C: g.p(60, 120), P1: g.p(-112, 205) };
      const mv2 = { t1: st.m2, P0: g.p(-112, 205), C: g.p(-150, 330), P1: g.p(-80, 420) };
      const E = tipAt(t, [mv1, mv2], mv1.P0);
      band(ctx, bezPts(g.NL, g.NB, g.NR, 0, 1, 16), { w: SW - 8 });
      band(ctx, [g.NL, g.p(-100, 120), [RC[0], RC[1] - ry + 4]]);
      ring(ctx, RC, rx, ry, 'back');
      const u1 = moveU(t, st.m1);
      const mid = mix2(g.p(100, 130), g.p(40, 100), u1);
      if (t < st.m2 - TR) band(ctx, [g.NR, mid, E], { fringe: true, w: SW + 6 });
      else {
        band(ctx, [g.NR, mid, mv2.P0], { w: SW + 6 });
        band(ctx, bezPts(mv2.P0, mv2.C, mv2.P1, 0, moveU(t, st.m2), 16).concat([E]), { fringe: true, w: SW + 6 });
      }
      ring(ctx, RC, rx, ry, 'front');
      if (t < st.m1 - TR + 0.2) tag(ctx, RC, 'loop', st.ink, -110, 150, clamp((t - st.t - 0.2) / 0.25));
      guide(ctx, t, mv1, st.accent); guide(ctx, t, mv2, st.accent);
      tag(ctx, E, t >= st.m2 - TR ? 'through ↓' : t >= st.m1 - TR ? '← into loop' : 'ends', st.ink, t >= st.m2 - TR ? 190 : 170, t >= st.m2 - TR ? 10 : 60);
      sparkle(ctx, RC[0] + 60, RC[1] - 50, t, st.m1, '#F7C531'); sparkle(ctx, E[0] + 40, E[1], t, st.m2, '#F7C531');
    });
  }

  // 04 — pull the loop up to the throat in three nudges
  const K_RING = (ox, y0, k) => [ox + lerp(-112, 0, k), y0 + lerp(238, 78, k)];
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const g = G0(ox, y0);
      const M = S.moves.s4;
      let k = 0; M.forEach((w, i) => { if (t >= w.t - 0.4) k = lerp(i / 3, (i + 1) / 3, ease.inOutCubic(clamp((t - (w.t - 0.4)) / 0.4))); });
      const RC = K_RING(ox, y0, k), rx = lerp(50, 56, k), ry = lerp(38, 34, k);
      band(ctx, bezPts(g.NL, g.NB, g.NR, 0, 1, 16), { w: SW - 8 });
      band(ctx, [g.NL, mix2(g.p(-100, 120), g.p(-80, 70), k), [RC[0] - rx * k + 0 * (1 - k), RC[1] - ry * (1 - k)]]);
      ring(ctx, RC, rx, ry, 'back');
      band(ctx, [g.NR, mix2(g.p(40, 100), mix2(g.NR, RC, 0.55), k), RC], { w: SW + 6 });
      band(ctx, [[RC[0], RC[1] + 10], mix2(g.p(-150, 330), g.p(0, 300), k), mix2(g.p(-80, 420), g.p(0, 430), k)], { fringe: true, w: SW + 8 });
      ring(ctx, RC, rx, ry, 'front');
      const pre = clamp((t - st.t - 0.3) / 0.25) * (1 - clamp((t - M[2].t) / 0.3));
      dotted(ctx, [g.p(-230, 330), g.p(-230, 100)], RED, pre * 0.9);
      if (t < M[2].t + 0.4) label(ctx, '↑ snug', ox - 230, y0 + 380, st.ink);
      else { const kk = popK(t, M[2].t + 0.4, 0.3); ctx.save(); ctx.translate(ox + 230, y0 + 90); ctx.scale(kk, kk); label(ctx, 'not tight', 0, 0, st.ink); ctx.restore(); }
      M.forEach((w) => sparkle(ctx, RC[0] + 70, RC[1] - 30, t, w.t, '#F7C531'));
    });
  }

  // 05 — fan the ends out (m1), puff the knot (m2) and done
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const g = G0(ox, y0);
      const sp = moveU(t, st.m1);
      const puff = 1 + 0.12 * ease.outBack(clamp((t - (st.m2 - 0.3)) / 0.3), 2) * (t < st.m2 + 0.3 ? 1 : 1);
      knotted(ctx, g, K_RING(ox, y0, 1), sp, puff);
      dotted(ctx, [g.p(-40, 470), g.p(-150, 470)], st.accent, preA(t, st.m1) * 0.9);
      dotted(ctx, [g.p(40, 470), g.p(150, 470)], st.accent, preA(t, st.m1) * 0.9);
      if (t >= st.m2) {
        check(ctx, ox + 230, y0 + 80, 38, '#3DA36B', popK(t, st.m2, 0.25));
        sparkle(ctx, ox - 90, y0 + 60, t, st.m2, '#F7C531'); sparkle(ctx, ox + 100, y0 + 300, t, st.m2 + 0.15, '#F7C531');
        const kk = popK(t, st.m2 + 0.1, 0.3); ctx.save(); ctx.translate(ox - 240, y0 + 200); ctx.scale(kk, kk); label(ctx, 'cozy', 0, 0, INK); ctx.restore();
      }
      sparkle(ctx, ox - 70, y0 + 440, t, st.m1, '#F7C531'); sparkle(ctx, ox + 70, y0 + 450, t, st.m1 + 0.05, '#F7C531');
    });
  }

  function sceneOutro(ctx, t, preview = false) {
    const t0 = S.S.outro[0];
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(247,214,74,0.45)', 'rgba(158,216,179,0.45)');
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); if (!preview) text(ctx, 'Done!', 0, 0, { size: 140, color: '#E86A43' }); ctx.restore();
    const cx = CX - 70, hy = 540, s = 0.85;
    hanger(ctx, cx, hy, 1.05); shirt(ctx, cx, hy + 16, s); hanger(ctx, cx, hy, 1.05);
    const tf = clamp((t - (ev.tieLand - 0.45)) / 0.45);
    if (tf > 0) {
      const land = t >= ev.tieLand ? Math.exp(-(t - ev.tieLand) * 8) * Math.sin((t - ev.tieLand) * 30) : 0;
      const yy = lerp(-500, hy + 28, ease.inQuad(tf));
      ctx.save(); ctx.translate(cx, yy); ctx.rotate(land * 0.06); ctx.scale(s, s);
      const g = G0(0, 0); knotted(ctx, g, K_RING(0, 0, 1), 1, 1); ctx.restore();
    }
    if (t >= ev.tieLand) {
      [['knot', BEAT], ['volume', BEAT * 2]].forEach(([w, d], i) => {
        const b = popK(t, ev.tieLand + d, 0.3);
        ctx.save(); ctx.translate(cx + 330, hy + 190 + i * 110); ctx.rotate(i ? -0.04 : 0.05); ctx.scale(b, b);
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

  // ---------- the progress bar: Старт → Подготовка → На шее → Узел → Готово ----------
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
  const PREVIEW_END = T(0, 2), PROMISE = 'In 40 seconds';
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
        [scene1, scene2, scene3, scene4, scene5][S.steps.indexOf(st)](ctx, t, st);
      }
      progressBar(ctx, t);
    },
    post: { paper: 0, vignette: 0.08, grain: 0.02 },
    fadeOut: 0.8,
  });
})();
