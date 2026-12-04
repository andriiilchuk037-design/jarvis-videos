// THE FILM — "Как погладить рубашку". Every visual is a pure function of t.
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
  const sineIO = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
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

  function tie(ctx, x, y, s, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6 / s;
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(16, 38); ctx.lineTo(-16, 38); ctx.closePath(); ctx.fillStyle = '#C8473B'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, 38); ctx.lineTo(16, 38); ctx.lineTo(44, 300); ctx.lineTo(0, 350); ctx.lineTo(-44, 300); ctx.closePath(); ctx.fillStyle = '#E0574A'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 10 / s;
    for (const yy of [110, 190, 270]) { ctx.beginPath(); ctx.moveTo(-30, yy + 20); ctx.lineTo(30, yy - 20); ctx.stroke(); }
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

  // =============== motion helpers ===============
  function dotted(ctx, pts, color, alpha, head = true) {
    if (alpha <= 0.01 || pts.length < 2) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.setLineDash([1, 18]); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
    if (head) {
      const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1];
      ctx.translate(x2, y2); ctx.rotate(Math.atan2(y2 - y1, x2 - x1)); ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-12, -16); ctx.lineTo(-12, 16); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  const label = (ctx, str, x, y, color) => { const w = G.measure(ctx, str, 30, F, 800); rr(ctx, x - w / 2 - 16, y - 33, w + 32, 48, 14, '#FFFFFF', color, 3); text(ctx, str, x, y, { size: 30, weight: 800, color }); };
  function tag(ctx, P, txt, color, dx = 0, dy = -110) {
    const x = clamp(P[0] + dx, CARD.x + 110, CARD.x + CARD.w - 110), y = clamp(P[1] + dy, CARD.y + 85, CARD.y + CARD.h - 40);
    label(ctx, txt, x, y + 10, color);
  }
  const sample = (fn, u0, u1, n = 20) => Array.from({ length: n + 1 }, (_, i) => fn(lerp(u0, u1, i / n)));
  const off = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
  // the iron glides along path_i (u 0..1) during stroke_i, smoothing a wrinkle per beat and landing on t1
  const glideU = (t, s) => sineIO(clamp((t - (s.t1 - s.travel)) / s.travel));
  function ironState(t, strokes, paths, enter) {
    const s0 = strokes[0];
    let pos = paths[0](0), lift = 0, dir = [paths[0](1)[0] - paths[0](0)[0], paths[0](1)[1] - paths[0](0)[1]];
    const g0 = s0.t1 - s0.travel;
    if (t < g0) { const u = ease.outCubic(clamp((t - (g0 - 0.7)) / 0.7)); pos = [lerp(enter[0], pos[0], u), lerp(enter[1], pos[1], u)]; lift = 1 - u; }
    strokes.forEach((s, i) => {
      const g = s.t1 - s.travel;
      if (t >= g) { const u = glideU(t, s); pos = paths[i](u); const a = paths[i](0), b = paths[i](1); dir = [b[0] - a[0], b[1] - a[1]]; lift = 0; }
      const nx = strokes[i + 1];
      if (nx && t > s.t1) { // hop to the start of the next stroke
        const gN = nx.t1 - nx.travel, h0 = Math.max(s.t1 + 0.1, gN - 0.55);
        if (t >= h0 && t < gN) { const u = ease.inOutCubic((t - h0) / (gN - h0)); const a = paths[i](1), b = paths[i + 1](0); pos = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(Math.PI * u) * 60]; lift = Math.sin(Math.PI * u); const c = paths[i + 1](0), d = paths[i + 1](1); dir = [d[0] - c[0], d[1] - c[1]]; }
      }
    });
    return { pos, lift, rot: Math.atan2(dir[1], dir[0]) - Math.PI };
  }
  // preview arrow, the smoothed sheen behind the iron, and the wrinkles waiting in its path
  function strokeFX(ctx, t, s, path, color, wr = {}) {
    const g = s.t1 - s.travel;
    const pre = clamp((t - (g - 0.9)) / 0.25) * (1 - clamp((t - g) / 0.2));
    dotted(ctx, off(sample(path, 0, 1), 0, 75), color, pre * 0.9);
    const u = glideU(t, s);
    if (u > 0.01) { ctx.save(); ctx.globalAlpha = 0.55 * (1 - clamp((t - s.t1 - 0.4) / 0.8)); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 64; ctx.lineCap = 'round'; ctx.beginPath(); sample(path, 0, u).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore(); }
    s.clears.forEach((c, k) => {
      const uc = sineIO(clamp((c.t - g) / s.travel)), [x, y] = path(uc);
      wrinkle(ctx, x + (wr.dx || 0), y + (wr.dy || 0), wr.len || 56, (wr.rot || 1.3) + (k % 2 ? 0.25 : -0.25), wrAlpha(t, c.t));
      sparkle(ctx, x, y - 34, t, c.t, '#F7C531');
    });
  }

  // =============== scenes ===============
  function sceneHook(ctx, t) {
    G.bg(ctx, CREAM); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(240,124,79,0.35)', 'rgba(184,166,242,0.4)');
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 170, 250, 340, 56, 28, '#FFFFFF', 'rgba(43,43,51,0.15)', 2);
    text(ctx, 'STYLE · PART 2', CX, 289, { size: 28, weight: 800, color: INK }); ctx.restore();
    const [t1, t2, t3] = ev.titleWords;
    const l1 = 'How to iron a', s1 = fit(ctx, l1, SAFE.w - 40, 110);
    if (t >= t1) {
      const wA = G.measure(ctx, 'How to ', s1, F, 900), wFull = G.measure(ctx, l1, s1, F, 900), x0 = CX - wFull / 2;
      let k = stampK(t, t1); ctx.save(); ctx.translate(x0 + G.measure(ctx, 'How to', s1, F, 900) / 2, 440); ctx.scale(k, k); G.text(ctx, 'How to', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore();
      if (t >= t2) { const wv = wFull - wA; k = stampK(t, t2); ctx.save(); ctx.translate(x0 + wA + wv / 2 + 6, 440); ctx.scale(k, k); G.text(ctx, 'iron a', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore(); }
    }
    if (t >= t3) { const k = stampK(t, t3); ctx.save(); ctx.translate(CX, 590); ctx.scale(k, k); text(ctx, 'shirt', 0, 0, { size: fit(ctx, 'shirt', SAFE.w - 80, 170), color: '#E86A43' }); ctx.restore(); }
    if (t >= ev.pill) {
      const k = popK(t, ev.pill, 0.3);
      ctx.save(); ctx.translate(CX + 150, 655); ctx.rotate(-0.06); ctx.scale(k, k); rr(ctx, -150, -38, 300, 76, 38, INK);
      text(ctx, 'in 5 steps', 0, 14, { size: 38, weight: 800, color: '#FFFFFF' }); ctx.restore();
    }
    const sx = CX - 40, sy = 760, s = 0.78;
    const sh = Math.max(...ev.shake.map((e) => (t >= e ? Math.exp(-(t - e) * 7) : 0)));
    const rot = -0.05 + Math.sin((t - ev.shake[0]) * 40) * 0.05 * sh;
    shirt(ctx, sx, sy, s, { rot, sy: 1 - 0.05 * sh });
    const W8 = [[-90, 60, 0.4], [60, 40, -0.3], [-40, 180, 0.2], [90, 210, -0.5], [-100, 320, 0.1], [50, 350, 0.6], [-210, 150, 1.0], [210, 150, -1.0], [0, 270, 0.3]];
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot); W8.forEach(([px, py, r]) => wrinkle(ctx, px * s, py * s, 64, r, 1)); ctx.restore();
    if (t >= T(1)) claude(ctx, t, CX + 300, 1150, 0.55, 'worried');
    if (t >= T(1)) caption(ctx, ['Wrinkled?', ['Here is the fix', '#FFFFFF', INK]], t, T(1), 1250);
  }

  function stepFrame(ctx, t, st, body) {
    ctx.fillStyle = st.bg; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, st.bg2, 'rgba(255,255,255,0.35)');
    stepHeader(ctx, t, st);
    const done = card(ctx, t, st.t);
    ctx.save(); ctx.beginPath(); ctx.roundRect(CARD.x, CARD.y, CARD.w, CARD.h, 36); ctx.clip();
    body(CARD_C.x, CARD_C.y);
    ctx.restore();
    ['#F07C4F', '#F7D64A', '#9ED8B3'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(CARD.x + 40 + i * 30, CARD.y + 38, 9, 0, 7); ctx.fill(); });
    done();
    caption(ctx, st.cap, t, st.t + BEAT, CAP_Y);
  }

  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, cy) => {
      // the care label, first ("проверь ярлык")
      const lk = popK(t, st.t + 0.4, 0.3) * (1 - ease.inCubic(clamp((t - (st.m1 - 0.35)) / 0.3))), hl = 1;
      if (lk > 0.01) {
        ctx.save(); ctx.translate(ox + 200, cy - 40); ctx.rotate(0.06); ctx.scale(lk * (1 + 0.06 * hl * Math.max(0, 1 - clock.phase(t) * 4)), lk);
        rr(ctx, -110, -48, 220, 96, 16, '#FFFFFF', hl ? '#E86A43' : 'rgba(43,43,51,0.25)', hl ? 5 : 3);
        ctx.fillStyle = 'rgba(43,43,51,0.25)'; ctx.beginPath(); ctx.arc(-88, -26, 7, 0, 7); ctx.fill();
        iron(ctx, -30, 4, 0.3, 0); text(ctx, '•••', 55, 18, { size: 44, weight: 900, color: '#E86A43' });
        ctx.restore();
        text(ctx, 'label', ox + 200, cy - 125, { alpha: lk, size: 30, weight: 800, color: '#E86A43' });
      }
      const dx = ox - 160, dy = cy + 40, R = 150;
      const angs = [-2.4, -1.6, -0.75, 0.15];
      let idx = 0; ev.dialClicks.forEach((c, i) => { if (t >= c) idx = i + 1; });
      const lastC = idx ? ev.dialClicks[idx - 1] : 0;
      const ang = idx ? lerp(angs[idx - 1], angs[idx], ease.outBack(clamp((t - lastC) / 0.12), 2)) : angs[0];
      ctx.fillStyle = '#F4F1EC'; ctx.beginPath(); ctx.arc(dx, dy, R, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      ['OFF', '•', '••', '•••'].forEach((mk, i) => {
        const a = angs[i] - Math.PI / 2, mx = dx + Math.cos(a) * (R + 46), my = dy + Math.sin(a) * (R + 46) + 12;
        text(ctx, mk, mx, my, { size: i ? 44 : 26, weight: 900, color: i === idx ? '#E86A43' : 'rgba(43,43,51,0.45)' });
      });
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(ang);
      rr(ctx, -16, -R + 18, 32, R - 10, 16, INK); ctx.fillStyle = '#E86A43'; ctx.beginPath(); ctx.arc(0, -R + 40, 9, 0, 7); ctx.fill();
      ctx.restore();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(dx, dy, 22, 0, 7); ctx.fill();
      [['synthetic', 1], ['silk · wool', 2], ['cotton · linen', 3]].forEach(([lb, li], i) => {
        const y = cy - 125 + i * 92, on = idx === li;
        const k = on ? 1 + 0.08 * pulse(t, ev.dialClicks[li - 1], 8) : 1;
        const la = popK(t, st.m1 - 0.3 + i * 0.08, 0.3); if (la <= 0.01) return;
        ctx.save(); ctx.translate(ox + 200, y); ctx.scale(k * la, k * la);
        rr(ctx, -150, -40, 300, 72, 22, on ? '#FDE3D6' : '#F4F1EC', on ? '#E86A43' : null, 4);
        text(ctx, lb, 0, 9, { size: 34, weight: 800, color: on ? '#C8502B' : 'rgba(43,43,51,0.55)' });
        ctx.restore();
      });
      iron(ctx, ox + 230, CARD.y + CARD.h - 60, 0.55, 0);
      for (const e of ev.steam) steamPuff(ctx, ox + 180, CARD.y + CARD.h - 100, t, e);
    });
  }

  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, cy) => {
      const c0 = cy + 10;
      ctx.beginPath(); ctx.moveTo(ox - 340, c0 - 40); ctx.quadraticCurveTo(ox, c0 - 125, ox + 340, c0 - 40); ctx.lineTo(ox + 310, c0 + 80); ctx.quadraticCurveTo(ox, c0 + 15, ox - 310, c0 + 80); ctx.closePath();
      ctx.fillStyle = SHIRT; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.setLineDash([14, 12]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox - 300, c0 - 20); ctx.quadraticCurveTo(ox, c0 - 95, ox + 300, c0 - 20); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, 'inside', ox, c0 + 190, { size: 30, weight: 800, color: 'rgba(43,43,51,0.4)' });
      const wy = (x) => c0 + 15 - 60 * (1 - (x / 340) ** 2);
      const [s1, s2] = S.strokes.s2;
      const p1 = (u) => { const x = lerp(-290, -50, u); return [ox + x, wy(x)]; };
      const p2 = (u) => { const x = lerp(290, 50, u); return [ox + x, wy(x)]; };
      strokeFX(ctx, t, s1, p1, st.accent); strokeFX(ctx, t, s2, p2, st.accent);
      const I = ironState(t, [s1, s2], [p1, p2], [ox - 520, c0 + 200]);
      iron(ctx, I.pos[0], I.pos[1] - 6, 0.6, I.rot, I.lift);
      tag(ctx, I.pos, t < s1.t1 + 0.3 ? 'tip → center' : 'center ← tip', st.ink, 0, -105);
    });
  }

  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, cy) => {
      ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(ox - 350, cy - 125); ctx.lineTo(ox + 190, cy - 75); ctx.lineTo(ox + 190, cy + 85); ctx.lineTo(ox - 350, cy + 135); ctx.closePath();
      ctx.fillStyle = SHIRT; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      rr(ctx, ox + 190, cy - 85, 150, 180, 14, SHIRT_D, INK, 6);
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ox + 310, cy + 5, 11, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
      ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = st.accent; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ox - 340, cy + 115); ctx.lineTo(ox + 180, cy + 67); ctx.stroke(); ctx.restore();
      label(ctx, 'seam', ox - 90, cy + 175, st.ink);
      const [s1, s2] = S.strokes.s3;
      const p1 = (u) => [ox + lerp(310, 225, u), cy + 5];
      const p2 = (u) => [ox + lerp(150, -290, u), cy + lerp(10, 15, u)];
      strokeFX(ctx, t, s1, p1, st.accent, { len: 50 }); strokeFX(ctx, t, s2, p2, st.accent);
      const I = ironState(t, [s1, s2], [p1, p2], [ox + 560, cy + 220]);
      iron(ctx, I.pos[0], I.pos[1] - 6, 0.58, I.rot, I.lift);
      tag(ctx, I.pos, t < s1.t1 + 0.3 ? 'cuff' : '← seam', st.ink, 0, -125);
    });
  }

  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, cy) => {
      const s = 0.98, sx = ox, sy = CARD.y + 90;
      ctx.beginPath(); ctx.moveTo(ox - 370, sy + 250); ctx.quadraticCurveTo(ox - 300, sy + 150, ox - 120, sy + 150); ctx.lineTo(ox + 370, sy + 160); ctx.lineTo(ox + 370, sy + 340); ctx.lineTo(ox - 120, sy + 350); ctx.quadraticCurveTo(ox - 300, sy + 350, ox - 370, sy + 250);
      ctx.fillStyle = '#E9E4F5'; ctx.fill();
      shirt(ctx, sx, sy, s, { back: true });
      const [s1, s2] = S.strokes.s4;
      const p1 = (u) => sp(sx, sy, s, lerp(-150, 150, u), 45 + 18 * Math.sin(Math.PI * u));
      const p2 = (u) => sp(sx, sy, s, lerp(-20, 20, u), lerp(150, 390, u));
      strokeFX(ctx, t, s1, p1, st.accent, { rot: 0.4 }); strokeFX(ctx, t, s2, p2, st.accent, { rot: 0.1, dx: 0 });
      const I = ironState(t, [s1, s2], [p1, p2], [ox + 560, sy + 60]);
      iron(ctx, I.pos[0], I.pos[1], 0.55, I.rot, I.lift);
      tag(ctx, I.pos, t < s1.t1 + 0.3 ? 'shoulders' : 'back ↓', st.ink, 170, -40);
    });
  }

  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, cy) => {
      const s = 0.82, hy = CARD.y + 120;
      const fall = clamp((t - (ev.hangerLand - 0.6)) / 0.6);
      const land = t >= ev.hangerLand ? Math.exp(-(t - ev.hangerLand) * 9) : 0;
      const sy = lerp(CARD.y - 520, hy + 18, ease.inQuad(fall));
      const pre = clamp((t - st.t - 0.3) / 0.25) * (1 - clamp((t - (ev.hangerLand - 0.6)) / 0.2));
      dotted(ctx, [[ox + 260, CARD.y + 100], [ox + 260, CARD.y + 330]], st.accent, pre * 0.9);
      hanger(ctx, ox, hy, 1);
      shirt(ctx, ox, sy, s, { sy: 1 - 0.06 * land, sx: 1 + 0.04 * land });
      hanger(ctx, ox, hy, 1);
      if (t < ev.hangerLand) label(ctx, 'hang it ↓', ox + 210, CARD.y + 380, st.ink);
      const bk = t >= ev.button ? 1 + 0.6 * pulse(t, ev.button, 8) : 0;
      if (t > ev.hangerLand + 0.5 && t < ev.button) { // point at the top button
        const k = 0.5 + 0.5 * Math.max(0, 1 - clock.phase(t) * 3);
        ctx.save(); ctx.strokeStyle = '#E86A43'; ctx.lineWidth = 6; ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(ox, sy + 14 * s, 26, 0, 7); ctx.stroke(); ctx.restore();
        label(ctx, 'top button', ox + 190, sy + 10, '#E86A43');
      }
      if (bk) { ctx.fillStyle = '#E86A43'; ctx.beginPath(); ctx.arc(ox, sy + 14 * s, 10 * bk, 0, 7); ctx.fill(); }
      if (t >= ev.button) {
        check(ctx, ox + 120, hy + 30, 34, '#3DA36B', popK(t, ev.button, 0.25));
        for (let i = 0; i < 3; i++) sparkle(ctx, ox + [-180, 190, -120][i], hy + [150, 260, 380][i], t, ev.button + 0.25 + i * BEAT / 2, '#F7C531');
      }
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
      tie(ctx, cx, lerp(-400, hy + 32, ease.inQuad(tf)), 0.85, land * 0.08);
    }
    if (t >= ev.tieLand) {
      [['shirt', BEAT], ['tie', BEAT * 2]].forEach(([w, d], i) => {
        const b = popK(t, ev.tieLand + d, 0.3);
        ctx.save(); ctx.translate(cx + 320, hy + 190 + i * 110); ctx.rotate(i ? -0.04 : 0.05); ctx.scale(b, b);
        rr(ctx, -125, -40, 250, 80, 20, '#FFFFFF', 'rgba(43,43,51,0.12)', 2); check(ctx, -85, 0, 22); text(ctx, w, 20, 11, { size: 32, weight: 800 }); ctx.restore();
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

  // ---------- the progress bar: S.STAGES (Старт → … → Готово) ----------
  const DONE = S.STAGES.length;
  const BAR_Y = 1400;
  function stageAt(t) {
    if (t < T(2)) return { i: 0, t0: 0 };
    if (t >= S.S.outro[0]) return { i: DONE, t0: S.S.outro[0] };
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
      const done = k < cur || cur === DONE, active = k === cur && cur < DONE;
      if (done) check(ctx, x, y, 21, '#3DA36B', k === cur - 1 || cur === DONE ? popK(t, t0 + (cur === DONE ? k * 0.08 : 0), 0.3) : 1);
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
