// THE FILM — "Shoe Polish: 3 Mistakes" (format F2). Every visual is a pure function of t.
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

  // formats (КАНАЛ_1_DAD_CAN_DO_IT/ФОРМАТИ.md): st.kind = 'step' (default) | 'wrong' | 'fix' | 'myth' | 'fact' | 'way'; st.tag = pill text
  const KIND = {
    wrong: { pill: '#D9483B', txt: '#FFFFFF', frame: '#D9483B', stamp: 'x' },
    myth: { pill: '#D9483B', txt: '#FFFFFF', frame: '#D9483B', stamp: 'x' },
    fix: { pill: '#2F8C5A', txt: '#FFFFFF', frame: '#3DA36B', stamp: 'v' },
    fact: { pill: '#2F8C5A', txt: '#FFFFFF', frame: '#3DA36B', stamp: 'v' },
    way: { pill: '#2B2B33', txt: '#FFFFFF', frame: null, stamp: null },
  };
  function stepHeader(ctx, t, st) {
    { const K = KIND[st.kind], a = clamp((t - st.t) / 0.15), lab = st.tag || `STEP ${+st.n} / ${S.steps.length}`, sz = K ? 34 : 30, w = G.measure(ctx, lab, sz, F, 800) + 52;
      const k = K ? stampK(t, st.t + 0.05) || 0 : 1;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(CX, 271); ctx.scale(k || 1, k || 1); ctx.rotate(K ? -0.03 : 0);
      rr(ctx, -w / 2, -27, w, 56, 28, K ? K.pill : 'rgba(255,255,255,0.92)'); text(ctx, lab, 0, 12, { size: sz, weight: 800, color: K ? K.txt : INK }); ctx.restore(); }
    const size = fit(ctx, st.title, SAFE.w - 40, 128);
    const k = stampK(t, st.t);
    ctx.save(); ctx.translate(CX, 410); ctx.scale(k, k);
    text(ctx, st.title, 0, 0, { size, color: st.ink === '#FFFFFF' ? '#FFFFFF' : st.ink });
    ctx.restore();
  }
  // the coloured frame + a big ✗ / ✓ badge that stamps on at m2 (wrong/fix, myth/fact)
  function kindFrame(ctx, t, st) {
    const K = KIND[st.kind]; if (!K || !K.frame) return;
    ctx.save(); ctx.strokeStyle = K.frame; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(CARD.x - 5, CARD.y - 5, CARD.w + 10, CARD.h + 10, 40); ctx.stroke(); ctx.restore();
    if (t < st.m2) return;
    const k = stampK(t, st.m2, 0.22), bx = CARD.x + CARD.w - 30, by = CARD.y + 30;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(st.kind === 'wrong' || st.kind === 'myth' ? 0.12 : -0.08); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(40,30,60,0.2)'; ctx.beginPath(); ctx.arc(5, 9, 66, 0, 7); ctx.fill();
    ctx.fillStyle = K.frame; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (K.stamp === 'x') { ctx.moveTo(-24, -24); ctx.lineTo(24, 24); ctx.moveTo(24, -24); ctx.lineTo(-24, 24); } else { ctx.moveTo(-28, 2); ctx.lineTo(-8, 22); ctx.lineTo(28, -20); }
    ctx.stroke(); ctx.restore();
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

  // =============== the shoe-care kit ===============
  const LEATHER = '#7A4A2E', LEATHER_D = '#5A3420', LEATHER_L = '#9A6442', SOLE = '#2B2B33', WOODB = '#C98A4B', BRISTLE = '#E8D5B0', CLOTH = '#FFF3D6', TIN = '#C9A227', POLISH = '#3A2418';
  const SHOE = () => [CX - 20, CARD.y + 430];
  function shoePath(ctx) {
    ctx.beginPath(); ctx.moveTo(-182, -8); ctx.lineTo(-178, -118); ctx.quadraticCurveTo(-176, -132, -160, -132); ctx.lineTo(-70, -128); ctx.quadraticCurveTo(-40, -112, -10, -112);
    ctx.lineTo(60, -100); ctx.bezierCurveTo(130, -86, 190, -60, 198, -22); ctx.lineTo(198, -8); ctx.closePath();
  }
  // a leather oxford, side view; (x, y) = bottom of the sole at its middle
  function shoe(ctx, x, y, s, { dirt = 0, scratch = 0, cake = 0, haze = 0, shine = 0, dull = 0, t = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s * 1.22); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(40,30,60,0.16)'; ctx.beginPath(); ctx.ellipse(10, 8, 200, 14, 0, 0, 7); ctx.fill();
    rr(ctx, -186, -14, 390, 20, 10, SOLE, INK, 5); rr(ctx, -186, -30, 70, 34, 6, SOLE, INK, 5);
    shoePath(ctx); ctx.fillStyle = LEATHER; ctx.fill();
    ctx.save(); shoePath(ctx); ctx.clip();
    ctx.fillStyle = LEATHER_D; ctx.beginPath(); ctx.moveTo(-182, -60); ctx.quadraticCurveTo(-120, -40, -80, -8); ctx.lineTo(-182, -8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = LEATHER_D; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(80, -96); ctx.quadraticCurveTo(100, -50, 96, -8); ctx.stroke();
    ctx.setLineDash([6, 7]); ctx.strokeStyle = 'rgba(255,230,200,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(72, -94); ctx.quadraticCurveTo(90, -50, 86, -12); ctx.stroke(); ctx.setLineDash([]);
    // shine on the toe
    if (shine > 0) { const g = ctx.createRadialGradient(150, -62, 4, 150, -62, 70); g.addColorStop(0, `rgba(255,255,255,${0.85 * shine})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(150, -60, 70, 30, -0.35, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.7 * shine})`; ctx.beginPath(); ctx.ellipse(-60, -112, 50, 6, -0.05, 0, 7); ctx.fill(); }
    if (haze > 0) { ctx.fillStyle = `rgba(214,190,170,${0.45 * haze})`; ctx.beginPath(); ctx.ellipse(140, -55, 75, 45, -0.3, 0, 7); ctx.fill(); }
    if (dull > 0) { ctx.fillStyle = `rgba(150,140,135,${0.4 * dull})`; ctx.fillRect(-200, -140, 420, 140); }
    if (cake > 0) {
      ctx.fillStyle = POLISH; ctx.globalAlpha = clamp(cake); ctx.beginPath();
      for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, r = 1 + 0.12 * Math.sin(a * 5 + 1); ctx.lineTo(140 + Math.cos(a) * 70 * r, -55 + Math.sin(a) * 42 * r); }
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      if (cake > 1) { ctx.strokeStyle = 'rgba(255,230,200,0.75)'; ctx.lineWidth = 3; const k = clamp(cake - 1); ctx.beginPath(); ctx.moveTo(100, -70); ctx.lineTo(120, -55 + 0 * k); ctx.lineTo(112, -35); ctx.moveTo(150, -85); ctx.lineTo(160, -60); ctx.lineTo(180, -52); ctx.moveTo(130, -40); ctx.lineTo(165, -30); ctx.stroke(); }
    }
    if (dirt > 0) {
      for (let i = 0; i < 26; i++) { const h = Math.sin(i * 91.7) * 43758.5, u = h - Math.floor(h), px = -170 + ((i * 53) % 360), py = -20 - ((i * 37) % 100); if (u > dirt) continue; ctx.fillStyle = i % 3 ? 'rgba(196,172,140,0.85)' : 'rgba(150,130,110,0.85)'; ctx.beginPath(); ctx.ellipse(px, py, 4 + (i % 4) * 2, 3 + (i % 3) * 1.5, i, 0, 7); ctx.fill(); }
    }
    if (scratch > 0) { ctx.strokeStyle = 'rgba(255,235,215,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; const n = Math.round(7 * clamp(scratch)); for (let i = 0; i < n; i++) { const px = 90 + (i * 23) % 90, py = -80 + (i * 17) % 60; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 26, py + 8 - (i % 2) * 14); ctx.stroke(); } }
    ctx.restore();
    shoePath(ctx); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    // laces
    ctx.strokeStyle = INK; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { const lx = -40 + i * 26, ly = -112 + i * 3; ctx.beginPath(); ctx.moveTo(lx - 12, ly + 4); ctx.lineTo(lx + 12, ly - 2); ctx.stroke(); }
    ctx.restore();
    if (shine > 0.6) { const k = (shine - 0.6) / 0.4; for (const [dx, dy, r] of [[150, -78, 26], [-60, -126, 18], [175, -40, 14]]) sparkleStar(ctx, x + dx * s, y + dy * s, r * k * (0.8 + 0.2 * Math.sin(t * 6 + dx))); }
  }
  function sparkleStar(ctx, x, y, r) { if (r <= 1) return; ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rad = i % 2 ? r * 0.3 : r; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  function brush(ctx, x, y, rot = 0, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = BRISTLE; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-95, -6); ctx.lineTo(95, -6); ctx.lineTo(88, 34); ctx.lineTo(-88, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(43,43,51,0.35)'; ctx.lineWidth = 2; for (let i = -80; i <= 80; i += 14) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 30); ctx.stroke(); }
    rr(ctx, -110, -46, 220, 44, 22, WOODB, INK, 5); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-90, -38, 120, 8);
    ctx.restore();
  }
  function cloth(ctx, x, y, rot = 0, s = 1, { dab = 0, wet = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = CLOTH; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-70, -30); ctx.quadraticCurveTo(-20, -60, 40, -40); ctx.quadraticCurveTo(80, -20, 70, 20); ctx.quadraticCurveTo(30, 50, -30, 40); ctx.quadraticCurveTo(-90, 20, -70, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(43,43,51,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, -20); ctx.quadraticCurveTo(0, -5, 30, -25); ctx.moveTo(-30, 15); ctx.quadraticCurveTo(10, 25, 40, 5); ctx.stroke();
    if (dab > 0) { ctx.fillStyle = POLISH; ctx.beginPath(); ctx.ellipse(55, 10, 18 * dab, 12 * dab, 0, 0, 7); ctx.fill(); }
    if (wet > 0) { ctx.fillStyle = `rgba(110,170,230,${0.5 * wet})`; ctx.beginPath(); ctx.ellipse(10, 0, 50, 26, -0.2, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function tin(ctx, x, y, s = 1, big = false) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,30,60,0.15)'; ctx.beginPath(); ctx.ellipse(6, 8, 76, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = TIN; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-70, -40); ctx.lineTo(-70, 0); ctx.ellipse(0, 0, 70, 20, 0, Math.PI, 0, true); ctx.lineTo(70, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = POLISH; ctx.beginPath(); ctx.ellipse(0, -40, 70, 20, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-20, -44, 26, 6, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drop(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#7FC4F2'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(20, -4, 22, 18, 0, 20); ctx.bezierCurveTo(-22, 18, -20, -4, 0, -30); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // a little shine meter (top-left of the card)
  function meter(ctx, x, y, v, a = 1) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
    rr(ctx, x, y, 230, 64, 18, '#FFFFFF', INK, 4); text(ctx, 'SHINE', x + 52, y + 42, { size: 22, weight: 800 });
    rr(ctx, x + 98, y + 22, 116, 22, 11, '#EEE6DA', INK, 3);
    const w = 116 * clamp(v); if (w > 6) rr(ctx, x + 98, y + 22, w, 22, 11, v > 0.6 ? GREEN : '#D9483B');
    ctx.restore();
  }
  function dust(ctx, x, y, t, t0, n = 10) { const a = (t - t0); if (a < 0 || a > 1.2) return; for (let i = 0; i < n; i++) { const ang = -Math.PI * (0.2 + 0.6 * (i / n)), d = 40 + 160 * a; ctx.save(); ctx.globalAlpha = 1 - a / 1.2; ctx.fillStyle = i % 2 ? '#B39878' : '#8C7A66'; ctx.beginPath(); ctx.arc(x + Math.cos(ang) * d + i * 3, y + Math.sin(ang) * d, 6 - i % 3, 0, 7); ctx.fill(); ctx.restore(); } }

  // ---------- hook: a dull shoe drops in and gleams ----------
  function sceneHook(ctx, t) {
    G.bg(ctx, CREAM); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(242,139,125,0.35)', 'rgba(158,216,179,0.4)');
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 165, 250, 330, 56, 28, '#FFFFFF', 'rgba(43,43,51,0.15)', 2);
    text(ctx, 'STYLE · MISTAKES', CX, 289, { size: 28, weight: 800, color: INK }); ctx.restore();
    const [t1, t2, t3] = ev.titleWords;
    const fs = fit(ctx, '3 shoe polish', SAFE.w - 60, 100), w3 = G.measure(ctx, '3 ', fs, F, 900), wAll = G.measure(ctx, '3 shoe polish', fs, F, 900), x0 = CX - wAll / 2;
    if (t >= t1) { const k = stampK(t, t1); ctx.save(); ctx.translate(x0 + G.measure(ctx, '3', fs, F, 900) / 2, 440); ctx.scale(k, k); text(ctx, '3', 0, 0, { size: fs, color: '#D9483B' }); ctx.restore(); }
    if (t >= t2) { const k = stampK(t, t2); ctx.save(); ctx.translate(x0 + w3 + (wAll - w3) / 2, 440); ctx.scale(k, k); text(ctx, 'shoe polish', 0, 0, { size: fs }); ctx.restore(); }
    if (t >= t3) { const k = stampK(t, t3); ctx.save(); ctx.translate(CX, 600); ctx.scale(k, k); text(ctx, 'mistakes', 0, 0, { size: 150, color: '#D9483B' }); ctx.restore(); }
    if (t >= ev.pill) {
      const k = popK(t, ev.pill, 0.3);
      ctx.save(); ctx.translate(CX + 200, 700); ctx.rotate(-0.06); ctx.scale(k, k); rr(ctx, -160, -38, 320, 76, 38, '#2F8C5A');
      text(ctx, '+ the fix', 0, 14, { size: 40, weight: 800, color: '#FFFFFF' }); ctx.restore();
    }
    const [s0] = ev.shake;
    let yy = 990, rot = 0;
    if (t < s0) { const u = clamp((t - (s0 - 0.5)) / 0.5); yy = lerp(700, 990, ease.inQuad(u)); rot = -0.2 * (1 - u); }
    else rot = 0.05 * Math.exp(-(t - s0) * 3) * Math.sin((t - s0) * 14);
    ctx.save(); ctx.translate(CX - 20, yy); ctx.rotate(rot); shoe(ctx, 0, 0, 1.25, { shine: clamp((t - s0) / 0.8), t }); ctx.restore();
    if (t >= T(1)) claude(ctx, t, CX + 330, 1150, 0.55, 'happy');
    if (t >= T(1)) caption(ctx, ['Most people make', ['all three', '#FFFFFF', INK]], t, T(1), 1250);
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
    kindFrame(ctx, t, st);
    done();
    if (st.kind === 'wrong' || st.kind === 'myth') claude(ctx, t, CARD.x + 30, CARD.y + CARD.h + 40, 0.42, 'worried');
    else if ((st.kind === 'fix' || st.kind === 'fact') && t >= st.m2) claude(ctx, t, CARD.x + 30, CARD.y + CARD.h + 40, 0.42, 'cheer');
    caption(ctx, st.cap, t, st.t + BEAT, CAP_Y);
  }
  const inkOf = (st) => (st.ink === '#FFFFFF' ? INK : st.ink);


  // shared: the cream backdrop inside the card
  function deskBg(ctx) { ctx.fillStyle = '#FBF6EE'; ctx.fillRect(CARD.x, CARD.y, CARD.w, CARD.h); ctx.fillStyle = '#EADCC8'; ctx.fillRect(CARD.x, CARD.y + 470, CARD.w, CARD.h); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(CARD.x, CARD.y + 470); ctx.lineTo(CARD.x + CARD.w, CARD.y + 470); ctx.stroke(); }
  // circles a tool around a point after it lands
  const rub = (t, t0, r = 22, sp = 9) => (t < t0 ? [0, 0] : [Math.cos((t - t0) * sp) * r, Math.sin((t - t0) * sp) * r * 0.6]);

  // 01 ✗ — a polish cloth goes straight onto the DIRTY shoe (m1) → scratches (m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      deskBg(ctx); const [x, y] = SHOE();
      shoe(ctx, x, y, 1.3, { dirt: 1, scratch: clamp((t - (st.m2 - 0.4)) / 0.4), t });
      const mv = { t1: st.m1, P0: [CARD.x + CARD.w - 110, CARD.y + 140], C: [x + 260, y - 260], P1: [x + 190, y - 80] };
      guide(ctx, t, mv, INK);
      const P = bez(mv.P0, mv.C, mv.P1, moveU(t, st.m1)), [rx, ry] = rub(t, st.m1);
      cloth(ctx, P[0] + rx, P[1] + ry, -0.3, 1, { dab: 1 });
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'dirt + polish', x - 120, y - 250, '#D9483B');
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'scratches!', x + 60, y + 70, '#D9483B');
      sparkle(ctx, x + 190, y - 80, t, st.m1);
    });
  }
  // 02 ✓ — the brush sweeps the dust away (m1), a damp cloth wipes it clean (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      deskBg(ctx); const [x, y] = SHOE();
      const clean = clamp((t - st.m1) / 1.4);
      shoe(ctx, x, y, 1.3, { dirt: 1 - clean, shine: 0.25 * clamp((t - st.m2) / 0.5), t });
      const mv = { t1: st.m1, P0: [CARD.x + 120, CARD.y + 130], C: [x - 200, y - 300], P1: [x - 40, y - 200] };
      guide(ctx, t, mv, st.accent);
      const ba = 1 - clamp((t - (st.m2 - TR - 0.3)) / 0.3);
      if (ba > 0) { const P = bez(mv.P0, mv.C, mv.P1, moveU(t, st.m1)), sw = t >= st.m1 ? 90 * Math.sin((t - st.m1) * 11) : 0; ctx.save(); ctx.globalAlpha = ba; brush(ctx, P[0] + sw, P[1], 0.1, 0.9); ctx.restore(); }
      dust(ctx, x, y - 180, t, st.m1); dust(ctx, x + 60, y - 160, t, st.m1 + 0.5);
      const mv2 = { t1: st.m2, P0: [CARD.x + CARD.w - 100, CARD.y + 150], C: [x + 260, y - 280], P1: [x + 150, y - 90] };
      guide(ctx, t, mv2, st.accent);
      if (t >= st.m2 - TR - 0.3) { const P = bez(mv2.P0, mv2.C, mv2.P1, moveU(t, st.m2)), [rx, ry] = rub(t, st.m2, 26, 7); cloth(ctx, P[0] + rx, P[1] + ry, -0.2, 1, { wet: 1 }); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'brush off dust', x - 140, y + 70, inkOf(st));
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'damp cloth', x + 170, y + 70, inkOf(st));
      sparkle(ctx, x - 40, y - 150, t, st.m1); sparkle(ctx, x + 150, y - 90, t, st.m2);
    });
  }
  // 03 ✗ — a huge glob of polish lands on the toe (m1) → thick, cracked, smudged (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      deskBg(ctx); const [x, y] = SHOE();
      tin(ctx, CARD.x + 100, CARD.y + 462, 0.72);
      const u1 = moveU(t, st.m1);
      shoe(ctx, x + 40, y, 1.2, { cake: t < st.m1 ? 0 : 1 + clamp((t - (st.m2 - 0.3)) / 0.3), shine: 0.2, t });
      const mv = { t1: st.m1, P0: [CARD.x + 100, CARD.y + 420], C: [CARD.x + 240, CARD.y + 120], P1: [x + 40 + 170, y - 70] };
      guide(ctx, t, mv, INK);
      if (t >= st.m1 - TR - 0.2 && t < st.m1) { const P = bez(mv.P0, mv.C, mv.P1, u1); ctx.fillStyle = POLISH; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(P[0], P[1], 46, 34, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'way too much', x + 210, y - 230, '#D9483B');
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'cracks & smudges', x + 60, y + 70, '#D9483B');
      sparkle(ctx, x + 210, y - 70, t, st.m1);
    });
  }
  // 04 ✓ — a tiny dab on the cloth (m1), thin circles → a light haze, let it dry (m2)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      deskBg(ctx); const [x, y] = SHOE();
      tin(ctx, CARD.x + 100, CARD.y + 462, 0.72);
      shoe(ctx, x + 40, y, 1.2, { haze: clamp((t - (st.m2 - TR)) / TR), shine: 0.15, t });
      const mv = { t1: st.m1, P0: [CARD.x + CARD.w - 110, CARD.y + 130], C: [CARD.x + 300, CARD.y + 160], P1: [CARD.x + 150, CARD.y + 330] };
      guide(ctx, t, mv, st.accent);
      const mv2 = { t1: st.m2, P0: mv.P1, C: [x, y - 300], P1: [x + 40 + 170, y - 75] };
      let P = bez(mv.P0, mv.C, mv.P1, moveU(t, st.m1));
      if (t >= st.m2 - TR) { P = bez(mv2.P0, mv2.C, mv2.P1, moveU(t, st.m2)); const [rx, ry] = rub(t, st.m2 - 0.4, 30, 8); P = [P[0] + rx, P[1] + ry]; }
      guide(ctx, t, mv2, st.accent);
      cloth(ctx, P[0], P[1], -0.2, 1, { dab: t >= st.m1 ? 0.45 : 0 });
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'a tiny bit', CARD.x + 170, CARD.y + 220, inkOf(st));
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'small circles', x + 210, y - 230, inkOf(st));
      if (t >= st.m2 + 0.2) popLabel(ctx, t, st.m2 + 0.2, 'dry ~5 min', x + 80, y + 70, inkOf(st));
      sparkle(ctx, CARD.x + 150, CARD.y + 330, t, st.m1); sparkle(ctx, x + 210, y - 75, t, st.m2);
    });
  }
  // 05 ✗ — "done?" the shine meter pops up (m1) and stays low: dull (m2)
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      deskBg(ctx); const [x, y] = SHOE();
      shoe(ctx, x, y, 1.3, { haze: 1, dull: clamp((t - (st.m2 - 0.4)) / 0.4), t });
      const ma = popK(t, st.m1 - 0.2, 0.3);
      const v = t < st.m1 ? 0 : lerp(0.05, 0.25, clamp((t - st.m1) / 0.6)) - 0.1 * clamp((t - st.m2) / 0.3);
      if (ma > 0) { ctx.save(); ctx.translate(CARD.x + 160, CARD.y + 110); ctx.scale(ma, ma); meter(ctx, -115, -32, v); ctx.restore(); }
      dotted(ctx, [[CARD.x + 260, CARD.y + 160], [x + 120, y - 160]], INK, preA(t, st.m1) * 0.9);
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'done?', x + 200, y - 230, INK);
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'dull', x, y + 70, '#D9483B');
      sparkle(ctx, CARD.x + 160, CARD.y + 110, t, st.m1);
    });
  }
  // 06 ✓ — fast brush buffing (m1), a drop of water + cloth on the toe → mirror shine (m2)
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, () => {
      deskBg(ctx); const [x, y] = SHOE();
      const sh = t < st.m1 ? 0 : lerp(0.2, 0.6, clamp((t - st.m1) / 2)) + 0.4 * clamp((t - st.m2) / 0.4);
      shoe(ctx, x, y, 1.3, { haze: 1 - clamp((t - st.m1) / 1.2), shine: sh, t });
      meter(ctx, CARD.x + 45, CARD.y + 78, sh, 1);
      const mv = { t1: st.m1, P0: [CARD.x + CARD.w - 120, CARD.y + 170], C: [x + 200, y - 320], P1: [x + 20, y - 210] };
      guide(ctx, t, mv, st.accent);
      const ba = 1 - clamp((t - (st.m2 - TR - 0.4)) / 0.3);
      if (ba > 0) { const P = bez(mv.P0, mv.C, mv.P1, moveU(t, st.m1)), sw = t >= st.m1 ? 110 * Math.sin((t - st.m1) * 18) : 0; ctx.save(); ctx.globalAlpha = ba; brush(ctx, P[0] + sw, P[1], 0.08, 0.9); ctx.restore(); }
      const u2 = moveU(t, st.m2);
      if (t >= st.m2 - TR && t < st.m2 + 0.05) drop(ctx, x + 195, lerp(CARD.y + 60, y - 100, ease.inQuad(u2)), 1);
      if (t >= st.m2 && t < st.m2 + 1.6) { const [rx, ry] = rub(t, st.m2, 24, 9); ctx.save(); ctx.globalAlpha = 1 - clamp((t - st.m2 - 1.2) / 0.4); cloth(ctx, x + 205 + rx, y - 90 + ry, -0.2, 0.9, { wet: 0.6 }); ctx.restore(); }
      if (t >= st.m1) popLabel(ctx, t, st.m1, 'buff fast', x - 150, y + 70, inkOf(st));
      if (t >= st.m2) popLabel(ctx, t, st.m2, 'drop of water', x + 150, y + 70, inkOf(st));
      sparkle(ctx, x + 20, y - 170, t, st.m1); sparkle(ctx, x + 195, y - 100, t, st.m2);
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
    const cx = CX - 60, hy = 820;
    const tf = clamp((t - (ev.land - 0.45)) / 0.45);
    if (tf > 0) {
      const land = t >= ev.land ? 0.05 * Math.exp(-(t - ev.land) * 6) * Math.sin((t - ev.land) * 18) : 0;
      const yy = lerp(-200, hy, ease.inQuad(tf));
      ctx.save(); ctx.translate(cx, yy); ctx.rotate(land); shoe(ctx, 0, 0, 1.45, { shine: t >= ev.land ? 1 : 0.6, t }); ctx.restore();
      if (t >= ev.land) { ctx.save(); ctx.globalAlpha = 1 - clamp((t - ev.land - 0.6) / 0.4); ctx.strokeStyle = '#3DA36B'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(cx + 20, hy - 90, 330 + 40 * clamp((t - ev.land) / 0.5), 170 + 30 * clamp((t - ev.land) / 0.5), 0, 0, 7); ctx.stroke(); ctx.restore(); }
    }
    if (t >= ev.land) {
      [['no scratches', BEAT], ['mirror shine', BEAT * 2]].forEach(([w, d], i) => {
        const b = popK(t, ev.land + d, 0.3);
        ctx.save(); ctx.translate(cx + 250, hy + 72 + i * 86); ctx.rotate(i ? -0.04 : 0.05); ctx.scale(b, b);
        rr(ctx, -140, -36, 280, 72, 20, '#FFFFFF', 'rgba(43,43,51,0.12)', 2); check(ctx, -100, 0, 22); text(ctx, w, 20, 11, { size: 30, weight: 800 }); ctx.restore();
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
