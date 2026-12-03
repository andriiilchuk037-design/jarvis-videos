// THE FILM — "Как завязать галстук". Every visual is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { BEAT, ev, clock, T } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = S.SAFE;
  const CX = SAFE.x + SAFE.w / 2;
  const INK = '#2B2B33', CREAM = '#F6EFE6', SHIRT = '#DCE9FF', SHIRT_D = '#B9CDEE', WRINKLE = '#7F97C2';
  const F = 'Rubik';
  let VO = null;
  const CARD = { x: CX - 390, y: 560, w: 780, h: 600 };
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
    ctx.save(); ctx.translate(CARD_C.x, CARD_C.y); ctx.scale(k, k); ctx.translate(-CARD_C.x, -CARD_C.y);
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
    text(ctx, st.n, CX, 300, { size: 40, weight: 800, color: st.ink, alpha: 0.7 * clamp((t - st.t) / 0.15) });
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

  // =============== tie drawing ===============
  const TIE = '#E0574A', TIE_D = '#B8402F';
  // a fabric strip along pts (width w) ending in a pointed tip
  function strip(ctx, pts, w, color, { dashed = false, alpha = 1, tip = true } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    if (dashed) ctx.setLineDash([18, 14]);
    const path = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
    path(); ctx.strokeStyle = INK; ctx.lineWidth = w + 10; ctx.stroke();
    path(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
    ctx.setLineDash([]);
    if (tip && pts.length > 1) {
      const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1];
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, dx = (x2 - x1) / L, dy = (y2 - y1) / L, px = -dy, py = dx;
      ctx.beginPath(); ctx.moveTo(x2 + px * w / 2, y2 + py * w / 2); ctx.lineTo(x2 + dx * w * 0.55, y2 + dy * w * 0.55); ctx.lineTo(x2 - px * w / 2, y2 - py * w / 2); ctx.closePath();
      ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = color; ctx.fillRect(x2 - Math.abs(px) * w / 2 - 1, y2 - 4, 0, 0);
    }
    ctx.restore();
  }
  // the finished tie: knot at knotY, tip at tipY
  function tieFront(ctx, x, knotY, tipY, k = 1, tight = 0) {
    const kw = 74 - tight * 10, kb = 50 - tight * 6;
    ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x - kb / 2, knotY + 56); ctx.lineTo(x + kb / 2, knotY + 56); ctx.lineTo(x + 52, tipY - 56); ctx.lineTo(x, tipY); ctx.lineTo(x - 52, tipY - 56); ctx.closePath();
    ctx.fillStyle = TIE; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 12;
    for (let yy = knotY + 110; yy < tipY; yy += 70) { ctx.beginPath(); ctx.moveTo(x - 60, yy + 25); ctx.lineTo(x + 60, yy - 25); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.translate(x, knotY + 28); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-kw / 2, -28); ctx.lineTo(kw / 2, -28); ctx.lineTo(kb / 2, 28); ctx.lineTo(-kb / 2, 28); ctx.closePath();
    ctx.fillStyle = TIE_D; ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  function arrow(ctx, pts, color, alpha = 1) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.setLineDash([2, 16]); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
    const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1], a = Math.atan2(y2 - y1, x2 - x1);
    ctx.translate(x2, y2); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-14, -13); ctx.lineTo(-14, 13); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // keyframed point: keys [[t, [x, y]], ...] with a springy ease between them
  function kp(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const u = ease.outBack(clamp((t - keys[i - 1][0]) / Math.min(0.28, keys[i][0] - keys[i - 1][0])), 1.4); return [lerp(keys[i - 1][1][0], keys[i][1][0], u), lerp(keys[i - 1][1][1], keys[i][1][1], u)]; }
    return keys[keys.length - 1][1];
  }
  // shirt front cropped in the card: collar at (ox, y0)
  const SH_S = 1.3;
  function cardShirt(ctx, ox, y0) { shirt(ctx, ox, y0 - 10, SH_S, { noWings: true }); }

  // =============== scenes ===============
  function sceneHook(ctx, t) {
    G.bg(ctx, CREAM); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(240,124,79,0.35)', 'rgba(184,166,242,0.4)');
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 170, 250, 340, 56, 28, '#FFFFFF', 'rgba(43,43,51,0.15)', 2);
    text(ctx, 'СТИЛЬ · ЧАСТЬ 1', CX, 289, { size: 28, weight: 800, color: INK }); ctx.restore();
    const [t1, t2, t3] = ev.titleWords;
    const l1 = 'Как завязать', s1 = fit(ctx, l1, SAFE.w - 40, 110);
    if (t >= t1) {
      const wA = G.measure(ctx, 'Как ', s1, F, 900), wFull = G.measure(ctx, l1, s1, F, 900), x0 = CX - wFull / 2;
      let k = stampK(t, t1); ctx.save(); ctx.translate(x0 + G.measure(ctx, 'Как', s1, F, 900) / 2, 440); ctx.scale(k, k); G.text(ctx, 'Как', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore();
      if (t >= t2) { const wv = wFull - wA; k = stampK(t, t2); ctx.save(); ctx.translate(x0 + wA + wv / 2 + 6, 440); ctx.scale(k, k); G.text(ctx, 'завязать', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore(); }
    }
    if (t >= t3) { const k = stampK(t, t3); ctx.save(); ctx.translate(CX, 590); ctx.scale(k, k); text(ctx, 'галстук', 0, 0, { size: fit(ctx, 'галстук', SAFE.w - 80, 170), color: '#E86A43' }); ctx.restore(); }
    if (t >= ev.pill) {
      const k = popK(t, ev.pill, 0.3);
      ctx.save(); ctx.translate(CX + 150, 655); ctx.rotate(-0.06); ctx.scale(k, k); rr(ctx, -150, -38, 300, 76, 38, INK);
      text(ctx, 'за 5 шагов', 0, 14, { size: 38, weight: 800, color: '#FFFFFF' }); ctx.restore();
    }
    // a shirt with a loose, swinging tie
    const sx = CX - 40, sy = 790, s = 0.85;
    const sw = Math.max(...ev.shake.map((e) => (t >= e ? Math.exp(-(t - e) * 4) : 0)));
    const swing = Math.sin((t - ev.shake[0]) * 9) * 0.16 * sw;
    shirt(ctx, sx, sy, s, { noWings: true });
    ctx.save(); ctx.translate(sx, sy + 8); ctx.rotate(swing);
    strip(ctx, [[-22, 0], [-26, 180]], 30, TIE_D); strip(ctx, [[24, 0], [30, 300]], 46, TIE);
    ctx.restore();
    wings(ctx, sx, sy, s);
    if (t >= T(1)) claude(ctx, t, CX + 300, 1240, 0.55, 'worried');
    if (t >= T(1)) caption(ctx, ['Сложно?', ['Сейчас покажу', '#FFFFFF', INK]], t, T(1), 1330);
  }

  function stepBg(ctx, t, st) {
    ctx.fillStyle = st.bg; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, st.bg2, 'rgba(255,255,255,0.35)');
  }
  function stepFrame(ctx, t, st, body) {
    stepBg(ctx, t, st); stepHeader(ctx, t, st);
    const done = card(ctx, t, st.t);
    const ox = CARD_C.x, y0 = CARD.y + 120;
    ctx.save(); ctx.beginPath(); ctx.roundRect(CARD.x, CARD.y, CARD.w, CARD.h, 36); ctx.clip();
    cardShirt(ctx, ox, y0);
    body(ox, y0);
    ctx.restore();
    // window dots stay on top of the shirt
    ['#F07C4F', '#F7D64A', '#9ED8B3'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(CARD.x + 40 + i * 30, CARD.y + 38, 9, 0, 7); ctx.fill(); });
    done();
    caption(ctx, st.cap, t, st.t + BEAT, 1300);
  }
  const label = (ctx, str, x, y, color) => { rr(ctx, x - G.measure(ctx, str, 30, F, 800) / 2 - 16, y - 32, G.measure(ctx, str, 30, F, 800) + 32, 46, 14, '#FFFFFF', color, 3); text(ctx, str, x, y, { size: 30, weight: 800, color }); };

  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const nTip = y0 + 250, wTip = y0 + 430;
      strip(ctx, [[ox - 26, y0], [ox - 30, nTip]], 30, TIE_D);
      strip(ctx, [[ox + 28, y0], [ox + 40, wTip]], 46, TIE);
      wings(ctx, ox, y0 - 10, SH_S);
      // the ruler between the two tips grows tick by tick
      const M = S.moves.s1; let g = 0; M.forEach((w, i) => { if (t >= w.t) g = lerp(i / 3, (i + 1) / 3, ease.outBack(clamp((t - w.t) / 0.15), 2)); });
      if (g > 0) {
        const rx = ox + 130, ya = nTip + 20, yb = lerp(ya, wTip + 20, g);
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(rx - 18, ya); ctx.lineTo(rx + 18, ya); ctx.moveTo(rx, ya); ctx.lineTo(rx, yb); ctx.moveTo(rx - 18, yb); ctx.lineTo(rx + 18, yb); ctx.stroke();
        ctx.setLineDash([6, 10]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox - 10, ya); ctx.lineTo(rx - 22, ya); ctx.moveTo(ox + 70, yb); ctx.lineTo(rx - 22, yb); ctx.stroke(); ctx.setLineDash([]);
      }
      if (t >= ev.cm30) { const k = stampK(t, ev.cm30); ctx.save(); ctx.translate(ox + 250, (nTip + wTip) / 2 + 40); ctx.scale(k, k); rr(ctx, -95, -42, 190, 76, 24, '#E86A43'); text(ctx, '≈ 30 см', 0, 12, { size: 38, weight: 900, color: '#FFFFFF' }); ctx.restore(); }
      label(ctx, 'узкий', ox - 150, nTip + 10, '#B8402F');
      label(ctx, 'широкий', ox + 190, y0 + 200, '#E0574A');
      ctx.save(); ctx.strokeStyle = '#E0574A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ox + 120, y0 + 195); ctx.lineTo(ox + 70, y0 + 215); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ox - 90, nTip); ctx.lineTo(ox - 52, nTip - 10); ctx.strokeStyle = '#B8402F'; ctx.stroke(); ctx.restore();
    });
  }

  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const M = S.moves.s2;
      const E = kp(t, [[st.t, [ox + 40, y0 + 430]], [M[0].t, [ox - 150, y0 + 330]], [M[1].t, [ox - 190, y0 + 250]], [M[2].t, [ox + 60, y0 + 230]], [M[3].t, [ox + 190, y0 + 250]]]);
      const C = kp(t, [[st.t, [ox + 34, y0 + 215]], [M[0].t, [ox + 5, y0 + 170]]]);
      const behind = t >= M[2].t - 0.05;
      strip(ctx, [[ox - 26, y0], [ox - 30, y0 + 250]], 30, TIE_D);
      if (behind) { strip(ctx, [[ox + 28, y0], C, [ox - 160, y0 + 245]], 46, TIE, { tip: false }); strip(ctx, [[ox - 160, y0 + 245], E], 46, TIE, { dashed: true, alpha: 0.75 }); }
      else strip(ctx, [[ox + 28, y0], C, E], 46, TIE);
      wings(ctx, ox, y0 - 10, SH_S);
      arrow(ctx, [[ox + 140, y0 + 420], [ox - 60, y0 + 380], [ox - 200, y0 + 300]], st.accent, (1 - clamp((t - M[0].t) / 0.3)) * clamp((t - st.t - 0.15) / 0.2));
      arrow(ctx, [[ox - 240, y0 + 300], [ox - 60, y0 + 330], [ox + 200, y0 + 310]], st.accent, t > M[1].t + 0.2 && t < M[3].t + 0.2 ? 0.8 : 0);
      if (behind) label(ctx, 'сзади', ox + 230, y0 + 330, st.ink);
      M.forEach((w) => sparkle(ctx, E[0], E[1] - 40, t, w.t, '#F7C531'));
    });
  }

  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const M = S.moves.s3;
      const E = kp(t, [[st.t, [ox + 190, y0 + 250]], [M[0].t, [ox - 170, y0 + 215]], [M[1].t, [ox - 20, y0 - 70]], [M[2].t, [ox + 10, y0 + 60]]]);
      strip(ctx, [[ox - 26, y0], [ox - 30, y0 + 250]], 30, TIE_D);
      // the wrap around the narrow end (a band across the front)
      strip(ctx, [[ox + 28, y0], [ox + 5, y0 + 170], [ox - 120, y0 + 220]], 46, TIE, { tip: false });
      const up = t >= M[1].t - 0.05, tucked = t >= M[2].t - 0.05;
      strip(ctx, [[ox + 150, y0 + 210], [ox - 60, y0 + 200], E], 46, TIE, { dashed: tucked, alpha: tucked ? 0.75 : 1 });
      wings(ctx, ox, y0 - 10, SH_S);
      if (tucked) { ctx.save(); ctx.globalAlpha = 0.9; ctx.strokeStyle = st.accent; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(ox, y0 + 20, 70, 34, 0, 0, 7); ctx.stroke(); ctx.restore(); label(ctx, 'петля', ox + 170, y0 + 20, st.ink); }
      arrow(ctx, [[ox - 200, y0 + 160], [ox - 140, y0 + 20], [ox - 40, y0 - 90]], st.accent, t > M[0].t + 0.1 && !up ? 0.85 : 0);
      M.forEach((w) => sparkle(ctx, E[0], E[1] - 40, t, w.t, '#F7C531'));
    });
  }

  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const M = S.moves.s4;
      let tip = y0 + 150; M.slice(0, 3).forEach((w, i) => { if (t >= w.t) tip = lerp([y0 + 150, y0 + 260, y0 + 350][i], [y0 + 260, y0 + 350, y0 + 440][i], ease.outBack(clamp((t - w.t) / 0.2), 1.6)); });
      const kk = t >= M[3].t ? 1 + 0.25 * pulse(t, M[3].t, 9) : 0.92;
      tieFront(ctx, ox, y0 + 140, Math.max(tip, y0 + 230), kk);
      wings(ctx, ox, y0 - 10, SH_S);
      arrow(ctx, [[ox + 120, y0 + 140], [ox + 120, y0 + 300], [ox + 120, y0 + 420]], st.accent, t < M[2].t + 0.2 ? clamp((t - st.t - 0.15) / 0.2) * 0.85 : 0);
      if (t >= M[3].t) { sparkle(ctx, ox - 80, y0 + 150, t, M[3].t, '#F7C531'); sparkle(ctx, ox + 80, y0 + 190, t, M[3].t + 0.1, '#F7C531'); label(ctx, 'узел', ox - 180, y0 + 175, st.ink); }
    });
  }

  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const M = S.moves.s5;
      let ky = y0 + 140; M.forEach((w, i) => { if (t >= w.t) ky = lerp([y0 + 140, y0 + 95, y0 + 55][i], [y0 + 95, y0 + 55, y0 + 25][i], ease.outBack(clamp((t - w.t) / 0.2), 1.8)); });
      const beltY = y0 + 450;
      ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ox - 300, beltY); ctx.lineTo(ox + 300, beltY); ctx.stroke(); ctx.restore();
      label(ctx, 'ремень', ox + 230, beltY - 22, INK);
      tieFront(ctx, ox, ky, beltY - 4, 1, clamp((y0 + 140 - ky) / 115));
      wings(ctx, ox, y0 - 10, SH_S);
      arrow(ctx, [[ox - 120, y0 + 260], [ox - 120, y0 + 140], [ox - 120, y0 + 40]], st.accent, t < M[2].t + 0.2 ? clamp((t - st.t - 0.15) / 0.2) * 0.85 : 0);
      if (t >= ev.belt) { check(ctx, ox + 120, beltY - 70, 34, '#3DA36B', popK(t, ev.belt, 0.25)); sparkle(ctx, ox - 90, y0 + 60, t, ev.belt + 0.2, '#F7C531'); }
    });
  }

  function sceneOutro(ctx, t) {
    const t0 = S.S.outro[0];
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(247,214,74,0.45)', 'rgba(158,216,179,0.45)');
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); text(ctx, 'Готово!', 0, 0, { size: 140, color: '#E86A43' }); ctx.restore();
    const cx = CX - 70, hy = 560, s = 0.9;
    hanger(ctx, cx, hy, 1.1); shirt(ctx, cx, hy + 16, s); hanger(ctx, cx, hy, 1.1);
    const tf = clamp((t - (ev.tieLand - 0.45)) / 0.45);
    if (tf > 0) {
      const land = t >= ev.tieLand ? Math.exp(-(t - ev.tieLand) * 8) * Math.sin((t - ev.tieLand) * 30) : 0;
      tie(ctx, cx, lerp(-400, hy + 34, ease.inQuad(tf)), 0.9, land * 0.08);
    }
    if (t >= ev.tieLand) {
      [['узел', BEAT], ['длина', BEAT * 2]].forEach(([w, d], i) => {
        const b = popK(t, ev.tieLand + d, 0.3);
        ctx.save(); ctx.translate(cx + 320, hy + 200 + i * 110); ctx.rotate(i ? -0.04 : 0.05); ctx.scale(b, b);
        rr(ctx, -110, -40, 220, 80, 20, '#FFFFFF', 'rgba(43,43,51,0.12)', 2); check(ctx, -70, 0, 22); text(ctx, w, 20, 11, { size: 32, weight: 800 }); ctx.restore();
      });
    }
    const by = 1150, sub = t >= ev.subscribe;
    const bk = sub ? 1 + 0.12 * pulse(t, ev.subscribe, 10) : 1 - 0.06 * clamp(1 - Math.abs(t - ev.subscribe + 0.06) / 0.06);
    ctx.save(); ctx.translate(CX, by); ctx.scale(bk, bk);
    rr(ctx, -250, -50, 500, 100, 50, sub ? '#3DA36B' : INK);
    if (sub) check(ctx, -185, 0, 26, '#FFFFFF', 1, '#3DA36B');
    text(ctx, sub ? 'Вы подписаны' : 'Подписаться', sub ? 30 : 0, 15, { size: 42, weight: 800, color: '#FFFFFF' });
    ctx.restore();
    const ca = clamp((t - (ev.subscribe - 0.8)) / 0.6);
    if (ca > 0) {
      const [cx0, cy0] = [CX + 330, by + 260], [cx1, cy1] = [CX + 120, by + 20];
      const x = lerp(cx0, cx1, ease.outCubic(ca)), y = lerp(cy0, cy1, ease.outCubic(ca));
      ctx.save(); ctx.translate(x, y); ctx.scale(1.4, 1.4); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 36); ctx.lineTo(9, 27); ctx.lineTo(16, 42); ctx.lineTo(22, 39); ctx.lineTo(15, 25); ctx.lineTo(27, 25); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    claude(ctx, t, CX - 320, by + 60, 0.5, t >= ev.subscribe ? 'cheer' : 'happy');
    text(ctx, 'дальше — как погладить рубашку', CX, by + 140, { size: 36, weight: 800, color: 'rgba(43,43,51,0.6)', alpha: clamp((t - ev.subscribe - 0.3) / 0.4) });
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
      if (t < T(2)) return sceneHook(ctx, t);
      if (t >= S.S.outro[0]) return sceneOutro(ctx, t);
      const i = Math.min(4, Math.floor((t - T(2)) / (2 * clock.BAR || 4)));
      const st = S.steps.filter((x) => x.t <= t).pop();
      [scene1, scene2, scene3, scene4, scene5][S.steps.indexOf(st)](ctx, t, st);
    },
    post: { paper: 0, vignette: 0.08, grain: 0.02 },
    fadeOut: 0.8,
  });
})();
