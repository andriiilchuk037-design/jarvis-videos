// THE FILM — "How Much Is a Billion Dollars, Really?" (Money, Simply · L2), 16:9 long-form.
// Style "money you can see": cream paper, ink outlines, stickers with hard shadows, Penny the coin narrates.
// Every visual is a pure function of t; reveals are keyed to the start of voice lines (ch.L[i]).
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const CREAM = '#F5EFE2', INK = '#17171C', WHITE = '#FFFFFF', GREEN = '#19B86A', GREEN_D = '#0E8A4E', GREEN_L = '#7FE0AE';
  const GOLD = '#FFC23D', GOLD_D = '#E3961B', RED = '#FF5A4E', SKY = '#5DB8FF', PLUM = '#A77BFF', MUTED = 'rgba(23,23,28,0.55)', FAINT = 'rgba(23,23,28,0.18)';
  const F = 'Rubik';
  const SX = 960, SY = 560; // stage centre
  let VOICE = null;

  // ---------- helpers ----------
  const fit = (ctx, str, maxW, size, weight = 900) => Math.min(size, (size * maxW) / G.measure(ctx, str, size, F, weight));
  const stampK = (t, t0, d = 0.22) => { const a = clamp((t - t0) / d); return a <= 0 ? 0 : 1 + 0.35 * (1 - ease.outCubic(a)); };
  const popK = (t, t0, d = 0.32) => ease.outBack(clamp((t - t0) / d), 2.2);
  const fadeIn = (t, t0, d = 0.3) => clamp((t - t0) / d);
  const win = (t, a, b, d = 0.35) => clamp((t - a) / d) * (1 - clamp((t - b) / d)); // visible from a to b, with fades
  const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  function text(ctx, str, x, y, o = {}) { G.text(ctx, str, x, y, { fam: F, weight: 900, color: INK, align: 'center', boil: 0, ...o }); }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 5) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function sticker(ctx, x, y, w, h, r, fill, sh = 9, lw = 5) { rr(ctx, x + sh, y + sh, w, h, r, INK); rr(ctx, x, y, w, h, r, fill, INK, lw); }
  function chip(ctx, str, x, y, fill, size = 30, color = INK, a = 1) {
    if (a <= 0.01) return;
    const w = G.measure(ctx, str, size, F, 800);
    ctx.save(); ctx.globalAlpha *= a; sticker(ctx, x - w / 2 - 18, y - size * 1.08, w + 36, size * 1.6, size * 0.8, fill, 5, 4);
    text(ctx, str, x, y, { size, weight: 800, color }); ctx.restore();
  }
  function popChip(ctx, t, t0, str, x, y, fill, size = 30, color = INK, rot = 0, tEnd = Infinity) {
    if (t < t0) return; const a = 1 - clamp((t - tEnd) / 0.3); if (a <= 0) return;
    const k = popK(t, t0); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); chip(ctx, str, 0, 0, fill, size, color); ctx.restore();
  }
  // a big number sticker that stamps in
  function bigSticker(ctx, t, t0, str, x, y, fill, size = 110, color = INK, rot = -0.025, a = 1) {
    if (t < t0 || a <= 0.01) return;
    const k = stampK(t, t0), w = G.measure(ctx, str, size, F, 900);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    sticker(ctx, -w / 2 - 36, -size * 0.95, w + 72, size * 1.3, 26, fill, 10, 6); text(ctx, str, 0, 0, { size, color }); ctx.restore();
  }
  function stamp(ctx, t, t0, str, x, y, color = RED, size = 70, rot = -0.12, a = 1) {
    if (t < t0 || a <= 0.01) return;
    const k = stampK(t, t0, 0.18), w = G.measure(ctx, str, size, F, 900);
    ctx.save(); ctx.globalAlpha *= a * 0.92; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2 - 26, -size * 0.9, w + 52, size * 1.2, 14); ctx.stroke();
    text(ctx, str, 0, 0, { size, color }); ctx.restore();
  }
  function sparkle(ctx, x, y, t, t0, color = GOLD, R = 34) {
    const a = (t - t0) / 0.45; if (a < 0 || a > 1) return;
    const r = R * Math.sin(Math.PI * a);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * 0.8); ctx.fillStyle = color; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const ang = (i * Math.PI) / 4, rad = i % 2 ? r * 0.3 : r; ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function arrow(ctx, x1, y1, x2, y2, color = INK, lw = 6) {
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1); ctx.translate(x2, y2); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-16, -12); ctx.lineTo(-16, 12); ctx.closePath(); ctx.fill(); ctx.restore();
  }

  // ---------- paper background ----------
  function bg(ctx, t, tint = GOLD) {
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.22;
    for (const [bx, by, br, c] of [[W * 0.12 + 60 * Math.sin(t * 0.3), H * 0.2, 620, tint], [W * 0.9 + 50 * Math.cos(t * 0.25), H * 0.75, 700, GREEN_L]]) {
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, br); g.addColorStop(0, c); g.addColorStop(1, 'rgba(245,239,226,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    const off = (t * 8) % 46;
    ctx.fillStyle = 'rgba(23,23,28,0.09)';
    for (let y = -46 + off; y < H; y += 46) for (let x = -46 + off * 0.5; x < W; x += 46) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill(); }
  }

  // ---------- Penny (talks with the voice) ----------
  const talkAt = (t) => { if (!VOICE || !VOICE.mouth) return 0; const f = Math.floor(t * VOICE.mouth.fps); return VOICE.mouth.open[f] || 0; };
  function penny(ctx, x, y, r, { mood = 'happy', t = 0, rot = 0, look = 0, talk = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(r * 0.06, r * 0.08, r, 0, 7); ctx.fill();
    ctx.fillStyle = GOLD_D; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, r * 0.05); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(23,23,28,0.18)'; ctx.lineWidth = Math.max(1.5, r * 0.02);
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88); ctx.lineTo(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = r * 0.08; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r * 0.66, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    const blink = (t % 3.3) > 3.18 ? 0.12 : 1, ex = r * 0.3, ey = -r * 0.12, lx = look * r * 0.06;
    ctx.fillStyle = INK;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * ex + lx, ey, r * 0.085, r * (mood === 'wow' ? 0.15 : 0.12) * blink, 0, 0, 7); ctx.fill();
      if (blink > 0.5) { ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(s * ex + lx + r * 0.03, ey - r * 0.045, r * 0.03, 0, 7); ctx.fill(); ctx.fillStyle = INK; }
    }
    ctx.fillStyle = 'rgba(255,90,78,0.35)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * 0.5, r * 0.12, r * 0.12, r * 0.07, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, r * 0.06); ctx.lineCap = 'round';
    if (talk > 0.06) { // open mouth follows the voice
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, r * 0.3, r * (0.16 + 0.06 * talk), r * (0.05 + 0.17 * talk), 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#FF7A6E'; ctx.beginPath(); ctx.ellipse(0, r * 0.3 + r * 0.1 * talk, r * 0.09, r * 0.05 * talk, 0, 0, 7); ctx.fill();
    } else if (mood === 'wow') { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, r * 0.3, r * 0.13, r * 0.17, 0, 0, 7); ctx.fill(); }
    else if (mood === 'sad') { ctx.beginPath(); ctx.arc(0, r * 0.45, r * 0.22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (mood === 'nervous') { ctx.beginPath(); ctx.moveTo(-r * 0.22, r * 0.3); for (let i = 1; i <= 4; i++) ctx.lineTo(-r * 0.22 + i * r * 0.11, r * 0.3 + (i % 2 ? -r * 0.05 : 0)); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.26, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke(); }
    if (mood === 'nervous') { ctx.fillStyle = SKY; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(r * 0.72, -r * 0.42); ctx.quadraticCurveTo(r * 0.86, -r * 0.18, r * 0.72, -r * 0.12); ctx.quadraticCurveTo(r * 0.58, -r * 0.18, r * 0.72, -r * 0.42); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  function coin(ctx, x, y, r, rot = 0, squash = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, squash);
    ctx.fillStyle = GOLD_D; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.12); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.restore();
  }
  // a $100 bill, face-on (w × w*0.425)
  function bill(ctx, x, y, w, label = '100') {
    const h = w * 0.425;
    ctx.save(); ctx.translate(x, y);
    rr(ctx, -w / 2 + 8, -h / 2 + 8, w, h, 10, INK); rr(ctx, -w / 2, -h / 2, w, h, 10, '#CFE8C8', INK, 5);
    rr(ctx, -w / 2 + w * 0.04, -h / 2 + h * 0.08, w * 0.92, h * 0.84, 6, null, GREEN_D, 3);
    ctx.fillStyle = '#B5DDB0'; ctx.beginPath(); ctx.ellipse(0, 0, h * 0.3, h * 0.36, 0, 0, 7); ctx.fill(); ctx.strokeStyle = GREEN_D; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '$', 0, h * 0.13, { size: h * 0.38, color: GREEN_D });
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) text(ctx, label, sx * w * 0.36, sy * h * 0.28 + h * 0.08, { size: h * 0.2, color: GREEN_D });
    ctx.restore();
  }
  function brick(ctx, x, y, w, h) {
    rr(ctx, x, y, w, h, 6, GREEN, INK, 4); rr(ctx, x + w * 0.08, y + h * 0.2, w * 0.84, h * 0.6, 4, GREEN_L);
    ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.24, 0, 7); ctx.fill();
    text(ctx, '$', x + w / 2, y + h / 2 + h * 0.16, { size: h * 0.42, color: GREEN_D });
  }
  function person(ctx, x, y, h, color = INK, a = 1) { // feet at (x, y)
    if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y - h * 0.88, h * 0.11, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x - h * 0.13, y - h * 0.74, h * 0.26, h * 0.42, h * 0.08); ctx.fill();
    ctx.fillRect(x - h * 0.11, y - h * 0.36, h * 0.09, h * 0.36); ctx.fillRect(x + h * 0.02, y - h * 0.36, h * 0.09, h * 0.36);
    ctx.restore();
  }

  // ---------- header + chapter bar + Penny ----------
  function header(ctx, t, ch, ci) {
    const a = fadeIn(t, ch.t, 0.2);
    const lab = `CHAPTER ${ci} · ${ch.short.toUpperCase()}`, w = G.measure(ctx, lab, 24, F, 800);
    ctx.save(); ctx.globalAlpha = a; sticker(ctx, 110, 52, w + 40, 46, 23, ch.accent, 5, 4); text(ctx, lab, 130, 84, { size: 24, weight: 800, align: 'left' }); ctx.restore();
    const k = stampK(t, ch.t), size = fit(ctx, ch.title, 1250, 72);
    ctx.save(); ctx.translate(112, 170); ctx.scale(k, k); text(ctx, ch.title, 0, 0, { size, align: 'left' }); ctx.restore();
    const u = ease.outCubic(clamp((t - ch.t - 0.15) / 0.4)), tw = G.measure(ctx, ch.title, size, F, 900);
    if (u > 0) { ctx.save(); ctx.strokeStyle = ch.accent; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); const x1 = lerp(112, 112 + tw, u); ctx.moveTo(112, 194); ctx.quadraticCurveTo((112 + x1) / 2, 206, x1, 192); ctx.stroke(); ctx.restore(); }
  }
  function chapterBar(ctx, t, ci) {
    const chs = S.CHAPTERS.slice(1, -1), x0 = 112, gap = 10; let x = x0;
    ctx.save(); ctx.globalAlpha = 0.9;
    chs.forEach((c, k) => {
      const on = k + 1 === ci, done = k + 1 < ci, w = G.measure(ctx, c.short, 18, F, 800) + 26;
      rr(ctx, x, 1012, w, 34, 17, on ? c.accent : done ? 'rgba(25,184,106,0.25)' : 'rgba(23,23,28,0.06)', on ? INK : null, 3);
      text(ctx, c.short, x + w / 2, 1035, { size: 18, weight: 800, color: on ? INK : done ? GREEN_D : MUTED });
      x += w + gap;
    });
    ctx.restore();
  }
  function narrator(ctx, t, mood = 'happy', x = 1770, y = 935, r = 74) {
    penny(ctx, x, y + 6 * Math.sin(t * 2.2), r, { mood, t, talk: talkAt(t), look: -1, rot: 0.04 * Math.sin(t * 1.3) });
  }

  // =============== HOOK ===============
  function hook(ctx, t, c) {
    const L = c.L, E = c.E;
    bg(ctx, t, GOLD);
    const yearU = ease.inOutCubic(clamp((t - L[1]) / (E[2] - L[1] + 0.4)));
    const year = Math.max(1, Math.round(lerp(1, 2026, yearU))), money = year >= 2026 ? 739996500 : year * 365.25 * 1000;
    const partA = 1 - clamp((t - L[6] + 0.1) / 0.4);
    if (partA > 0) {
      ctx.save(); ctx.globalAlpha = partA;
      // the deal, on screen from frame 0
      bigSticker(ctx, t, -0.1, '$1,000', 560, 300, GOLD, 120);
      text(ctx, 'every day', 560, 400, { size: 56 });
      chip(ctx, 'since the year 1 AD', 560, 480, SKY, 34, INK, fadeIn(t, L[1] - 0.2));
      // year counter + money counter
      sticker(ctx, 1000, 200, 760, 300, 30, WHITE, 10, 6);
      chip(ctx, `YEAR ${year}`, 1180, 262, GOLD, 30);
      const ms = '$' + fmt(money), sz = fit(ctx, ms, 680, 92);
      text(ctx, ms, 1380, 420, { size: sz, color: INK });
      // progress toward a billion
      const bx = 260, bw = 1400, by = 640;
      sticker(ctx, bx, by, bw, 70, 35, CREAM, 6, 5);
      const fw = Math.max(0, bw * (money / 1e9));
      if (fw > 10) rr(ctx, bx, by, fw, 70, 35, GREEN, INK, 5);
      text(ctx, 'GOAL: $1,000,000,000', bx + bw - 20, by - 26, { size: 34, align: 'right', color: t >= L[3] ? RED : INK });
      text(ctx, '$0', bx, by - 26, { size: 30, align: 'left', color: MUTED });
      if (t >= L[3] && t < L[4]) { const p = 1 + 0.06 * Math.sin((t - L[3]) * 10); ctx.save(); ctx.translate(bx + bw - 10, by + 35); ctx.scale(p, p); text(ctx, '?', 60, 26, { size: 90, color: RED }); ctx.restore(); }
      stamp(ctx, t, L[4], 'NOT EVEN CLOSE', 1040, 860, RED, 76, -0.08);
      if (t >= L[5]) { popChip(ctx, t, L[5], '≈ $740 million', bx + fw / 2, by + 140, GREEN, 36, WHITE); popChip(ctx, t, L[5] + 0.5, '$260 million short', bx + fw + (bw - fw) / 2, by + 140, RED, 30, WHITE, 0.02); }
      ctx.restore();
    }
    // title card
    const partB = clamp((t - L[6]) / 0.4);
    if (partB > 0) {
      ctx.save(); ctx.globalAlpha = partB;
      text(ctx, 'How much is a', SX, 300, { size: 96 });
      const k = stampK(t, L[6] + 0.2); ctx.save(); ctx.translate(SX, 470); ctx.scale(k, k); ctx.rotate(-0.03); text(ctx, 'BILLION?', 0, 0, { size: 200, color: GREEN_D }); ctx.restore();
      if (t >= L[7]) { const a = clamp((t - L[7]) / 0.3) * (1 - clamp((t - L[8]) / 0.2)); ctx.save(); ctx.globalAlpha *= a; text(ctx, "don't imagine it...", SX, 640, { size: 64, color: MUTED }); ctx.restore(); }
      if (t >= L[8]) bigSticker(ctx, t, L[8], 'SEE IT.', SX, 680, GOLD, 100, INK, 0.03);
      // teaser: a stack of cash beside a skyscraper
      if (t >= L[9]) {
        const u = ease.outCubic(clamp((t - L[9]) / 2.5)), gy = 960;
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1250, gy); ctx.lineTo(1700, gy); ctx.stroke();
        burj(ctx, 1560, gy, 210 * clamp((t - L[9]) / 0.5), INK);
        const sh = 260 * u; rr(ctx, 1380, gy - sh, 50, sh, 4, GREEN, INK, 4);
        if (u > 0.95) text(ctx, '?', 1405, gy - sh - 20, { size: 64, color: GREEN_D });
      }
      ctx.restore();
    }
    narrator(ctx, t, t >= L[4] && t < L[6] ? 'sad' : t >= L[10] ? 'wow' : 'happy');
  }
  // Burj Khalifa-ish silhouette: stepped tower with a spire, height h px, base at (x, gy)
  function burj(ctx, x, gy, h, color = INK, a = 1) {
    if (h <= 0.5 || a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color;
    const w = Math.max(3, h * 0.17), tiers = [[1.2, 0, 0.12], [1, 0.12, 0.3], [0.78, 0.3, 0.5], [0.56, 0.5, 0.68], [0.36, 0.68, 0.82], [0.2, 0.82, 0.9]];
    for (const [k, y0, y1] of tiers) { const ww = w * k; ctx.fillRect(x - ww / 2, gy - h * y1, ww, h * (y1 - y0) + 1); }
    ctx.beginPath(); ctx.moveTo(x - Math.max(1, w * 0.06), gy - h * 0.9); ctx.lineTo(x, gy - h); ctx.lineTo(x + Math.max(1, w * 0.06), gy - h * 0.9); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - Math.max(0.8, w * 0.05), gy - h * 0.95, Math.max(1.6, w * 0.1), h * 0.15);
    ctx.restore();
  }

  // =============== 1 · TIME ===============
  function dial(ctx, x, y, r, spin, fill, label, value, valueColor = INK) {
    sticker(ctx, x - r, y - r, 2 * r, 2 * r, r, WHITE, 9, 6);
    ctx.strokeStyle = FAINT; ctx.lineWidth = 4;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); ctx.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); ctx.stroke(); }
    ctx.fillStyle = fill; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 0.72, -Math.PI / 2, -Math.PI / 2 + (spin % 1) * Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    const a = -Math.PI / 2 + spin * Math.PI * 2;
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
    rr(ctx, x - 22, y - r - 34, 44, 26, 6, INK);
    text(ctx, label, x, y + r + 60, { size: 40 });
    if (value) text(ctx, value, x, y + r + 120, { size: 54, color: valueColor });
  }
  function time(ctx, t, c) {
    const L = c.L;
    bg(ctx, t, SKY);
    const partA = 1 - clamp((t - L[13] + 0.2) / 0.4);
    if (partA > 0) {
      ctx.save(); ctx.globalAlpha = partA;
      const showDials = 1 - clamp((t - L[9]) / 0.4);
      if (showDials > 0) {
        ctx.save(); ctx.globalAlpha *= showDials;
        const spinA = t < L[2] ? 0 : t < L[3] ? (t - L[2]) * 4 : (L[3] - L[2]) * 4;
        dial(ctx, 560, 470, 175, spinA, SKY, '1,000,000 seconds', t >= L[3] ? '= 11.5 days' : t >= L[2] ? 'counting...' : '', SKY === INK ? INK : '#1D6FB8');
        // a 12-day strip under the first dial
        if (t >= L[2]) { const n = t >= L[3] ? 12 : Math.floor(clamp((t - L[2]) / (L[3] - L[2])) * 11.5);
          for (let i = 0; i < 12; i++) { const x = 340 + i * 38, on = i < n; rr(ctx, x, 860, 30, 30, 6, on ? SKY : null, INK, 3); } }
        popChip(ctx, t, L[4], 'about a week and a half', 560, 950, CREAM, 28);
        if (t >= L[5]) {
          const k = popK(t, L[5]); ctx.save(); ctx.translate(1340, 470); ctx.scale(k, k); ctx.translate(-1340, -470);
          const spinB = t < L[7] ? 0.05 * (t - L[5]) : (t - L[7]) * 9 + 0.05 * (L[7] - L[5]);
          dial(ctx, 1340, 470, 175, t >= L[8] ? (L[8] - L[7]) * 9 + 0.05 * (L[7] - L[5]) : spinB, GREEN, '1,000,000,000 seconds', t >= L[8] ? '= 31.7 years' : '', GREEN_D);
          ctx.restore();
          popChip(ctx, t, L[6], 'a few months?', 1080, 300, CREAM, 30, INK, -0.08, L[8]);
          popChip(ctx, t, L[6] + 0.8, 'a year?', 1610, 320, CREAM, 30, INK, 0.08, L[8]);
          sparkle(ctx, 1340, 700, t, L[8], GREEN, 50);
        }
        ctx.restore();
      }
      // to scale: 11 days vs 31.7 years
      const sc = clamp((t - L[9]) / 0.4);
      if (sc > 0) {
        ctx.save(); ctx.globalAlpha *= sc;
        const x0 = 230, x1 = 1690, y1 = 430, y2 = 640, u = ease.outCubic(clamp((t - L[9]) / 1.6));
        text(ctx, 'drawn to scale', SX, 300, { size: 34, weight: 800, color: MUTED });
        text(ctx, 'a million seconds', x0, y1 - 40, { size: 38, align: 'left' });
        rr(ctx, x0, y1, Math.max(4, (x1 - x0) / 1000), 70, 2, SKY, INK, 3);
        arrow(ctx, x0 + 180, y1 + 35, x0 + 30, y1 + 35, RED, 5); text(ctx, '11 days — this tiny sliver', x0 + 200, y1 + 48, { size: 34, align: 'left', color: RED });
        text(ctx, 'a billion seconds', x0, y2 - 40, { size: 38, align: 'left' });
        sticker(ctx, x0, y2, (x1 - x0) * u, 70, 12, GREEN, 6, 4);
        if (u > 0.98) text(ctx, '31.7 years', x1 - 20, y2 + 50, { size: 40, align: 'right', color: WHITE });
        bigSticker(ctx, t, L[11], '× 1,000', SX, 900, GOLD, 90, INK, -0.03);
        ctx.restore();
      }
      ctx.restore();
    }
    // the heart
    const partB = clamp((t - L[13]) / 0.4);
    if (partB > 0) {
      ctx.save(); ctx.globalAlpha = partB;
      const beat = Math.pow(Math.max(0, Math.sin((t - L[13]) * Math.PI * (70 / 60))), 8), k = 1 + 0.12 * beat;
      ctx.save(); ctx.translate(560, 540); ctx.scale(k * 2.2, k * 2.2); heart(ctx); ctx.restore();
      text(ctx, '70 beats a minute', 560, 830, { size: 44 });
      bigSticker(ctx, t, L[14], '1 billion beats ≈ 27 years', 1290, 470, GREEN, 56, WHITE, -0.02);
      bigSticker(ctx, t, L[15], '1 million beats ≈ 10 days', 1290, 690, SKY, 56, INK, 0.02);
      ctx.restore();
    }
    narrator(ctx, t, t >= c.L[8] && t < c.L[9] + 1 ? 'wow' : 'happy');
  }
  function heart(ctx) {
    ctx.fillStyle = INK; ctx.beginPath(); heartPath(ctx, 5, 6); ctx.fill();
    ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); heartPath(ctx, 0, 0); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-30, -30, 18, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  }
  function heartPath(ctx, dx, dy) { ctx.moveTo(dx, dy + 60); ctx.bezierCurveTo(dx - 90, dy, dx - 60, dy - 70, dx, dy - 30); ctx.bezierCurveTo(dx + 60, dy - 70, dx + 90, dy, dx, dy + 60); ctx.closePath(); }

  // =============== 2 · SPEND ===============
  function icon(ctx, kind, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 4; ctx.strokeStyle = INK;
    if (kind === 'phone') { rr(ctx, -22, -38, 44, 76, 10, '#2B2B33', INK, 4); rr(ctx, -16, -30, 32, 56, 4, SKY); }
    else if (kind === 'plate') { ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(0, 0, 38, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill(); ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(10, -8, 8, 0, 7); ctx.fill(); }
    else if (kind === 'plane') { ctx.fillStyle = WHITE; ctx.beginPath(); ctx.moveTo(-40, 4); ctx.lineTo(30, -6); ctx.quadraticCurveTo(44, 0, 30, 6); ctx.lineTo(-40, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = SKY; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-24, -30); ctx.lineTo(-14, -30); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (kind === 'gift') { rr(ctx, -34, -20, 68, 54, 6, RED, INK, 4); rr(ctx, -38, -34, 76, 18, 4, RED, INK, 4); ctx.fillStyle = GOLD; ctx.fillRect(-6, -34, 12, 68); ctx.strokeRect(-6, -34, 12, 68); }
    ctx.restore();
  }
  function wallet(ctx, x, y, amount, label, color) {
    sticker(ctx, x - 330, y - 150, 660, 300, 34, WHITE, 10, 6);
    chip(ctx, label, x - 170, y - 146, color, 26);
    const s = '$' + fmt(Math.max(0, amount)), sz = fit(ctx, s, 600, 96);
    text(ctx, s, x, y + 40, { size: sz, color: amount <= 0 ? RED : INK });
  }
  function spend(ctx, t, c) {
    const L = c.L;
    bg(ctx, t, RED);
    const A = win(t, c.t, L[6] - 0.3), B = win(t, L[6] - 0.3, L[11] - 0.3), C = win(t, L[11] - 0.3, L[16] - 0.3), D = clamp((t - L[16] + 0.3) / 0.35) * (1 - clamp((t - L[17] - 1.2) / 0.35));
    if (A > 0) {
      ctx.save(); ctx.globalAlpha = A;
      const u = clamp((t - L[2]) / (L[5] - L[2])), day = t >= L[5] ? 1000 : Math.floor(ease.inQuad(u) * 1000);
      wallet(ctx, 620, 500, 1e6 - day * 1000, 'YOUR MILLION', GOLD);
      popChip(ctx, t, L[1], 'RULE: spend $1,000 every day', 620, 300, RED, 32, WHITE);
      if (t >= L[2]) chip(ctx, `DAY ${day}`, 620, 720, CREAM, 36);
      // things fly out of the wallet
      if (t >= L[3]) for (let i = 0; i < 9; i++) {
        const t0 = L[3] + i * 0.55, a = (t - t0) / 1.6; if (a < 0 || a > 1) continue;
        const kinds = ['phone', 'plate', 'plane'], x = 980 + a * 520 + 40 * Math.sin(i), y = 520 - Math.sin(a * Math.PI) * 220 + i % 3 * 60;
        ctx.save(); ctx.globalAlpha *= 1 - a * a; icon(ctx, kinds[i % 3], x, y, 1.3); text(ctx, '−$1,000', x, y + 80, { size: 30, color: RED }); ctx.restore();
      }
      bigSticker(ctx, t, L[5], '1,000 days ≈ 2.7 years', 1330, 830, GOLD, 56, INK, 0.02);
      ctx.restore();
    }
    if (B > 0) {
      ctx.save(); ctx.globalAlpha = B;
      const u = clamp((t - L[7]) / (L[10] + 1.5 - L[7])), yrs = ease.inOutQuad(u) * 2738;
      wallet(ctx, SX, 380, 1e9 - yrs * 365250, 'YOUR BILLION', GREEN_L);
      // timeline: ~712 BC → today
      const x0 = 240, x1 = 1680, y = 790;
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      const X = (yr) => lerp(x0, x1, (yr + 712) / 2738);
      for (const [yr, lab, col] of [[-712, 'start: ~712 BC', RED], [1, 'year 1', MUTED], [2026, 'today', GREEN_D]]) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(yr), y, 12, 0, 7); ctx.fill(); text(ctx, lab, X(yr), y + 56, { size: 30, color: col });
      }
      const px = lerp(x0, x1, ease.inOutQuad(u)); coin(ctx, px, y - 40, 26, u * 20);
      text(ctx, `${fmt(yrs)} years of spending`, px, y - 90, { size: 32, alpha: fadeIn(t, L[7]) });
      if (t >= L[9]) { const a = fadeIn(t, L[9]); ctx.save(); ctx.globalAlpha *= a; column(ctx, X(-712) + 10, y - 30, 70); text(ctx, 'Rome: a small town', X(-712) + 130, y - 150, { size: 30, color: MUTED }); ctx.restore(); }
      popChip(ctx, t, L[8], '≈ 2,700 years', 1450, 620, GREEN, 34, WHITE);
      ctx.restore();
    }
    if (C > 0) {
      ctx.save(); ctx.globalAlpha = C;
      const u = clamp((t - L[12]) / (L[13] + 1.5 - L[12])), day = Math.floor(ease.inQuad(u) * 1000);
      wallet(ctx, 620, 430, 1e9 - day * 1e6, 'A BILLIONAIRE GIVES', GOLD);
      chip(ctx, 'gives away $1,000,000 every day', 620, 250, RED, 30, WHITE);
      if (t >= L[12]) chip(ctx, `DAY ${day}`, 620, 650, CREAM, 34);
      for (let i = 0; i < 6; i++) { const t0 = L[12] + i * 0.6, a = (t - t0) / 1.4; if (a < 0 || a > 1) continue; ctx.save(); ctx.globalAlpha *= 1 - a; icon(ctx, 'gift', 1000 + a * 400, 420 - Math.sin(a * Math.PI) * 180, 1.3); ctx.restore(); }
      bigSticker(ctx, t, L[13], 'almost 3 years', 1380, 430, GOLD, 64, INK, 0.03);
      // the pattern table
      if (t >= L[14]) {
        const a = fadeIn(t, L[14]); ctx.save(); ctx.globalAlpha *= a;
        sticker(ctx, 300, 760, 1320, 210, 26, WHITE, 8, 5);
        text(ctx, '$1,000 a day   →   a million lasts ≈ 3 years', SX, 840, { size: 40 });
        text(ctx, '$1,000,000 a day   →   a billion lasts ≈ 3 years', SX, 920, { size: 40, color: GREEN_D });
        ctx.restore();
        popChip(ctx, t, L[15], '× 1,000 bigger', 1560, 730, GOLD, 30, INK, 0.05);
      }
      ctx.restore();
    }
    if (D > 0) {
      ctx.save(); ctx.globalAlpha = D;
      const k = popK(t, L[16] - 0.2); ctx.save(); ctx.translate(SX, 520); ctx.scale(k, k);
      sticker(ctx, -560, -180, 1120, 300, 60, WHITE, 12, 6);
      ctx.fillStyle = WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-300, 118); ctx.lineTo(-360, 230); ctx.lineTo(-200, 118); ctx.fill(); ctx.stroke();
      ctx.fillStyle = WHITE; ctx.fillRect(-296, 112, 92, 12);
      text(ctx, 'With a billion dollars...', 0, -60, { size: 56, color: MUTED });
      text(ctx, 'would you still work?', 0, 50, { size: 84 });
      ctx.restore();
      chip(ctx, 'Tell me in the comments ↓', SX, 880, GOLD, 36, INK, fadeIn(t, L[16] + 1.5));
      ctx.restore();
    }
    narrator(ctx, t, t >= L[5] && t < L[6] ? 'sad' : 'happy');
  }
  function column(ctx, x, gy, h) {
    ctx.fillStyle = WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillRect(x - h * 0.2, gy - h, h * 0.4, h); ctx.strokeRect(x - h * 0.2, gy - h, h * 0.4, h);
    ctx.fillRect(x - h * 0.3, gy - h - 12, h * 0.6, 12); ctx.strokeRect(x - h * 0.3, gy - h - 12, h * 0.6, 12);
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * h * 0.1, gy - h + 4); ctx.lineTo(x + i * h * 0.1, gy - 4); ctx.stroke(); }
  }

  // =============== 3 · SEE IT (the money stack) ===============
  const GY = 930; // ground line
  const lenFmt = (m) => m < 0.01 ? `${(m * 1000).toFixed(2)} mm` : m < 0.995 ? `${Math.round(m * 100)} cm` : m < 999.5 ? `${m < 10 ? (+m.toFixed(2)).toString() : Math.round(m)} m` : m < 9995 ? `${(+(m / 1000).toFixed(2)).toString()} km` : `${fmt(m / 1000)} km`;
  function seeStack(c, t) {
    const L = c.L, E = c.E;
    if (t < L[5]) return { h: 0, label: '' };
    if (t < L[9]) return { h: 1.092 * ease.outCubic(clamp((t - L[5] - 0.2) / Math.max(0.5, E[6] - L[5] - 0.2))), cash: '$1,000,000', bills: '$100' };
    if (t < L[15]) { const u = ease.inOutQuad(clamp((t - L[10]) / Math.max(1, L[11] - L[10] + 0.2))); return { h: 1.092 * Math.pow(1000, u), cash: u > 0.999 ? '$1,000,000,000' : '$' + fmt(1e6 * Math.pow(1000, u)), bills: '$100' }; }
    const u = ease.inOutQuad(clamp((t - L[15] - 0.3) / Math.max(1, L[16] - L[15] + 0.4))); return { h: 1092 * Math.pow(100, u), cash: '$1,000,000,000', bills: '$1' };
  }
  function niceStep(span) { const p = Math.pow(10, Math.floor(Math.log10(span))), r = span / p; return (r < 2 ? 1 : r < 5 ? 2 : 5) * p; }
  function see(ctx, t, c) {
    const L = c.L;
    bg(ctx, t, GREEN_L);
    // phase 1: one bill → its thickness → a 100-bill bundle
    const P1 = 1 - clamp((t - L[5] + 0.3) / 0.35);
    if (P1 > 0) {
      ctx.save(); ctx.globalAlpha = P1;
      const edge = clamp((t - L[2]) / 0.5), bundle = clamp((t - L[3]) / 0.5);
      if (bundle < 1) {
        ctx.save(); ctx.globalAlpha *= 1 - bundle;
        if (t >= L[1]) { const k = popK(t, L[1]); ctx.save(); ctx.translate(SX, 520); ctx.scale(k, k * lerp(1, 0.04, ease.inOutCubic(edge))); bill(ctx, 0, 0, 780); ctx.restore(); }
        if (edge > 0.6) {
          const a = clamp((edge - 0.6) / 0.4); ctx.save(); ctx.globalAlpha *= a;
          arrow(ctx, SX + 440, 420, SX + 440, 505, RED, 5); arrow(ctx, SX + 440, 640, SX + 440, 535, RED, 5);
          bigSticker(ctx, t, L[2] + 0.4, '≈ 0.11 mm', SX + 440, 360, CREAM, 56, INK, 0.02);
          ctx.restore();
        }
        ctx.restore();
      }
      if (bundle > 0) {
        ctx.save(); ctx.globalAlpha *= bundle;
        const n = Math.floor(clamp((t - L[3]) / 1.2) * 100);
        for (let i = 0; i < n; i++) { const y = 700 - i * 3.2; rr(ctx, SX - 330, y, 660, 3.2, 1, i % 2 ? '#CFE8C8' : '#B5DDB0'); }
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(SX - 330, 703 - n * 3.2, 660, n * 3.2);
        if (n >= 100) { rr(ctx, SX - 60, 700 - 330, 120, 333, 6, 'rgba(255,194,61,0.85)', INK, 4); }
        text(ctx, `${n} bills`, SX, 780, { size: 40, color: MUTED });
        bigSticker(ctx, t, L[3] + 1.2, '$10,000', SX, 300, GREEN, 80, WHITE);
        if (t >= L[4]) { arrow(ctx, SX + 420, 380, SX + 420, 360 - 2, RED, 4); popChip(ctx, t, L[4], '≈ 1 cm · fits in a pocket', SX + 470, 560, CREAM, 30, INK, 0.04); }
        ctx.restore();
      }
      ctx.restore();
    }
    // phases 2–4: the zooming stack
    const Z = clamp((t - L[5] + 0.3) / 0.35);
    if (Z > 0) {
      ctx.save(); ctx.globalAlpha = Z;
      const st = seeStack(c, t), h = Math.max(st.h, 0.01);
      const view = Math.max(1.5, h * 1.18), ppm = 640 / view, stackX = 820;
      // ruler
      const step = niceStep(view / 5);
      ctx.strokeStyle = FAINT; ctx.lineWidth = 2; ctx.fillStyle = MUTED;
      for (let v = step; v < view; v += step) { const y = GY - v * ppm; ctx.beginPath(); ctx.moveTo(250, y); ctx.lineTo(1650, y); ctx.stroke(); text(ctx, lenFmt(v), 235, y + 10, { size: 26, weight: 800, color: MUTED, align: 'right' }); }
      // space line (100 km)
      if (100000 < view) { const y = GY - 100000 * ppm; ctx.save(); ctx.strokeStyle = PLUM; ctx.lineWidth = 5; ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.moveTo(250, y); ctx.lineTo(1650, y); ctx.stroke(); ctx.restore(); text(ctx, 'SPACE STARTS HERE · 100 km', 1640, y - 16, { size: 30, color: PLUM, align: 'right' }); ctx.fillStyle = 'rgba(23,23,40,0.06)'; ctx.fillRect(250, 0, 1400, y); }
      // ground
      ctx.fillStyle = '#E6DCC6'; ctx.fillRect(0, GY, W, H - GY); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, GY); ctx.lineTo(W, GY); ctx.stroke();
      // references, at true scale
      const kid = 1.1 * ppm; if (kid > 3) { person(ctx, stackX + 190, GY, kid, '#2B2B33'); if (kid > 120 && t < L[9] + 1) text(ctx, '5-year-old · 1.1 m', stackX + 190 + kid * 0.2, GY - kid * 0.95, { size: 28, color: MUTED, align: 'left' }); }
      if (t >= L[8] && kid > 60) { const bs = kid * 0.45; rr(ctx, stackX + 330, GY - bs, bs * 0.8, bs, bs * 0.15, RED, INK, 4); rr(ctx, stackX + 330 + bs * 0.15, GY - bs * 0.7, bs * 0.5, bs * 0.3, 6, '#FF8A80', INK, 3); text(ctx, '10 kg', stackX + 330 + bs * 0.4, GY - bs - 18, { size: 30 }); }
      if (t >= L[12]) { const bh = 828 * ppm; burj(ctx, stackX + 300, GY, bh, INK, fadeIn(t, L[12], 0.5)); if (bh > 60) text(ctx, 'Burj Khalifa · 828 m', stackX + 300, GY - bh - 24, { size: 30, alpha: fadeIn(t, L[12], 0.5) }); }
      // the stack
      const sh = h * ppm, sw = Math.max(16, Math.min(150, 0.156 * ppm));
      if (sh > 0.5) {
        ctx.fillStyle = INK; ctx.fillRect(stackX - sw / 2 + 6, GY - sh + 6, sw, sh - 6);
        ctx.fillStyle = st.bills === '$1' ? '#9CCB94' : GREEN; ctx.fillRect(stackX - sw / 2, GY - sh, sw, sh);
        const band = 0.0109 * ppm; // a $10k bundle is ~1.1 cm
        if (band > 5) { ctx.strokeStyle = 'rgba(23,23,28,0.25)'; ctx.lineWidth = 1.5; for (let y = GY - band; y > GY - sh; y -= band) { ctx.beginPath(); ctx.moveTo(stackX - sw / 2, y); ctx.lineTo(stackX + sw / 2, y); ctx.stroke(); } }
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(stackX - sw / 2, GY - sh, sw, sh);
        // the live label
        const ly = Math.max(250, GY - sh - 30);
        chip(ctx, `${st.cash} in ${st.bills} bills`, stackX - 40, ly - 50, st.bills === '$1' ? '#CFE8C8' : GOLD, 28);
        text(ctx, lenFmt(h), stackX - 40, ly + 26, { size: 50, color: GREEN_D });
      }
      // callouts
      popChip(ctx, t, L[8], 'about 10 kg', 1430, 420, CREAM, 32, INK, 0.04, L[9]);
      bigSticker(ctx, t, L[11], 'over 1 km tall', 1450, 330, GREEN, 64, WHITE, 0.03, 1 - clamp((t - L[13]) / 0.3));
      if (t >= L[13] && t < L[15]) {
        const a = fadeIn(t, L[13]) * (1 - clamp((t - L[15] + 0.3) / 0.3)); ctx.save(); ctx.globalAlpha *= a;
        sticker(ctx, 1290, 420, 460, 320, 26, WHITE, 9, 5); elephant(ctx, 1430, 610, 0.62); elephant(ctx, 1640, 610, 0.62); text(ctx, '≈ 10 tonnes', 1520, 710, { size: 44 });
        ctx.restore();
      }
      stamp(ctx, t, L[14], "CAN'T LIFT IT", 520, 700, RED, 56, -0.1, 1 - clamp((t - L[15] + 0.2) / 0.3));
      bigSticker(ctx, t, L[18], 'A BILLION REACHES SPACE', SX, 610, GOLD, 64, INK, -0.02);
      ctx.restore();
    }
    narrator(ctx, t, t >= L[11] && t < L[11] + 2 ? 'wow' : t >= L[17] ? 'wow' : 'happy');
  }
  function elephant(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#9C9AA6'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, 120, 70, 0, 0, 7); ctx.fill(); ctx.stroke();
    for (const lx of [-80, -40, 40, 80]) { ctx.fillRect(lx - 14, 40, 28, 50); ctx.strokeRect(lx - 14, 40, 28, 50); }
    ctx.beginPath(); ctx.arc(-120, -20, 48, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-92, -30, 26, 38, 0.2, 0, 7); ctx.fillStyle = '#B5B3BE'; ctx.fill(); ctx.stroke();
    ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-160, -10); ctx.quadraticCurveTo(-190, 40, -170, 80); ctx.stroke();
    ctx.lineWidth = 10; ctx.strokeStyle = '#9C9AA6'; ctx.beginPath(); ctx.moveTo(-160, -10); ctx.quadraticCurveTo(-190, 40, -170, 80); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-132, -32, 5, 0, 7); ctx.fill();
    ctx.restore();
  }

  // =============== 4 · EARN ===============
  function earn(ctx, t, c) {
    const L = c.L;
    bg(ctx, t, PLUM);
    const A = 1 - clamp((t - L[4] + 0.2) / 0.35), B = win(t, L[4] - 0.2, L[8] - 0.3), C = clamp((t - L[8] + 0.3) / 0.35);
    if (A > 0) {
      ctx.save(); ctx.globalAlpha = A;
      person(ctx, 400, 760, 300, '#2B2B33');
      popChip(ctx, t, c.t + 0.6, 'a typical full-time worker', 400, 360, CREAM, 28);
      bigSticker(ctx, t, L[1], '$65,000 / year', 1150, 380, GOLD, 72);
      text(ctx, 'US median, full-time (BLS, 2026)', 1150, 470, { size: 26, weight: 800, color: MUTED, alpha: fadeIn(t, L[1]) });
      if (t >= L[2]) {
        const n = Math.floor(clamp((t - L[2]) / 2.2) * 40);
        for (let i = 0; i < n; i++) { const x = 640 + (i % 20) * 52, y = 640 + Math.floor(i / 20) * 64; coin(ctx, x, y, 20); }
        text(ctx, `${n} years`, 1160, 800, { size: 40, color: MUTED });
        bigSticker(ctx, t, L[2] + 2.3, '≈ $2.6 million', 1160, 900, GREEN, 60, WHITE);
      }
      ctx.restore();
    }
    if (B > 0) {
      ctx.save(); ctx.globalAlpha = B;
      text(ctx, '1 lifetime of work', 360, 300, { size: 40 });
      sticker(ctx, 300, 330, 120, 50, 10, GREEN, 5, 4);
      text(ctx, '= $2.6M', 520, 368, { size: 36, align: 'left' });
      // 385 lifetimes, as little people
      const n = t >= L[5] ? Math.floor(clamp((t - L[5]) / 3) * 385) : 0;
      for (let i = 0; i < n; i++) { const col = i % 35, row = Math.floor(i / 35); person(ctx, 320 + col * 27, 480 + row * 40, 33, i === 0 ? GREEN_D : '#2B2B33'); }
      if (t >= L[5]) text(ctx, `${n} lifetimes`, 1280, 370, { size: 40, color: PLUM });
      bigSticker(ctx, t, L[5] + 0.2, '≈ 15,000 years', 1280, 260, PLUM, 60, WHITE, 0.02);
      if (t >= L[7]) { const a = fadeIn(t, L[7]); ctx.save(); ctx.globalAlpha *= a; sticker(ctx, 1320, 480, 420, 320, 26, WHITE, 9, 5); mammoth(ctx, 1540, 670, 0.8); text(ctx, '15,000 years ago', 1530, 770, { size: 34 }); ctx.restore(); }
      ctx.restore();
    }
    if (C > 0) {
      ctx.save(); ctx.globalAlpha = C;
      person(ctx, 420, 780, 320, '#2B2B33');
      ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(360, 448); ctx.lineTo(370, 400); ctx.lineTo(395, 430); ctx.lineTo(420, 390); ctx.lineTo(445, 430); ctx.lineTo(470, 400); ctx.lineTo(480, 448); ctx.closePath(); ctx.fill(); ctx.stroke();
      chip(ctx, 'dream job', 420, 360, GOLD, 30);
      bigSticker(ctx, t, L[8] + 0.3, '$1,000,000 / year', 1150, 380, GOLD, 70);
      if (t >= L[10]) { arrow(ctx, 1150, 470, 1150, 560, INK, 6); bigSticker(ctx, t, L[10], '1,000 years', 1150, 680, PLUM, 84, WHITE, 0.02); }
      stamp(ctx, t, L[11], 'NOT FROM A PAYCHECK', SX, 900, RED, 60, -0.05);
      ctx.restore();
    }
    narrator(ctx, t, t >= L[5] && t < L[8] ? 'nervous' : 'happy');
  }
  function mammoth(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#8A5A3C'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-130, 20); ctx.quadraticCurveTo(-120, -110, 0, -110); ctx.quadraticCurveTo(110, -110, 120, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const lx of [-90, -45, 45, 90]) { ctx.fillRect(lx - 16, 10, 32, 60); ctx.strokeRect(lx - 16, 10, 32, 60); }
    ctx.beginPath(); ctx.arc(-120, -50, 50, 0, 7); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-160, -30); ctx.quadraticCurveTo(-190, 30, -165, 70); ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#8A5A3C'; ctx.stroke();
    ctx.lineWidth = 9; ctx.strokeStyle = '#F6EFE6'; ctx.beginPath(); ctx.moveTo(-145, -20); ctx.quadraticCurveTo(-200, 10, -190, -50); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-128, -62, 5, 0, 7); ctx.fill();
    ctx.restore();
  }

  // =============== 5 · BRAIN ===============
  function brain(ctx, t, c) {
    const L = c.L;
    bg(ctx, t, SKY);
    const A = 1 - clamp((t - L[6] + 0.2) / 0.35), B = win(t, L[6] - 0.2, L[10] - 0.3), C = win(t, L[10] - 0.3, L[14] - 0.3), D = clamp((t - L[14] + 0.3) / 0.35);
    if (A > 0) {
      ctx.save(); ctx.globalAlpha = A;
      const x0 = 260, x1 = 1660, y = 600;
      if (t >= L[1]) {
        ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, ease.outCubic(clamp((t - L[1]) / 0.8))), y); ctx.stroke();
        for (const [x, lab] of [[x0, '0'], [x1, '1 BILLION']]) { ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.lineTo(x, y + 26); ctx.stroke(); text(ctx, lab, x, y + 80, { size: 44 }); }
      }
      if (t >= L[2] && t < L[4]) { const x = SX + 220 * Math.sin((t - L[2]) * 1.6); text(ctx, '1 MILLION?', x, y - 120, { size: 52, color: PLUM }); arrow(ctx, x, y - 100, x, y - 30, PLUM, 6); }
      if (t >= L[3] && t < L[4]) { const left = Math.max(0, L[4] - t); ctx.save(); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(SX, 330, 60, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (left / (L[4] - L[3]))); ctx.stroke(); ctx.restore(); text(ctx, 'pause & guess', SX, 440, { size: 34, color: MUTED }); }
      if (t >= L[4]) {
        const x = x0 + (x1 - x0) / 1000, k = popK(t, L[4]);
        ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill(); ctx.restore();
        arrow(ctx, x + 120, y - 150, x + 12, y - 20, RED, 6);
        bigSticker(ctx, t, L[4] + 0.1, '1 million is HERE', x + 360, y - 200, RED, 56, WHITE, -0.02);
        popChip(ctx, t, L[5], 'almost touching zero', x + 340, y + 160, CREAM, 32);
      }
      ctx.restore();
    }
    if (B > 0) {
      ctx.save(); ctx.globalAlpha = B;
      const cols = 40, rows = 25, cs = 26, gx = SX - (cols * cs) / 2, gy = 270;
      const n = Math.floor(clamp((t - L[6] - 0.2) / 2) * 1000);
      for (let i = 0; i < n; i++) { const cx = gx + (i % cols) * cs, cy = gy + Math.floor(i / cols) * cs; rr(ctx, cx + 2, cy + 2, cs - 4, cs - 4, 4, i === 0 && t >= L[9] ? GOLD : 'rgba(25,184,106,0.55)'); }
      if (t >= L[7]) popChip(ctx, t, L[7], '1 square = $1 million', 1640, 300, CREAM, 28, INK, 0.05);
      if (t >= L[9]) { const p = 1 + 0.15 * Math.sin((t - L[9]) * 8); ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(gx + cs / 2, gy + cs / 2, 30 * p, 0, 7); ctx.stroke(); ctx.restore(); arrow(ctx, gx - 120, gy - 40, gx - 10, gy + 4, RED, 6); text(ctx, 'your million', gx - 130, gy - 56, { size: 34, color: RED }); }
      text(ctx, 'the whole billion = 1,000 squares', SX, gy + rows * cs + 70, { size: 40, alpha: fadeIn(t, L[6] + 1.5) });
      ctx.restore();
    }
    if (C > 0) {
      ctx.save(); ctx.globalAlpha = C;
      const flip = clamp((t - L[11] - 0.8) / 0.4);
      text(ctx, 'MILLION', SX, 420, { size: 150, color: GOLD_D });
      ctx.save(); ctx.globalAlpha *= flip; text(ctx, 'BILLION', SX, 600, { size: 150, color: GREEN_D }); ctx.restore();
      if (t >= L[11] + 1.2) { ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(SX - 300, 380, 85, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(SX - 300, 560, 85, 0, 7); ctx.stroke(); popChip(ctx, t, L[11] + 1.2, 'one letter apart', SX - 300, 740, RED, 30, WHITE); }
      if (t >= L[13]) { const sq = ease.inOutCubic(clamp((t - L[13] - 0.6) / 0.8)); for (const [s, lab, col] of [[-1, 'big', GOLD], [1, 'REALLY big', GREEN]]) { const w = G.measure(ctx, lab, 40, F, 900) + 60, x = 1400 + s * (lerp(300, 30, sq) + w / 2); ctx.save(); ctx.globalAlpha *= fadeIn(t, L[13]); sticker(ctx, x - w / 2, 770, w, 90, 45, col, 6, 5); text(ctx, lab, x, 830, { size: 40 }); ctx.restore(); } }
      ctx.restore();
    }
    if (D > 0) {
      ctx.save(); ctx.globalAlpha = D;
      const y1 = 430, y2 = 760, x0 = 220;
      text(ctx, '1 million', x0, y1 - 70, { size: 46, align: 'left' });
      sticker(ctx, x0, y1 - 20, 1.4, 40, 2, GOLD, 4, 3); rr(ctx, x0, y1 - 20, 14, 40, 4, GOLD, INK, 3);
      person(ctx, x0 + 40, y1 + 20, 70, '#2B2B33', fadeIn(t, L[15]));
      popChip(ctx, t, L[15], '= 1 km · a 10-minute walk', x0 + 420, y1 + 10, CREAM, 32);
      if (t >= L[16]) {
        const u = ease.inOutQuad(clamp((t - L[16]) / 2.4));
        text(ctx, '1 billion', x0, y2 - 90, { size: 46, align: 'left' });
        ctx.save(); ctx.setLineDash([2, 18]); ctx.lineCap = 'round'; ctx.strokeStyle = GREEN_D; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0, y2); ctx.bezierCurveTo(600, y2 - 120, 1100, y2 + 120, 1650, y2 - 20); ctx.stroke(); ctx.restore();
        const px = lerp(x0, 1650, u); person(ctx, px, y2 - 12, 70, '#2B2B33');
        bigSticker(ctx, t, L[16] + 0.3, '= 1,000 km', 1400, y2 - 170, GREEN, 56, WHITE, 0.03);
        popChip(ctx, t, L[17], 'walking all day, for over a month', 1180, y2 + 160, CREAM, 32);
      }
      ctx.restore();
    }
    narrator(ctx, t, t >= L[4] && t < L[6] ? 'wow' : 'happy');
  }

  // =============== 6 · HOW (owners) ===============
  function how(ctx, t, c) {
    const L = c.L;
    bg(ctx, t, GOLD);
    const A = 1 - clamp((t - L[5] + 0.2) / 0.35), B = win(t, L[5] - 0.2, L[12] - 0.3), C = win(t, L[12] - 0.3, L[14] - 0.3), D = win(t, L[14] - 0.3, L[19] - 0.3), E = clamp((t - L[19] + 0.3) / 0.35);
    if (A > 0) {
      ctx.save(); ctx.globalAlpha = A;
      const u = clamp((t - L[2]) / 1.6), n = Math.floor(ease.outCubic(u) * 3428);
      if (t >= L[2]) { bigSticker(ctx, t, L[2], fmt(n), 560, 460, GOLD, 150); text(ctx, 'billionaires', 560, 570, { size: 54 }); text(ctx, 'Forbes World’s Billionaires list, 2026', 560, 630, { size: 26, weight: 800, color: MUTED }); }
      if (t >= L[3]) {
        for (let i = 0; i < 360; i++) { const x = 1060 + (i % 24) * 26, y = 300 + Math.floor(i / 24) * 30; ctx.fillStyle = i === 187 ? GOLD_D : 'rgba(23,23,28,0.35)'; ctx.beginPath(); ctx.arc(x, y, i === 187 ? 10 : 7, 0, 7); ctx.fill(); }
        popChip(ctx, t, L[3], 'fewer than 1 in 2,000,000 people', 1360, 800, CREAM, 30);
      }
      stamp(ctx, t, L[4], 'NOT A SALARY', 560, 860, RED, 56, -0.07);
      ctx.restore();
    }
    if (B > 0) {
      ctx.save(); ctx.globalAlpha = B;
      const grow = ease.inOutCubic(clamp((t - L[9]) / 1.6));
      const bx = 520, gy = 820;
      // the stand → the drinks company
      if (grow < 1) { ctx.save(); ctx.globalAlpha *= 1 - grow; stand(ctx, bx, gy, 1); ctx.restore(); }
      if (grow > 0) { ctx.save(); ctx.globalAlpha *= grow; factory(ctx, bx, gy, lerp(0.3, 1, grow)); ctx.restore(); }
      text(ctx, t < L[9] ? 'worth $100' : 'worth $1,000,000,000', bx, gy + 70, { size: 40, color: t < L[9] ? INK : GREEN_D });
      // the pie: you own 1/10
      if (t >= L[6]) {
        const px = 1300, py = 610, r = 170 * (t >= L[9] ? lerp(1, 1.25, grow) : 1);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px + 8, py + 8, r, 0, 7); ctx.fill();
        ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
        ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(px, py); ctx.arc(px, py, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
        text(ctx, 'YOU OWN 1/10', px, py + r + 60, { size: 40 });
        const val = t < L[10] ? '$10' : '$100,000,000';
        if (t >= L[8]) bigSticker(ctx, t, t < L[10] ? L[8] : L[10], `your piece: ${val}`, px, 350, t < L[10] ? CREAM : GREEN, 52, t < L[10] ? INK : WHITE, 0.02);
        if (t >= L[7] && t < L[8]) { arrow(ctx, px + 220, py + 120, px + 220, py - 120, GREEN_D, 8); text(ctx, 'company grows → piece grows', px, py + r + 110, { size: 30, color: MUTED }); }
      }
      popChip(ctx, t, L[11], "the thing you owned grew", SX, 980 - 60, GOLD, 32);
      ctx.restore();
    }
    if (C > 0) {
      ctx.save(); ctx.globalAlpha = C;
      // vault ✗
      sticker(ctx, 300, 330, 420, 420, 40, '#C9C2B2', 10, 6); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(510, 540, 110, 0, 7); ctx.stroke();
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + t * 0.5; ctx.beginPath(); ctx.moveTo(510, 540); ctx.lineTo(510 + Math.cos(a) * 100, 540 + Math.sin(a) * 100); ctx.stroke(); }
      stamp(ctx, t, L[12] + 0.6, 'NOT CASH', 510, 560, RED, 64, -0.1);
      // value going up and down
      if (t >= L[13]) {
        const x0 = 900, x1 = 1650, y0 = 560, u = clamp((t - L[13]) / 3);
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, 300); ctx.lineTo(x0, 780); ctx.lineTo(x1, 780); ctx.stroke();
        ctx.strokeStyle = GREEN; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.beginPath();
        for (let i = 0; i <= 60 * u; i++) { const x = x0 + (i / 60) * (x1 - x0), v = Math.sin(i * 0.35) * 60 + Math.sin(i * 0.11) * 90 - i * 2; i ? ctx.lineTo(x, y0 + v) : ctx.moveTo(x, y0 + v); }
        ctx.stroke();
        text(ctx, 'value of what they own', 1270, 840, { size: 32, color: MUTED });
        text(ctx, '▲ up', 1640, 320, { size: 34, color: GREEN_D, align: 'right' }); text(ctx, '▼ down', 1640, 740, { size: 34, color: RED, align: 'right' });
      }
      ctx.restore();
    }
    if (D > 0) {
      ctx.save(); ctx.globalAlpha = D;
      globe(ctx, 470, 560, 230, t);
      popChip(ctx, t, L[15], '8+ billion people', 470, 880, CREAM, 32);
      if (t >= L[16]) { text(ctx, '$1 billion, split between everyone', 1270, 380, { size: 44 }); bigSticker(ctx, t, L[16] + 0.8, '≈ 12¢ each', 1270, 520, CREAM, 72); coin(ctx, 1530, 500, 30); }
      if (t >= L[17]) { text(ctx, 'all billionaires: ≈ $20 trillion', 1270, 680, { size: 40, alpha: fadeIn(t, L[17]) }); }
      bigSticker(ctx, t, L[18], '≈ $2,400 each', 1270, 820, GREEN, 72, WHITE, 0.02);
      ctx.restore();
    }
    if (E > 0) {
      ctx.save(); ctx.globalAlpha = E;
      text(ctx, 'The big lesson', SX, 360, { size: 60, color: MUTED });
      bigSticker(ctx, t, L[19] + 0.3, 'OWN THINGS THAT GROW', SX, 560, GOLD, 100);
      text(ctx, 'paycheck  →  slow      ·      owning  →  can grow faster (and can drop)', SX, 740, { size: 34, color: MUTED, alpha: fadeIn(t, L[19] + 1.5) });
      ctx.restore();
    }
    narrator(ctx, t, t >= L[10] && t < L[12] ? 'wow' : 'happy');
  }
  function stand(ctx, x, gy, s) {
    ctx.save(); ctx.translate(x, gy); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rr(ctx, -150, -160, 300, 160, 8, '#F7D64A', INK, 5);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? WHITE : RED; ctx.fillRect(-170 + i * 68, -300, 68, 50); }
    ctx.strokeRect(-170, -300, 340, 50); ctx.beginPath(); ctx.moveTo(-160, -250); ctx.lineTo(-160, -160); ctx.moveTo(160, -250); ctx.lineTo(160, -160); ctx.stroke();
    text(ctx, 'LEMONADE', 0, -70, { size: 40 }); ctx.restore();
  }
  function factory(ctx, x, gy, s) {
    ctx.save(); ctx.translate(x, gy); ctx.scale(s, s);
    rr(ctx, -260, -300, 520, 300, 8, '#E9E2D2', INK, 6);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = '#C9C2B2'; ctx.beginPath(); ctx.moveTo(-260 + i * 173, -300); ctx.lineTo(-260 + i * 173 + 86, -380); ctx.lineTo(-260 + i * 173 + 173, -300); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); }
    rr(ctx, 160, -520, 60, 220, 4, '#C9C2B2', INK, 6);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) rr(ctx, -220 + c * 90, -250 + r * 100, 60, 60, 6, SKY, INK, 4);
    text(ctx, 'DRINKS CO.', 0, -20, { size: 44 }); ctx.restore();
  }
  function globe(ctx, x, y, r, t) {
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + 8, y + 8, r, 0, 7); ctx.fill();
    ctx.fillStyle = SKY; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.fillStyle = GREEN;
    const o = (t * 30) % (r * 4);
    for (const [dx, dy, w, h] of [[-0.5, -0.3, 0.6, 0.45], [0.3, -0.1, 0.5, 0.7], [-0.2, 0.45, 0.4, 0.3], [1.3, 0.1, 0.6, 0.5]]) { ctx.beginPath(); ctx.ellipse(x + ((dx * r + o) % (r * 4)) - r * 1.2, y + dy * r, w * r, h * r * 0.6, 0.4, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  }

  // =============== 7 · TRILLION ===============
  function trillion(ctx, t, c) {
    const L = c.L;
    bg(ctx, t, PLUM);
    const A = 1 - clamp((t - L[2] + 0.2) / 0.35), B = win(t, L[2] - 0.2, L[4] - 0.3), C = clamp((t - L[4] + 0.3) / 0.35);
    if (A > 0) {
      ctx.save(); ctx.globalAlpha = A;
      // 1 cube = 1 billion → a 10×10×10 block = 1 trillion
      const n = t >= L[1] ? Math.floor(clamp((t - L[1]) / 1.8) * 1000) : 1, s = 26;
      for (let i = 0; i < n; i++) { const x = i % 10, z = Math.floor(i / 10) % 10, y = Math.floor(i / 100); iso(ctx, 1150 + (x - z) * s * 0.87, 760 - y * s + (x + z) * s * 0.5 - 200, s); }
      text(ctx, '1 cube = 1 billion', 520, 420, { size: 48 });
      if (t >= L[1]) bigSticker(ctx, t, L[1] + 1.9, '1,000 cubes = 1 TRILLION', 560, 600, PLUM, 54, WHITE);
      ctx.restore();
    }
    if (B > 0) {
      ctx.save(); ctx.globalAlpha = B;
      const x0 = 220, x1 = 1700, y = 640, X = (ya) => lerp(x1, x0, ya / 31700);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      text(ctx, 'years ago', SX, y + 120, { size: 30, color: MUTED });
      for (const [ya, lab, at] of [[0, 'today', -1], [5000, '~5,000: writing', 3], [6000, '~6,000: first cities', 3], [12000, '~12,000: farming', 3], [31700, '1 trillion seconds ago', 2]]) {
        if (at >= 0 && t < L[at]) continue; const x = X(ya), up = ya === 6000;
        ctx.fillStyle = ya === 31700 ? PLUM : INK; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
        text(ctx, lab, x, up ? y - 50 : y + 60, { size: 30, color: ya === 31700 ? PLUM : INK });
      }
      bigSticker(ctx, t, L[2] + 0.3, '≈ 31,700 years', 520, 400, PLUM, 64, WHITE);
      ctx.restore();
    }
    if (C > 0) {
      ctx.save(); ctx.globalAlpha = C;
      // earth curve + altitudes, to scale (0.42 px per km)
      const gy = 960, ppk = 0.62, u = ease.inOutQuad(clamp((t - L[5]) / 2.5)), hk = 1092 * u;
      ctx.fillStyle = '#121A33'; ctx.beginPath(); ctx.roundRect(60, 230, W - 120, gy - 230, 30); ctx.fill(); for (let i = 0; i < 80; i++) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(80 + hash(i) * (W - 160), 240 + hash(i + 3) * (gy - 260), 2.5, 2.5); }
      ctx.fillStyle = GREEN; ctx.beginPath(); ctx.ellipse(SX, gy + 1400, 2600, 1440, 0, 0, 7); ctx.fill(); ctx.strokeStyle = SKY; ctx.lineWidth = 10; ctx.stroke();
      for (const [km, lab, col] of [[100, 'space begins · 100 km', PLUM], [400, 'Space Station · ~400 km', SKY]]) { const y = gy - km * ppk; ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(200, y); ctx.lineTo(1720, y); ctx.stroke(); ctx.restore(); text(ctx, lab, 1710, y - 14, { size: 28, color: WHITE, align: 'right' }); }
      // ISS
      const iy = gy - 400 * ppk, ix = 1300 + 40 * Math.sin(t * 0.5); ctx.fillStyle = '#C9C2B2'; ctx.fillRect(ix - 30, iy - 8, 60, 16); ctx.fillStyle = SKY; ctx.fillRect(ix - 90, iy - 24, 50, 48); ctx.fillRect(ix + 40, iy - 24, 50, 48);
      const sh = hk * ppk; ctx.fillStyle = GREEN; ctx.fillRect(820, gy - sh, 26, sh); ctx.strokeStyle = WHITE; ctx.lineWidth = 3; ctx.strokeRect(820, gy - sh, 26, sh);
      if (t >= L[4]) { const ly = Math.max(330, Math.min(gy - 80, gy - sh + 40)); chip(ctx, '$1 trillion in $100 bills', 1060, ly - 60, GOLD, 28); text(ctx, `${fmt(hk)} km`, 1060, ly + 10, { size: 50, color: WHITE }); }
      popChip(ctx, t, L[6], 'way past the Space Station', 1200, 180, GOLD, 32);
      ctx.restore();
    }
    narrator(ctx, t, t >= L[5] ? 'wow' : 'happy');
  }
  function iso(ctx, x, y, s) {
    const h = s * 0.5;
    ctx.lineWidth = 1.2; ctx.strokeStyle = INK;
    ctx.fillStyle = GREEN_L; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.87, y - s + h); ctx.lineTo(x, y - s + 2 * h); ctx.lineTo(x - s * 0.87, y - s + h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GREEN; ctx.beginPath(); ctx.moveTo(x - s * 0.87, y - s + h); ctx.lineTo(x, y - s + 2 * h); ctx.lineTo(x, y + 2 * h - s + s); ctx.lineTo(x - s * 0.87, y + h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GREEN_D; ctx.beginPath(); ctx.moveTo(x + s * 0.87, y - s + h); ctx.lineTo(x, y - s + 2 * h); ctx.lineTo(x, y + 2 * h); ctx.lineTo(x + s * 0.87, y + h); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // =============== 8 · THE SECONDS TRICK ===============
  function trick(ctx, t, c) {
    const L = c.L;
    bg(ctx, t, SKY);
    const A = 1 - clamp((t - L[5] + 0.2) / 0.35), B = clamp((t - L[5] + 0.3) / 0.35);
    if (A > 0) {
      ctx.save(); ctx.globalAlpha = A;
      if (t >= L[1]) { chip(ctx, 'dollars', 640, 330, GREEN_L, 40); arrow(ctx, 790, 318, 1110, 318, INK, 8); chip(ctx, 'seconds', 1270, 330, SKY, 40); }
      const rows = [[2, '$1 million', '11 days'], [3, '$1 billion', '31 years'], [4, '$1 trillion', '31,700 years']];
      rows.forEach(([li, a, b], i) => {
        if (t < L[li]) return; const y = 500 + i * 150, k = popK(t, L[li]);
        ctx.save(); ctx.translate(SX, y); ctx.scale(k, k); ctx.translate(-SX, -y);
        sticker(ctx, 420, y - 60, 1080, 110, 24, WHITE, 7, 5); text(ctx, a, 640, y + 16, { size: 50 }); text(ctx, '→', SX, y + 16, { size: 50 }); text(ctx, b, 1280, y + 16, { size: 50, color: ['#1D6FB8', GREEN_D, PLUM][i] });
        ctx.restore();
      });
      ctx.restore();
    }
    if (B > 0) {
      ctx.save(); ctx.globalAlpha = B;
      for (const [x, title, amt, conv, col, t0] of [[560, 'PROJECT A', '$50 million', '≈ 1.6 years', SKY, L[5]], [1360, 'PROJECT B', '$50 billion', '≈ 1,600 years', PLUM, L[5] + 1.5]]) {
        if (t < t0) continue; const k = popK(t, t0);
        ctx.save(); ctx.translate(x, 470); ctx.scale(k, k); ctx.rotate(x < SX ? -0.02 : 0.02);
        sticker(ctx, -320, -200, 640, 400, 18, WHITE, 10, 6);
        rr(ctx, -320, -200, 640, 70, [18, 18, 0, 0], INK); text(ctx, 'THE DAILY NEWS', 0, -152, { size: 30, color: WHITE });
        text(ctx, title, 0, -60, { size: 40, color: MUTED }); text(ctx, amt, 0, 30, { size: 70 });
        for (let i = 0; i < 3; i++) rr(ctx, -260, 70 + i * 26, 520 - i * 90, 12, 6, FAINT);
        ctx.restore();
        if (t >= L[7]) bigSticker(ctx, t, L[7] + (x < SX ? 0 : 1.6), conv, x, 790, col, 60, x < SX ? INK : WHITE, 0.02);
      }
      stamp(ctx, t, L[6], 'NOT SIMILAR', SX, 300, RED, 50, -0.06, 1 - clamp((t - L[7]) / 0.3));
      popChip(ctx, t, L[8], 'same ending · 1,000× different', SX, 940, GOLD, 32);
      ctx.restore();
    }
    narrator(ctx, t, 'happy');
  }

  // =============== OUTRO + END SCREEN ===============
  function outro(ctx, t, c) {
    const L = c.L, ES = S.ENDSCREEN;
    bg(ctx, t, GREEN_L);
    if (t < ES) {
      const A = 1 - clamp((t - L[4] + 0.2) / 0.35), B = clamp((t - L[4] + 0.3) / 0.35);
      if (A > 0) {
        ctx.save(); ctx.globalAlpha = A;
        const cards = [[1, 'TIME', '1M sec = 11 days', '1B sec = 31 years', SKY], [2, '$', '1M = a backpack', '1B = taller than any building', GREEN_L], [3, '×', 'a billion is', '1,000 × a million', GOLD]];
        cards.forEach(([li, ic, a, b, col], i) => {
          if (t < L[li]) return; const x = 380 + i * 580, k = popK(t, L[li]);
          ctx.save(); ctx.translate(x, 560); ctx.scale(k, k); ctx.rotate((i - 1) * 0.02);
          sticker(ctx, -250, -230, 500, 460, 30, WHITE, 10, 6); rr(ctx, -250, -230, 500, 120, [30, 30, 0, 0], col); rr(ctx, -250, -230, 500, 120, [30, 30, 0, 0], null, INK, 6);
          text(ctx, ic, 0, -140, { size: 70 }); text(ctx, a, 0, 20, { size: fit(ctx, a, 440, 44) }); text(ctx, b, 0, 100, { size: fit(ctx, b, 440, 44), color: GREEN_D });
          ctx.restore();
        });
        ctx.restore();
      }
      if (B > 0) {
        ctx.save(); ctx.globalAlpha = B;
        text(ctx, 'in kid words', SX, 330, { size: 46, color: MUTED });
        bigSticker(ctx, t, L[4] + 0.4, 'a billion = a thousand millions', SX, 500, GOLD, 80);
        // subscribe
        if (t >= L[5]) {
          const sub = t >= L[5] + 1.2, bk = sub ? 1 + 0.12 * Math.max(0, 1 - (t - L[5] - 1.2) * 4) : 1;
          ctx.save(); ctx.translate(SX, 720); ctx.scale(bk, bk); sticker(ctx, -260, -56, 520, 112, 56, sub ? GREEN : RED, 8, 5); text(ctx, sub ? '✓ Subscribed' : 'Subscribe', 0, 18, { size: 50, color: WHITE }); ctx.restore();
          const ca = clamp((t - L[5] + 0.2) / 0.9); if (ca > 0) { const x = lerp(SX + 380, SX + 140, ease.outCubic(ca)), y = lerp(980, 740, ease.outCubic(ca)); cursor(ctx, x, y); }
        }
        if (t >= L[6]) text(ctx, 'What would you do with $1 million?', SX, 900, { size: 46, alpha: fadeIn(t, L[6]) });
        ctx.restore();
      }
      narrator(ctx, t, t >= L[5] + 1.2 ? 'wow' : 'happy');
      return;
    }
    // end screen: leave room for YouTube's elements (video on the left, subscribe on the right)
    const a = fadeIn(t, ES, 0.5);
    ctx.save(); ctx.globalAlpha = a;
    text(ctx, 'Thanks for watching!', SX, 170, { size: 80 });
    ctx.setLineDash([16, 12]); ctx.strokeStyle = 'rgba(23,23,28,0.35)'; ctx.lineWidth = 5;
    rr(ctx, 180, 320, 820, 461, 24, 'rgba(255,255,255,0.5)', 'rgba(23,23,28,0.35)', 5);
    ctx.beginPath(); ctx.arc(1440, 550, 170, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, 'WATCH NEXT', 590, 300, { size: 34, color: MUTED }); text(ctx, 'SUBSCRIBE', 1440, 780, { size: 34, color: MUTED });
    penny(ctx, 1700, 300 + 10 * Math.sin(t * 2), 80, { mood: 'happy', t, look: -1, rot: 0.06 * Math.sin(t * 1.5) });
    text(ctx, 'Education only — not financial advice. Figures rounded; sources in the description.', SX, 960, { size: 26, weight: 800, color: MUTED });
    ctx.restore();
  }
  function cursor(ctx, x, y) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1.6, 1.6); ctx.fillStyle = WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 36); ctx.lineTo(9, 27); ctx.lineTo(16, 42); ctx.lineTo(22, 39); ctx.lineTo(15, 25); ctx.lineTo(27, 25); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  const SCENES = { hook, time, spend, see, earn, brain, how, trillion, trick, outro };
  Studio.film({
    async init() {
      for (const w of ['500', '800', '900']) { const f = new FontFace('Rubik', `url(fonts/rubik-latin-${w}-normal.woff2)`, { weight: w }); document.fonts.add(f); await f.load(); }
      VOICE = await Studio.loadJSON('out/voice.json');
    },
    draw(ctx, t) {
      const chs = S.CHAPTERS; let ci = 0;
      for (let i = 0; i < chs.length; i++) if (t >= chs[i].t) ci = i;
      const c = chs[ci];
      SCENES[c.id](ctx, t, c);
      if (ci > 0 && !(c.id === 'outro' && t >= S.ENDSCREEN)) { header(ctx, t, c, ci); if (c.id !== 'outro') chapterBar(ctx, t, ci); }
    },
    post: { paper: 0, vignette: 0.05, grain: 0.01 },
    fadeOut: 2,
  });
})();
