// THE FILM — "How to Change a Light Bulb Safely". Every visual is a pure function of t.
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

  // =============== the lamp kit ===============
  function glow(ctx, x, y, r, a, c = '255,214,90') {
    if (a <= 0.01) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${c},${0.75 * a})`); g.addColorStop(0.45, `rgba(${c},${0.3 * a})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function rays(ctx, x, y, r, a, t) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#F7B32B'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const ang = i * Math.PI / 5 + t * 0.4; const r0 = r + 6 * Math.sin(t * 6 + i); ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0); ctx.lineTo(x + Math.cos(ang) * (r0 + 38), y + Math.sin(ang) * (r0 + 38)); ctx.stroke(); }
    ctx.restore();
  }
  // a light bulb hanging base-up; (x, y) = top of the screw base; turn = turns (thread phase)
  function bulb(ctx, x, y, s, { lit = 0, hot = 0, dead = false, turn = 0, isNew = false } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const cy = 46 + 78; // glass centre
    // glass
    ctx.beginPath(); ctx.moveTo(-26, 46); ctx.bezierCurveTo(-26, 70, -70, 80, -70, cy); ctx.arc(0, cy, 70, Math.PI, 0, true); ctx.bezierCurveTo(70, 80, 26, 70, 26, 46); ctx.closePath();
    const col = lit > 0 ? `rgb(${Math.round(lerp(236, 255, lit))},${Math.round(lerp(240, 240, lit))},${Math.round(lerp(244, 170, lit))})` : '#ECF0F4';
    ctx.fillStyle = hot > 0 ? `rgb(255,${Math.round(lerp(240, 178, hot))},${Math.round(lerp(244, 122, hot))})` : col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6 / s; ctx.stroke();
    if (dead) { ctx.fillStyle = 'rgba(70,70,80,0.25)'; ctx.beginPath(); ctx.ellipse(-8, cy - 30, 26, 14, 0.3, 0, 7); ctx.fill(); }
    // filament
    ctx.strokeStyle = lit > 0.3 ? '#FF8A1C' : hot > 0.3 ? '#E8602C' : '#8C95A1'; ctx.lineWidth = 4 / s;
    ctx.beginPath(); ctx.moveTo(-10, 46); ctx.lineTo(-14, cy - 8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, 46); ctx.lineTo(14, cy - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, cy - 8); for (let i = 1; i <= 6; i++) ctx.lineTo(-14 + i * 28 / 6, cy - 8 + (i % 2 ? -9 : 0)); ctx.stroke();
    if (dead) { ctx.strokeStyle = '#8C95A1'; ctx.beginPath(); ctx.moveTo(14, cy - 8); ctx.lineTo(20, cy + 4); ctx.stroke(); }
    // highlight: slides around as the bulb turns
    const hx = -36 + 22 * Math.sin(turn * Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 9 / s; ctx.beginPath(); ctx.arc(0, cy, 50, Math.PI * 0.95 + 0.25 * Math.sin(turn * Math.PI * 2), Math.PI * 1.25 + 0.25 * Math.sin(turn * Math.PI * 2)); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(hx, cy + 22, 6, 0, 7); ctx.fill();
    // screw base with moving threads
    ctx.save(); ctx.beginPath(); ctx.rect(-26, 0, 52, 48); ctx.clip();
    ctx.fillStyle = METAL; ctx.fillRect(-26, 0, 52, 48);
    ctx.strokeStyle = METAL_D; ctx.lineWidth = 5 / s; const ph = ((turn % 1) + 1) % 1 * 12;
    for (let k = -2; k < 7; k++) { const yy = k * 12 + ph; ctx.beginPath(); ctx.moveTo(-26, yy); ctx.lineTo(26, yy - 7); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 6 / s; ctx.strokeRect(-26, 0, 52, 48);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-12, -10, 24, 12, 4); ctx.fill(); // contact
    if (isNew) { ctx.fillStyle = GREEN; ctx.beginPath(); ctx.roundRect(-30, cy + 30, 60, 26, 8); ctx.fill(); G.text(ctx, 'LED', 0, cy + 51, { size: 20, fam: F, weight: 900, color: '#FFFFFF', align: 'center', boil: 0 }); }
    ctx.restore();
  }
  // ceiling pendant: cord from yTop, socket at yS (bulb attaches at yS + 40), optional shade
  function pendant(ctx, x, yTop, yS, s = 1, shade = true) {
    ctx.save(); ctx.lineJoin = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yS); ctx.stroke();
    ctx.translate(x, yS); ctx.scale(s, s);
    if (shade) { ctx.beginPath(); ctx.moveTo(-34, -6); ctx.lineTo(34, -6); ctx.lineTo(120, 70); ctx.lineTo(-120, 70); ctx.closePath(); ctx.fillStyle = '#2F6F9A'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6 / s; ctx.stroke(); }
    rr(ctx, -32, -6, 64, 46, 8, '#3A3F4A', INK, 6 / s);
    ctx.restore();
  }
  function shadeFront(ctx, x, yS, s = 1) { ctx.save(); ctx.translate(x, yS); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-34, -6); ctx.lineTo(34, -6); ctx.lineTo(120, 70); ctx.lineTo(-120, 70); ctx.closePath(); ctx.fillStyle = '#2F6F9A'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6 / s; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(-20, 4); ctx.lineTo(-4, 4); ctx.lineTo(-70, 62); ctx.lineTo(-95, 62); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // big close-up socket (bulb base hides inside it); bottom edge at yB
  function socketBig(ctx, x, yTop, yB, s = 1) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yB - 90 * s); ctx.stroke();
    rr(ctx, x - 50 * s, yB - 100 * s, 100 * s, 100 * s, 12 * s, '#3A3F4A', INK, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x - 36 * s, yB - 92 * s, 14 * s, 84 * s);
    ctx.restore();
  }
  function wallSwitch(ctx, x, y, s, on) { // on 0..1
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(ctx, -70, -100, 140, 200, 22, '#FFFFFF', INK, 6 / s);
    rr(ctx, -34, -64, 68, 128, 12, '#E9E4DC', INK, 5 / s);
    const ty = lerp(28, -28, on);
    rr(ctx, -26, ty - 30, 52, 60, 10, on > 0.5 ? '#F7D64A' : '#FFFFFF', INK, 5 / s);
    G.text(ctx, 'ON', 0, -78, { size: 20, fam: F, weight: 900, color: on > 0.5 ? INK : 'rgba(43,43,51,0.35)', align: 'center', boil: 0 });
    G.text(ctx, 'OFF', 0, 94, { size: 20, fam: F, weight: 900, color: on < 0.5 ? INK : 'rgba(43,43,51,0.35)', align: 'center', boil: 0 });
    ctx.restore();
  }
  function outlet(ctx, x, y) {
    rr(ctx, x - 60, y - 75, 120, 150, 20, '#FFFFFF', INK, 6);
    ctx.fillStyle = INK; for (const d of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + d * 20 - 6, y - 14, 12, 28, 5); ctx.fill(); }
  }
  function plug(ctx, P, rot, cordTo) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(P[0] + 40, P[1]); ctx.bezierCurveTo(P[0] + 140, P[1] + 10, cordTo[0] - 40, cordTo[1] + 120, cordTo[0], cordTo[1]); ctx.stroke();
    ctx.translate(P[0], P[1]); ctx.rotate(rot);
    ctx.fillStyle = METAL; ctx.fillRect(-34, -18, 16, 8); ctx.fillRect(-34, 10, 16, 8);
    rr(ctx, -20, -34, 66, 68, 14, '#F07C4F', INK, 6);
    ctx.restore();
  }
  function clockFace(ctx, x, y, r, mins) {
    ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    if (mins > 0) { ctx.fillStyle = 'rgba(122,98,224,0.3)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 8, -Math.PI / 2, -Math.PI / 2 + (mins / 60) * Math.PI * 2); ctx.closePath(); ctx.fill(); }
    ctx.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6)); ctx.lineTo(x + Math.cos(a) * (r - 16), y + Math.sin(a) * (r - 16)); ctx.stroke(); }
    const a = -Math.PI / 2 + (mins / 60) * Math.PI * 2; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 20), y + Math.sin(a) * (r - 20)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.45); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); ctx.restore();
  }
  function stool(ctx, x, yFloor, s = 1) {
    ctx.save(); ctx.translate(x, yFloor); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6 / s;
    const WOOD = '#C98B4E', WOOD_D = '#A26A35';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 70, -150); ctx.lineTo(d * 100, 0); ctx.lineTo(d * 78, 0); ctx.lineTo(d * 52, -150); ctx.closePath(); ctx.fillStyle = WOOD_D; ctx.fill(); ctx.stroke(); }
    rr(ctx, -90, -84, 180, 18, 6, WOOD_D, INK, 6 / s);
    rr(ctx, -120, -178, 240, 32, 10, WOOD, INK, 6 / s);
    ctx.restore();
  }
  function chair(ctx, x, yFloor, s, wob) {
    ctx.save(); ctx.translate(x - 80 * s, yFloor); ctx.rotate(wob); ctx.translate(80 * s, 0); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 6 / s; ctx.lineJoin = 'round';
    const C = '#9AA3AD';
    ctx.fillStyle = C; ctx.beginPath(); ctx.roundRect(-70, -320, 22, 200, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-70, -320, 120, 26, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-80, -140, 160, 24, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-70, -116); ctx.lineTo(-76, 0); ctx.moveTo(60, -116); ctx.lineTo(74, 0); ctx.moveTo(-40, -116); ctx.lineTo(-30, -20); ctx.stroke();
    ctx.restore();
  }
  function noSign(ctx, x, y, r, k) {
    if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.7); ctx.lineTo(r * 0.7, r * 0.7); ctx.stroke(); ctx.restore();
  }
  function heatWaves(ctx, x, y, a, t) {
    if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#E8602C'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const d of [-1, 0, 1]) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const yy = y - i * 8 - (t * 60) % 16; const xx = x + d * 60 + Math.sin(i * 0.9 + t * 5) * 9; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore();
  }
  // curved turn arrow around a bulb: dir -1 = left (counter-clockwise when seen from below), +1 = right
  function turnArrow(ctx, x, y, r, dir, alpha, color) {
    if (alpha <= 0.01) return;
    const a0 = Math.PI * 0.15, a1 = Math.PI * 0.85; const pts = Array.from({ length: 20 }, (_, i) => { const a = lerp(dir < 0 ? a0 : a1, dir < 0 ? a1 : a0, i / 19); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.42]; });
    dotted(ctx, pts, color, alpha);
  }

  // =============== scenes ===============
  function sceneHook(ctx, t) {
    G.bg(ctx, CREAM); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(247,214,74,0.4)', 'rgba(184,166,242,0.4)');
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 160, 250, 320, 56, 28, '#FFFFFF', 'rgba(43,43,51,0.15)', 2);
    text(ctx, 'HOME · PART 1', CX, 289, { size: 28, weight: 800, color: INK }); ctx.restore();
    const [t1, t2, t3] = ev.titleWords;
    const l1 = 'How to change a', s1 = fit(ctx, l1, SAFE.w - 40, 104);
    if (t >= t1) {
      const wA = G.measure(ctx, 'How to ', s1, F, 900), wFull = G.measure(ctx, l1, s1, F, 900), x0 = CX - wFull / 2;
      let k = stampK(t, t1); ctx.save(); ctx.translate(x0 + G.measure(ctx, 'How to', s1, F, 900) / 2, 440); ctx.scale(k, k); G.text(ctx, 'How to', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore();
      if (t >= t2) { const wv = wFull - wA; k = stampK(t, t2); ctx.save(); ctx.translate(x0 + wA + wv / 2 + 6, 440); ctx.scale(k, k); G.text(ctx, 'change a', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore(); }
    }
    if (t >= t3) { const k = stampK(t, t3); ctx.save(); ctx.translate(CX, 590); ctx.scale(k, k); text(ctx, 'bulb', 0, 0, { size: 170, color: '#E86A43' }); ctx.restore(); }
    if (t >= ev.pill) {
      const k = popK(t, ev.pill, 0.3);
      ctx.save(); ctx.translate(CX + 190, 655); ctx.rotate(-0.06); ctx.scale(k, k); rr(ctx, -150, -38, 300, 76, 38, INK);
      text(ctx, 'in 6 steps', 0, 14, { size: 38, weight: 800, color: '#FFFFFF' }); ctx.restore();
    }
    const lx = CX - 60, yS = 830;
    const fl = Math.max(0, ...ev.shake.map((e) => (t >= e && t < e + 0.5 ? (Math.sin((t - e) * 60) > 0 ? 1 - (t - e) / 0.5 : 0) : 0)));
    glow(ctx, lx, yS + 160, 260, fl);
    pendant(ctx, lx, 690, yS, 1.1, false); bulb(ctx, lx, yS + 44, 1.1, { lit: fl, dead: fl < 0.1 }); shadeFront(ctx, lx, yS, 1.1);
    if (t >= T(1)) claude(ctx, t, CX + 290, 1150, 0.55, 'worried');
    if (t >= T(1)) caption(ctx, ['Bulb out?', ['Fix it safely', '#FFFFFF', INK]], t, T(1), 1250);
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

  // 01 — the switch flips off (m1), the lamp plug comes out (m2)
  function scene1(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const lx = ox + 150, yS = y0 - 10;
      const on = 1 - moveU(t, st.m1);
      const lit = t < st.m1 ? 1 : 0;
      glow(ctx, lx, yS + 160, 240, lit);
      pendant(ctx, lx, CARD.y, yS, 0.9); bulb(ctx, lx, yS + 38, 0.9, { lit }); shadeFront(ctx, lx, yS, 0.9);
      const sx = ox - 200, sy = y0 + 160;
      wallSwitch(ctx, sx, sy, 1, on);
      dotted(ctx, [[sx + 100, sy - 50], [sx + 100, sy + 50]], INK, preA(t, st.m1) * 0.9);
      popLabel(ctx, t, st.m1, 'OFF', sx, sy - 150, INK);
      sparkle(ctx, sx + 60, sy - 40, t, st.m1);
      // the plug: slides out of the outlet on m2
      const O = [ox + 120, y0 + 390];
      outlet(ctx, O[0], O[1]);
      const mv = { t1: st.m2, P0: [O[0] + 26, O[1]], C: [O[0] + 120, O[1] - 60], P1: [O[0] + 220, O[1] - 20] };
      const u = moveU(t, st.m2), P = bez(mv.P0, mv.C, mv.P1, u);
      plug(ctx, P, -0.25 * u, [CARD.x + CARD.w + 20, y0 + 300]);
      guide(ctx, t, mv, INK);
      if (t >= st.m2) tag(ctx, P, 'unplug', INK, -40, 110);
      sparkle(ctx, P[0], P[1] - 50, t, st.m2);
    });
  }

  // 02 — wait: the clock runs to 5 min (m1), the hot glow fades to cool (m2)
  function scene2(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const bx = ox - 110, yS = y0 - 20;
      const hot = 1 - moveU(t, st.m2);
      glow(ctx, bx, yS + 170, 230, hot, '255,140,60');
      pendant(ctx, bx, CARD.y, yS, 1.05); bulb(ctx, bx, yS + 44, 1.05, { hot }); shadeFront(ctx, bx, yS, 1.05);
      heatWaves(ctx, bx, yS + 330, hot * clamp((t - st.t - 0.2) / 0.3), t);
      const cx = ox + 210, cy = y0 + 170;
      const mins = 5 * moveU(t, st.m1);
      clockFace(ctx, cx, cy, 100, mins);
      dotted(ctx, Array.from({ length: 12 }, (_, i) => { const a = -Math.PI / 2 + (i / 11) * (Math.PI / 6) * 1.2; return [cx + Math.cos(a) * 130, cy + Math.sin(a) * 130]; }), st.accent, preA(t, st.m1) * 0.9);
      popLabel(ctx, t, st.m1, '5 min', cx, cy + 165, st.ink);
      if (t < st.m2 - 0.1) label(ctx, 'hot!', bx, yS + 390, RED);
      else { popLabel(ctx, t, st.m2, 'cool', bx - 20, yS + 390, GREEN); check(ctx, bx + 80, yS + 380, 24, GREEN, popK(t, st.m2 + 0.05, 0.25)); }
      sparkle(ctx, cx + 70, cy - 90, t, st.m1); sparkle(ctx, bx + 70, yS + 150, t, st.m2);
    });
  }

  // 03 — the stool slides under the lamp (m1), the wobbly chair gets a no-sign (m2)
  function scene3(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const yF = y0 + 455;
      ctx.fillStyle = '#EDE6DA'; ctx.fillRect(CARD.x, yF, CARD.w, CARD.h);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(CARD.x, yF); ctx.lineTo(CARD.x + CARD.w, yF); ctx.stroke();
      const lx = ox - 130, yS = y0 - 40;
      pendant(ctx, lx, CARD.y, yS, 0.8); bulb(ctx, lx, yS + 32, 0.8, { dead: true }); shadeFront(ctx, lx, yS, 0.8);
      const u = moveU(t, st.m1), sxp = lerp(CARD.x - 220, lx, u);
      dotted(ctx, [[CARD.x + 40, yF - 230], [lx - 140, yF - 230]], st.accent, preA(t, st.m1) * 0.9);
      stool(ctx, sxp, yF, 1);
      if (t >= st.m1) { check(ctx, lx, yF - 250, 30, GREEN, popK(t, st.m1, 0.25)); popLabel(ctx, t, st.m1 + 0.1, 'steady', lx, yF + 80 > CARD.y + CARD.h - 20 ? yF - 300 : yF + 80, st.ink); }
      const wob = t < st.m2 ? Math.sin(t * 9) * 0.06 * clamp((t - st.t - 0.3) / 0.3) : 0.12;
      chair(ctx, ox + 230, yF, 0.95, wob);
      if (t < st.m2) label(ctx, 'wobbly', ox + 230, yF - 360, st.ink);
      noSign(ctx, ox + 225, yF - 170, 105, popK(t, st.m2, 0.25));
      sparkle(ctx, lx + 120, yF - 200, t, st.m1);
    });
  }

  // 04 — close-up: a quarter turn left (m1), then the bulb unscrews and drops free (m2)
  function scene4(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const sB = y0 + 40, s = 1.45;
      const u1 = moveU(t, st.m1), u2 = moveU(t, st.m2);
      const turn = -(0.5 * u1 + 1.5 * u2);
      const drop = 200 * ease.inOutCubic(clamp((u2 - 0.35) / 0.65));
      const by = sB - 46 * s + drop;
      bulb(ctx, ox, by, s, { turn });
      socketBig(ctx, ox, CARD.y, sB, 1.2);
      const gy = by + (46 + 78) * s;
      turnArrow(ctx, ox, gy, 150, -1, Math.max(preA(t, st.m1), preA(t, st.m2)) * 0.95, st.accent);
      if (u1 > 0.02 && u2 < 0.98) turnArrow(ctx, ox, gy, 150, -1, 0.45, st.accent);
      label(ctx, t < st.m2 - 0.2 ? '↺ left' : 'out!', ox - 250, gy + 10, inkOf(st));
      sparkle(ctx, ox + 150, gy - 60, t, st.m1); sparkle(ctx, ox + 120, by + 30, t, st.m2);
    });
  }

  // 05 — the old bulb's base size pops (m1), the matching new bulb glides in (m2)
  function scene5(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const s = 1.2, yb = y0 + 10;
      const oxl = ox - 170;
      bulb(ctx, oxl, yb, s, { dead: true });
      label(ctx, 'old', oxl, yb + 330, INK);
      // magnifier ring on the base
      const k = popK(t, st.m1, 0.3);
      if (t >= st.m1 - 0.05) { ctx.save(); ctx.translate(oxl, yb + 28); ctx.scale(k, k); ctx.strokeStyle = st.accent; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 56, 0, 7); ctx.stroke(); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(40, 40); ctx.lineTo(80, 80); ctx.stroke(); ctx.restore(); }
      dotted(ctx, [[oxl - 120, yb - 40], [oxl - 50, yb + 10]], st.accent, preA(t, st.m1) * 0.9);
      popLabel(ctx, t, st.m1, 'E27', oxl + 140, yb + 8, inkOf(st));
      const mv = { t1: st.m2, P0: [CARD.x + CARD.w + 140, yb - 60], C: [ox + 330, yb - 140], P1: [ox + 170, yb] };
      const P = bez(mv.P0, mv.C, mv.P1, moveU(t, st.m2));
      guide(ctx, t, mv, st.accent);
      bulb(ctx, P[0], P[1], s, { isNew: true, turn: 0.3 * moveU(t, st.m2) });
      if (t >= st.m2) {
        popLabel(ctx, t, st.m2, 'E27', ox + 170, yb + 330, GREEN); check(ctx, ox + 255, yb + 320, 24, GREEN, popK(t, st.m2 + 0.05, 0.25));
        text(ctx, '=', ox, yb + 190, { size: 90, color: inkOf(st), alpha: clamp((t - st.m2) / 0.2) });
        popLabel(ctx, t, st.m2 + 0.5, '9 W LED ≈ 60 W', ox, yb + 420, INK);
      }
      sparkle(ctx, oxl + 60, yb - 20, t, st.m1); sparkle(ctx, ox + 230, yb + 60, t, st.m2);
    });
  }

  // 06 — the new bulb rises and screws in to the right (m1), the switch goes on and it lights (m2)
  function scene6(ctx, t, st) {
    stepFrame(ctx, t, st, (ox, y0) => {
      const sB = y0 + 40, s = 1.45, bx = ox - 70;
      const u1 = moveU(t, st.m1);
      const by = lerp(sB + 230, sB - 46 * s, u1);
      const lit = clamp((t - st.m2) / 0.12);
      const gy = by + (46 + 78) * s;
      glow(ctx, bx, gy, 360, lit); rays(ctx, bx, gy, 150, lit, t);
      bulb(ctx, bx, by, s, { turn: 1.6 * u1, isNew: true, lit });
      socketBig(ctx, bx, CARD.y, sB, 1.2);
      turnArrow(ctx, bx, gy, 150, 1, preA(t, st.m1) * 0.95, st.accent === INK ? '#E86A43' : st.accent);
      if (t < st.m1 + 0.2) label(ctx, '↻ right', bx - 230, gy + 120, INK);
      else popLabel(ctx, t, st.m1 + 0.2, 'snug', bx - 230, gy + 120, INK);
      const sx = ox + 240, sy = y0 + 330;
      wallSwitch(ctx, sx, sy, 0.9, moveU(t, st.m2));
      dotted(ctx, [[sx + 90, sy + 40], [sx + 90, sy - 50]], INK, preA(t, st.m2) * 0.9);
      sparkle(ctx, bx + 120, sB, t, st.m1); sparkle(ctx, sx - 50, sy - 60, t, st.m2);
    });
  }

  function sceneOutro(ctx, t, preview = false) {
    const t0 = S.S.outro[0];
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(247,214,74,0.45)', 'rgba(158,216,179,0.45)');
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); if (!preview) text(ctx, 'Done!', 0, 0, { size: 140, color: '#E86A43' }); ctx.restore();
    const cx = CX - 90, hy = 560;
    const tf = clamp((t - (ev.lampLand - 0.45)) / 0.45);
    if (tf > 0) {
      const land = t >= ev.lampLand ? Math.exp(-(t - ev.lampLand) * 6) * Math.sin((t - ev.lampLand) * 18) : 0;
      const yy = lerp(-400, hy, ease.inQuad(tf));
      ctx.save(); ctx.translate(cx, yy); ctx.rotate(land * 0.12); ctx.translate(-cx, -yy);
      const lit = t >= ev.lampLand ? 1 : 0;
      glow(ctx, cx, yy + 190, 300, lit); rays(ctx, cx, yy + 190, 130, lit, t);
      pendant(ctx, cx, yy - 105, yy, 1.1, false); bulb(ctx, cx, yy + 44, 1.1, { lit, isNew: true }); shadeFront(ctx, cx, yy, 1.1);
      ctx.restore();
    }
    if (t >= ev.lampLand) {
      [['safe', BEAT], ['bright', BEAT * 2]].forEach(([w, d], i) => {
        const b = popK(t, ev.lampLand + d, 0.3);
        ctx.save(); ctx.translate(cx + 330, hy + 110 + i * 110); ctx.rotate(i ? -0.04 : 0.05); ctx.scale(b, b);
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

  // ---------- the progress bar: Start → Power off → Stool → Swap → Light ----------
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
