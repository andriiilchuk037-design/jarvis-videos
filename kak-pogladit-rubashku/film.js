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
  function shirt(ctx, x, y, s, { back = false, rot = 0, sx = 1, sy = 1 } = {}) {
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
      for (const d of [-1, 1]) { // collar wings
        ctx.beginPath(); ctx.moveTo(d * 62, -24); ctx.lineTo(d * 8, 52); ctx.lineTo(0, 12); ctx.lineTo(d * 30, -34); ctx.closePath();
        ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.stroke();
      }
      rr(ctx, -90, 200, 60, 70, 10, null, INK, 4 / s); // pocket
    }
    ctx.restore();
  }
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

  // =============== scenes ===============
  function sceneHook(ctx, t) {
    G.bg(ctx, CREAM); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(240,124,79,0.35)', 'rgba(184,166,242,0.4)');
    // series pill
    const pa = clamp((t - 0.05) / 0.25);
    ctx.save(); ctx.globalAlpha = pa; rr(ctx, CX - 170, 250, 340, 56, 28, '#FFFFFF', 'rgba(43,43,51,0.15)', 2);
    text(ctx, 'СТИЛЬ · ЧАСТЬ 2', CX, 289, { size: 28, weight: 800, color: INK }); ctx.restore();
    // title words
    const [t1, t2, t3] = ev.titleWords;
    const l1 = 'Как погладить', s1 = fit(ctx, l1, SAFE.w - 40, 110);
    if (t >= t1) {
      const wYak = G.measure(ctx, 'Как ', s1, F, 900), wFull = G.measure(ctx, l1, s1, F, 900), x0 = CX - wFull / 2;
      let k = stampK(t, t1); ctx.save(); ctx.translate(x0 + G.measure(ctx, 'Как', s1, F, 900) / 2, 440); ctx.scale(k, k); G.text(ctx, 'Как', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore();
      if (t >= t2) { const wv = wFull - wYak; k = stampK(t, t2); ctx.save(); ctx.translate(x0 + wYak + wv / 2 + 6, 440); ctx.scale(k, k); G.text(ctx, 'погладить', 0, 0, { size: s1, fam: F, weight: 900, color: INK, align: 'center', boil: 0 }); ctx.restore(); }
    }
    if (t >= t3) { const k = stampK(t, t3); ctx.save(); ctx.translate(CX, 590); ctx.scale(k, k); text(ctx, 'рубашку', 0, 0, { size: fit(ctx, 'рубашку', SAFE.w - 80, 170), color: '#E86A43' }); ctx.restore(); }
    // pill "за 5 шагов"
    if (t >= ev.pill) {
      const k = popK(t, ev.pill, 0.3);
      ctx.save(); ctx.translate(CX + 150, 655); ctx.rotate(-0.06); ctx.scale(k, k); rr(ctx, -150, -38, 300, 76, 38, INK);
      text(ctx, 'за 5 шагов', 0, 14, { size: 38, weight: 800, color: '#FFFFFF' }); ctx.restore();
    }
    // the crumpled shirt
    const sx = CX - 40, sy = 820, s = 0.78;
    const sh = Math.max(...ev.shake.map((e) => (t >= e ? Math.exp(-(t - e) * 7) : 0)));
    const rot = -0.05 + Math.sin((t - ev.shake[0]) * 40) * 0.05 * sh;
    const pin = 1;
    if (pin > 0) {
      ctx.save(); ctx.translate(sx, sy + 200); ctx.scale(pin, pin); ctx.translate(-sx, -(sy + 200));
      shirt(ctx, sx, sy, s, { rot, sy: 1 - 0.05 * sh });
      const W8 = [[-90, 60, 0.4], [60, 40, -0.3], [-40, 180, 0.2], [90, 210, -0.5], [-100, 320, 0.1], [50, 350, 0.6], [-210, 150, 1.0], [210, 150, -1.0], [0, 270, 0.3]];
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot); W8.forEach(([px, py, r]) => wrinkle(ctx, px * s, py * s, 64, r, 1)); ctx.restore();
      ctx.restore();
    }
    if (t >= T(1)) claude(ctx, t, CX + 290, 1240, 0.55, 'worried');
    if (t >= T(1)) caption(ctx, ['Мнётся?', ['Вот как без заломов', '#FFFFFF', INK]], t, T(1), 1330);
  }

  function stepBg(ctx, t, st) {
    ctx.fillStyle = st.bg; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, st.bg2, 'rgba(255,255,255,0.35)');
  }

  function scene1(ctx, t, st) {
    stepBg(ctx, t, st); stepHeader(ctx, t, st);
    const done = card(ctx, t, st.t);
    // dial
    const dx = CARD_C.x - 150, dy = CARD_C.y + 30, R = 150;
    const angs = [-2.4, -1.6, -0.75, 0.15]; // off, •, ••, •••
    let idx = 0; ev.dialClicks.forEach((c, i) => { if (t >= c) idx = i + 1; });
    const lastC = idx ? ev.dialClicks[idx - 1] : 0;
    const ang = idx ? lerp(angs[idx - 1], angs[idx], ease.outBack(clamp((t - lastC) / 0.12), 2)) : angs[0];
    ctx.fillStyle = '#F4F1EC'; ctx.beginPath(); ctx.arc(dx, dy, R, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    const marks = ['OFF', '•', '••', '•••'];
    marks.forEach((mk, i) => {
      const a = angs[i] - Math.PI / 2, mx = dx + Math.cos(a) * (R + 46), my = dy + Math.sin(a) * (R + 46) + 12;
      text(ctx, mk, mx, my, { size: i ? 44 : 26, weight: 900, color: i === idx ? '#E86A43' : 'rgba(43,43,51,0.45)' });
    });
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(ang);
    rr(ctx, -16, -R + 18, 32, R - 10, 16, INK); ctx.fillStyle = '#E86A43'; ctx.beginPath(); ctx.arc(0, -R + 40, 9, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(dx, dy, 22, 0, 7); ctx.fill();
    // fabric labels on the right
    const labels = [['синтетика', 1], ['шёлк · шерсть', 2], ['хлопок · лён', 3]];
    labels.forEach(([lb, li], i) => {
      const y = CARD.y + 150 + i * 100, on = idx === li;
      const k = on ? 1 + 0.08 * pulse(t, ev.dialClicks[li - 1], 8) : 1;
      ctx.save(); ctx.translate(CARD_C.x + 200, y); ctx.scale(k, k);
      rr(ctx, -150, -40, 300, 72, 22, on ? '#FDE3D6' : '#F4F1EC', on ? '#E86A43' : null, 4);
      text(ctx, lb, 0, 9, { size: 34, weight: 800, color: on ? '#C8502B' : 'rgba(43,43,51,0.55)' });
      ctx.restore();
    });
    // iron at the bottom of the card, steaming
    iron(ctx, CARD_C.x + 210, CARD.y + CARD.h - 60, 0.55, 0);
    for (const e of ev.steam) steamPuff(ctx, CARD_C.x + 160, CARD.y + CARD.h - 100, t, e);
    done();
    caption(ctx, st.cap, t, st.t + BEAT, 1300);
  }

  function ironPath(t, keys) { // keys: [[t, x, y], ...]
    if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) { const a = ease.inOutQuad((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])); return [lerp(keys[i - 1][1], keys[i][1], a), lerp(keys[i - 1][2], keys[i][2], a)]; }
    }
    const k = keys[keys.length - 1]; return [k[1], k[2]];
  }

  function scene2(ctx, t, st) {
    stepBg(ctx, t, st); stepHeader(ctx, t, st);
    const done = card(ctx, t, st.t);
    const cx = CARD_C.x, cy = CARD_C.y + 20;
    // collar laid flat, inside up
    ctx.beginPath(); ctx.moveTo(cx - 330, cy - 40); ctx.quadraticCurveTo(cx, cy - 120, cx + 330, cy - 40); ctx.lineTo(cx + 300, cy + 70); ctx.quadraticCurveTo(cx, cy + 10, cx - 300, cy + 70); ctx.closePath();
    ctx.fillStyle = SHIRT; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.setLineDash([14, 12]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 290, cy - 20); ctx.quadraticCurveTo(cx, cy - 92, cx + 290, cy - 20); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, 'изнанка', cx, cy + 160, { size: 30, weight: 800, color: 'rgba(43,43,51,0.4)' });
    const WX = [-230, -160, -90, 230, 160, 90];
    const wy = (x) => cy - 10 - 55 * (1 - (x / 330) ** 2) + 30;
    S.collarWr.forEach((w, i) => { wrinkle(ctx, cx + WX[i], wy(WX[i]), 48, 1.3, wrAlpha(t, w.t)); sparkle(ctx, cx + WX[i], wy(WX[i]) - 20, t, w.t, st.accent); });
    // arrows from the tips to the centre
    ctx.save(); ctx.globalAlpha = 0.5 * clamp((t - st.t - 0.2) / 0.3); ctx.strokeStyle = st.accent; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + d * 300, cy + 120); ctx.lineTo(cx + d * 70, cy + 120); ctx.lineTo(cx + d * 95, cy + 100); ctx.moveTo(cx + d * 70, cy + 120); ctx.lineTo(cx + d * 95, cy + 140); ctx.stroke(); }
    ctx.restore();
    const C = S.collarWr, sw = T(4, 3.25);
    const [ix, iy] = ironPath(t, [[T(4, 0.5), cx - 420, wy(-330)], [C[0].t, cx + WX[0] + 110, wy(WX[0])], [C[1].t, cx + WX[1] + 110, wy(WX[1])], [C[2].t, cx + WX[2] + 110, wy(WX[2])], [T(4, 2.75), cx + 40, wy(-40)],
      [T(4, 3.5), cx + 420, wy(330)], [C[3].t, cx + WX[3] - 110, wy(WX[3])], [C[4].t, cx + WX[4] - 110, wy(WX[4])], [C[5].t, cx + WX[5] - 110, wy(WX[5])], [T(5, 2), cx - 40, wy(40)]]);
    const lift = t > T(4, 2.75) && t < T(4, 3.5) ? Math.sin(Math.PI * (t - T(4, 2.75)) / (T(4, 3.5) - T(4, 2.75))) : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(CARD.x, CARD.y, CARD.w, CARD.h); ctx.clip();
    iron(ctx, ix, iy - 10, 0.62, t < sw ? Math.PI : 0, lift);
    ctx.restore();
    done();
    caption(ctx, st.cap, t, st.t + BEAT, 1300);
  }

  function scene3(ctx, t, st) {
    stepBg(ctx, t, st); stepHeader(ctx, t, st);
    const done = card(ctx, t, st.t);
    const cx = CARD_C.x, cy = CARD_C.y + 10;
    // sleeve: wide at the shoulder (left), narrow at the cuff (right)
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 340, cy - 120); ctx.lineTo(cx + 190, cy - 70); ctx.lineTo(cx + 190, cy + 80); ctx.lineTo(cx - 340, cy + 130); ctx.closePath();
    ctx.fillStyle = SHIRT; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    rr(ctx, cx + 190, cy - 80, 140, 170, 14, SHIRT_D, INK, 6); // cuff
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(cx + 300, cy + 5, 11, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    // the seam along the bottom
    ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = st.accent; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 330, cy + 110); ctx.lineTo(cx + 180, cy + 62); ctx.stroke(); ctx.restore();
    text(ctx, 'шов', cx - 80, cy + 170, { size: 30, weight: 800, color: st.ink });
    const P = [[cx + 230, cy - 20], [cx + 290, cy + 40], [cx + 110, cy], [cx + 10, cy - 10], [cx - 100, cy + 10], [cx - 210, cy - 5]];
    S.sleeveWr.forEach((w, i) => { wrinkle(ctx, P[i][0], P[i][1], 52, 1.4, wrAlpha(t, w.t)); sparkle(ctx, P[i][0], P[i][1] - 30, t, w.t, st.accent); });
    const Wr = S.sleeveWr;
    const keys = [[T(6, 0.5), cx + 520, cy + 10], ...Wr.map((w, i) => [w.t, P[i][0] - 95, P[i][1]]), [T(7, 2.5), cx - 260, cy]];
    const [ix, iy] = ironPath(t, keys);
    ctx.save(); ctx.beginPath(); ctx.rect(CARD.x, CARD.y, CARD.w, CARD.h); ctx.clip();
    iron(ctx, ix, iy - 10, 0.58, 0);
    ctx.restore();
    done();
    caption(ctx, st.cap, t, st.t + BEAT, 1300);
  }

  function scene4(ctx, t, st) {
    stepBg(ctx, t, st); stepHeader(ctx, t, st);
    const done = card(ctx, t, st.t);
    const cx = CARD_C.x, s = 0.98, sx = cx, sy = CARD.y + 90;
    // ironing board behind
    ctx.beginPath(); ctx.moveTo(cx - 370, sy + 250); ctx.quadraticCurveTo(cx - 300, sy + 150, cx - 120, sy + 150); ctx.lineTo(cx + 370, sy + 160); ctx.lineTo(cx + 370, sy + 340); ctx.lineTo(cx - 120, sy + 350); ctx.quadraticCurveTo(cx - 300, sy + 350, cx - 370, sy + 250);
    ctx.fillStyle = '#E9E4F5'; ctx.fill();
    shirt(ctx, sx, sy, s, { back: true });
    const PW = [[-90, 40], [90, 40], [-60, 180], [60, 220], [-70, 340], [70, 370]];
    S.backWr.forEach((w, i) => { const [px, py] = sp(sx, sy, s, PW[i][0], PW[i][1]); wrinkle(ctx, px, py, 56, i % 2 ? -0.4 : 0.4, wrAlpha(t, w.t)); sparkle(ctx, px, py - 26, t, w.t, st.accent); });
    const B = S.backWr;
    const keys = [[T(8, 0.25), cx + 500, sy + 60], ...B.map((w, i) => { const [px, py] = sp(sx, sy, s, PW[i][0], PW[i][1]); return [w.t, px + 90, py + 10]; }), [T(9, 3), cx + 200, sy + 400]];
    const [ix, iy] = ironPath(t, keys);
    ctx.save(); ctx.beginPath(); ctx.rect(CARD.x, CARD.y, CARD.w, CARD.h); ctx.clip();
    iron(ctx, ix, iy, 0.55, 0.15);
    ctx.restore();
    done();
    caption(ctx, st.cap, t, st.t + BEAT, 1300);
  }

  function scene5(ctx, t, st) {
    stepBg(ctx, t, st); stepHeader(ctx, t, st);
    const done = card(ctx, t, st.t);
    const cx = CARD_C.x, s = 0.82, hy = CARD.y + 120;
    // shirt slides down onto the hanger, lands on the beat
    const fall = clamp((t - (ev.hangerLand - 0.4)) / 0.4);
    const land = t >= ev.hangerLand ? Math.exp(-(t - ev.hangerLand) * 9) : 0;
    const sy = lerp(CARD.y - 500, hy + 18, ease.inQuad(fall));
    ctx.save(); ctx.beginPath(); ctx.rect(CARD.x, CARD.y, CARD.w, CARD.h); ctx.clip();
    hanger(ctx, cx, hy, 1);
    shirt(ctx, cx, sy, s, { sy: 1 - 0.06 * land, sx: 1 + 0.04 * land });
    hanger(ctx, cx, hy, 1); // hook stays in front of the collar
    // top button gets done up
    const bk = t >= ev.button ? 1 + 0.6 * pulse(t, ev.button, 8) : 0;
    if (bk) { ctx.fillStyle = '#E86A43'; ctx.beginPath(); ctx.arc(cx, sy + 14 * s, 10 * bk, 0, 7); ctx.fill(); }
    ctx.restore();
    if (t >= ev.button) {
      check(ctx, cx + 120, hy + 30, 34, '#3DA36B', popK(t, ev.button, 0.25));
      for (let i = 0; i < 3; i++) sparkle(ctx, cx + [-180, 190, -120][i], hy + [150, 260, 380][i], t, ev.button + 0.25 + i * BEAT / 2, '#F7C531');
    }
    done();
    caption(ctx, st.cap, t, st.t + BEAT, 1300);
  }

  function sceneOutro(ctx, t) {
    const t0 = S.S.outro[0];
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    blobs(ctx, t, 'rgba(247,214,74,0.45)', 'rgba(158,216,179,0.45)');
    const k = stampK(t, t0); ctx.save(); ctx.translate(CX, 380); ctx.scale(k, k); text(ctx, 'Готово!', 0, 0, { size: 140, color: '#E86A43' }); ctx.restore();
    // shirt on hanger + the tie from the last video drops on
    const cx = CX - 70, hy = 560, s = 0.9;
    hanger(ctx, cx, hy, 1.1); shirt(ctx, cx, hy + 16, s); hanger(ctx, cx, hy, 1.1);
    const tf = clamp((t - (ev.tieLand - 0.45)) / 0.45);
    if (tf > 0) {
      const land = t >= ev.tieLand ? Math.exp(-(t - ev.tieLand) * 8) * Math.sin((t - ev.tieLand) * 30) : 0;
      tie(ctx, cx, lerp(-400, hy + 34, ease.inQuad(tf)), 0.9, land * 0.08);
    }
    // little badges
    if (t >= ev.tieLand) {
      const b = popK(t, ev.tieLand + BEAT, 0.3);
      ctx.save(); ctx.translate(cx + 320, hy + 200); ctx.rotate(0.05); ctx.scale(b, b);
      rr(ctx, -125, -40, 250, 80, 20, '#FFFFFF', 'rgba(43,43,51,0.12)', 2); check(ctx, -85, 0, 22); text(ctx, 'рубашка', 20, 11, { size: 32, weight: 800 }); ctx.restore();
      const b2 = popK(t, ev.tieLand + BEAT * 2, 0.3);
      ctx.save(); ctx.translate(cx + 320, hy + 310); ctx.rotate(-0.04); ctx.scale(b2, b2);
      rr(ctx, -125, -40, 250, 80, 20, '#FFFFFF', 'rgba(43,43,51,0.12)', 2); check(ctx, -85, 0, 22); text(ctx, 'галстук', 18, 11, { size: 32, weight: 800 }); ctx.restore();
    }
    // subscribe button with a cursor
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
    text(ctx, 'дальше — ещё больше стиля', CX, by + 140, { size: 38, weight: 800, color: 'rgba(43,43,51,0.6)', alpha: clamp((t - ev.subscribe - 0.3) / 0.4) });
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
  });
})();
