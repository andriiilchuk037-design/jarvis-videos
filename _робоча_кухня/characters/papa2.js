// «Папа» v2 — refined face + style options. Flat style, #2B2B33 outline, same palette as the series.
// Papa2.draw(ctx, { x, y, s, look: {...}, pose, mood, mouth, blink, gaze, t })   (x, y) = base of the neck.
// look: { skin, hair, hairStyle: 'quiff'|'side'|'curly'|'buzz', facial: 'none'|'stubble'|'beard', eyes: iris colour,
//         glasses: bool, top: 'tee-overshirt'|'denim'|'sweater'|'hoodie', topColor, top2 }
(function () {
  const INK = '#2B2B33';
  const LW = 6.5;
  const sh = (ctx, fill, f, lw = LW, stroke = true) => { ctx.beginPath(); f(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); } };
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k)))); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };

  // ---------- face ----------
  let ROUND = false, FULL = false; // ROUND: bald crown; FULL: fuller cheeks/jaw for build 'full'
  const FACE = () => (ctx) => { ctx.moveTo(-88, -50); if (ROUND) ctx.bezierCurveTo(-96, -178, 96, -178, 88, -50); else ctx.bezierCurveTo(-90, -150, 90, -150, 88, -50);
    if (FULL) { ctx.bezierCurveTo(94, 20, 90, 82, 52, 110); ctx.quadraticCurveTo(0, 138, -52, 110); ctx.bezierCurveTo(-90, 82, -94, 20, -88, -50); }
    else { ctx.bezierCurveTo(88, 20, 74, 70, 44, 98); ctx.quadraticCurveTo(0, 128, -44, 98); ctx.bezierCurveTo(-74, 70, -88, 20, -88, -50); }
    ctx.closePath(); };

  function hairBack(ctx, L) {
    if (L.hairStyle === 'curly') sh(ctx, L.hair, () => { ctx.ellipse(0, -95, 112, 92, 0, Math.PI, 0); ctx.lineTo(104, -30); ctx.lineTo(-104, -30); ctx.closePath(); });
  }
  function hairFront(ctx, L) {
    const H = L.hair, HD = shade(L.hair, 0.75);
    if (L.hairStyle === 'quiff') {
      sh(ctx, H, () => { ctx.moveTo(-90, -40); ctx.bezierCurveTo(-100, -120, -70, -150, -20, -168); ctx.bezierCurveTo(30, -190, 95, -170, 100, -118); ctx.bezierCurveTo(104, -90, 96, -62, 90, -40);
        ctx.bezierCurveTo(86, -70, 80, -88, 66, -96); ctx.bezierCurveTo(30, -100, -20, -104, -60, -96); ctx.bezierCurveTo(-74, -86, -84, -66, -90, -40); ctx.closePath(); });
      ctx.strokeStyle = HD; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const [a, b, c, d] of [[-40, -150, 20, -130], [-10, -165, 50, -140], [30, -170, 80, -135]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2, b - 10, c, d); ctx.stroke(); }
    } else if (L.hairStyle === 'side') {
      sh(ctx, H, () => { ctx.moveTo(-90, -38); ctx.bezierCurveTo(-104, -130, -40, -160, 20, -152); ctx.bezierCurveTo(80, -146, 104, -110, 92, -38);
        ctx.bezierCurveTo(88, -70, 76, -90, 50, -104); ctx.bezierCurveTo(10, -96, -30, -116, -44, -124); ctx.bezierCurveTo(-60, -100, -80, -74, -90, -38); ctx.closePath(); });
      ctx.strokeStyle = HD; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-44, -124); ctx.quadraticCurveTo(-30, -146, -10, -152); ctx.stroke();
    } else if (L.hairStyle === 'curly') {
      ctx.fillStyle = H; ctx.strokeStyle = INK; ctx.lineWidth = LW;
      const cs = [[-80, -70, 26], [-70, -110, 30], [-40, -135, 32], [0, -145, 34], [40, -135, 32], [72, -110, 30], [82, -70, 26], [-20, -110, 26], [24, -110, 26]];
      cs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); });
      cs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r - 4, 0, 7); ctx.fill(); });
      ctx.strokeStyle = HD; ctx.lineWidth = 4; cs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x - 4, y + 2, r * 0.45, -0.5, 2); ctx.stroke(); });
    } else if (L.hairStyle === 'bald') {
      // a shiny bald top + very short hair around the sides
      ctx.save(); ctx.beginPath(); FACE()(ctx); ctx.clip();
      ctx.fillStyle = L.hair; ctx.globalAlpha = 0.5;
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 92, -80); ctx.quadraticCurveTo(d * 70, -60, d * 74, -14); ctx.lineTo(d * 96, -14); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-34, -122, 30, 13, -0.3, 0, 7); ctx.fill(); ctx.restore();
    } else { // buzz
      sh(ctx, H, () => { ctx.moveTo(-88, -50); ctx.bezierCurveTo(-92, -150, 92, -150, 88, -50); ctx.bezierCurveTo(80, -86, 50, -100, 0, -100); ctx.bezierCurveTo(-50, -100, -80, -86, -88, -50); ctx.closePath(); });
    }
  }

  function facialHair(ctx, L, mouthOpen) {
    if (L.facial === 'stubble') {
      ctx.save(); ctx.beginPath(); FACE()(ctx); ctx.clip();
      const SC = L.stubble || L.hair; ctx.fillStyle = SC; ctx.globalAlpha = L.stubble ? 0.28 : 0.16;
      ctx.beginPath(); ctx.moveTo(-88, 10); ctx.bezierCurveTo(-80, 80, -40, 130, 0, 130); ctx.bezierCurveTo(40, 130, 80, 80, 88, 10); ctx.bezierCurveTo(70, 50, 50, 54, 40, 50); ctx.bezierCurveTo(30, 40, -30, 40, -40, 50); ctx.bezierCurveTo(-50, 54, -70, 50, -88, 10); ctx.fill();
      ctx.globalAlpha = L.stubble ? 0.38 : 0.25; ctx.beginPath(); ctx.moveTo(-34, 46); ctx.quadraticCurveTo(0, 30, 34, 46); ctx.quadraticCurveTo(0, 40, -34, 46); ctx.fill();
      if (L.stubble) { // speckles = short grey hairs
        ctx.globalAlpha = 0.55; ctx.fillStyle = shade(SC, 0.8);
        let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 260; i++) { const x = (rnd() * 2 - 1) * 92, y = 32 + rnd() * 104; const inMouth = Math.abs(x) < 40 && y > 50 && y < 84; const above = y < 40 + Math.abs(x) * 0.5 - 30 && Math.abs(x) < 60; if (inMouth || above) continue; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
      }
      ctx.restore();
    } else if (L.facial === 'beard') {
      sh(ctx, L.hair, () => { ctx.moveTo(-87, 0); ctx.bezierCurveTo(-82, 70, -50, 120, 0, 124); ctx.bezierCurveTo(50, 120, 82, 70, 87, 0); ctx.bezierCurveTo(78, 46, 60, 58, 48, 60); ctx.bezierCurveTo(42, 92, 22, 100, 0, 100); ctx.bezierCurveTo(-22, 100, -42, 92, -48, 60); ctx.bezierCurveTo(-60, 58, -78, 46, -87, 0); ctx.closePath(); }, 5.5);
      sh(ctx, L.hair, () => { ctx.moveTo(-38, 52); ctx.bezierCurveTo(-26, 36, -8, 38, 0, 43); ctx.bezierCurveTo(8, 38, 26, 36, 38, 52); ctx.bezierCurveTo(22, 47, 8, 48, 0, 50); ctx.bezierCurveTo(-8, 48, -22, 47, -38, 52); ctx.closePath(); }, 4);
    }
  }

  function eyes(ctx, L, o) {
    const { blink = 0, gaze = 0, mood = 'happy' } = o;
    for (const d of [-1, 1]) {
      const cx = d * 38, cy = -24;
      if (blink > 0.6) { sh(ctx, null, () => { ctx.moveTo(cx - 18, cy); ctx.quadraticCurveTo(cx, cy + 8, cx + 18, cy); }, 5.5); continue; }
      const open = 1 - blink, happy = mood === 'happy' || mood === 'smile';
      const almond = () => { ctx.moveTo(cx - 25, cy + 2); ctx.bezierCurveTo(cx - 14, cy - 22 * open, cx + 16, cy - 22 * open, cx + 25, cy - 1); ctx.bezierCurveTo(cx + 14, cy + (happy ? 12 : 16) * open, cx - 14, cy + (happy ? 12 : 16) * open, cx - 25, cy + 2); ctx.closePath(); };
      sh(ctx, '#FFFFFF', almond, 0, false);
      ctx.save(); ctx.beginPath(); almond(); ctx.clip();
      const ix = cx + gaze * 5;
      ctx.fillStyle = L.eyes; ctx.beginPath(); ctx.arc(ix, cy - 2, 13.5, 0, 7); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ix, cy - 2, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ix + 4.5, cy - 7, 4, 0, 7); ctx.fill();
      ctx.restore();
      // upper lash line (thick), lower line thin
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = INK;
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - 26, cy + 2); ctx.bezierCurveTo(cx - 14, cy - 22 * open, cx + 16, cy - 22 * open, cx + 27, cy - 3); ctx.stroke();
      ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx - 20, cy + 5); ctx.bezierCurveTo(cx - 9, cy + (happy ? 12 : 16) * open, cx + 11, cy + (happy ? 12 : 16) * open, cx + 22, cy + 1); ctx.stroke();
      if (happy) { ctx.lineWidth = 3; ctx.strokeStyle = shade(L.skin, 0.8); ctx.beginPath(); ctx.moveTo(cx - 15, cy + 21); ctx.quadraticCurveTo(cx, cy + 25, cx + 15, cy + 20); ctx.stroke(); }
      ctx.restore();
      // brows: tapered filled shapes
      const lift = mood === 'wow' ? -9 : mood === 'think' ? (d > 0 ? -9 : 2) : 0;
      ctx.save(); ctx.translate(0, lift); ctx.fillStyle = shade(L.hair, 0.85);
      ctx.beginPath(); ctx.moveTo(d * 16, -50); ctx.quadraticCurveTo(d * 36, -66, d * 62, -54); ctx.quadraticCurveTo(d * 38, -60, d * 18, -43); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    if (L.age === 'mature') {
      ctx.save(); ctx.strokeStyle = shade(L.skin, 0.72); ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      for (const [y, w] of [[-100, 30], [-88, 38]]) { ctx.beginPath(); ctx.moveTo(-w, y); ctx.quadraticCurveTo(0, y - 6, w, y); ctx.stroke(); } // forehead
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(d * 66, -30); ctx.lineTo(d * 76, -34); ctx.moveTo(d * 66, -22); ctx.lineTo(d * 77, -20); ctx.stroke(); // crow's feet
        ctx.beginPath(); ctx.moveTo(d * 30, 30); ctx.quadraticCurveTo(d * 46, 42, d * 48, 56); ctx.stroke(); // smile lines
      }
      ctx.restore();
    }
    if (L.glasses === 'rect') {
      ctx.save(); ctx.strokeStyle = '#1E1E24'; ctx.lineWidth = 9; ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.lineJoin = 'round';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.roundRect(d * 39 - 33, -48, 66, 44, 9); ctx.fill(); ctx.stroke(); }
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-6, -36); ctx.quadraticCurveTo(0, -40, 6, -36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-72, -40); ctx.lineTo(-90, -38); ctx.moveTo(72, -40); ctx.lineTo(90, -38); ctx.stroke(); ctx.restore();
    } else if (L.glasses) {
      ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillStyle = 'rgba(255,255,255,0.18)';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.roundRect(d * 38 - 31, -50, 62, 50, 20); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-7, -30); ctx.quadraticCurveTo(0, -36, 7, -30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-69, -34); ctx.lineTo(-88, -38); ctx.moveTo(69, -34); ctx.lineTo(88, -38); ctx.stroke(); ctx.restore();
    }
  }

  function mouthDraw(ctx, L, o) {
    const { mouth = 0, mood = 'happy' } = o;
    const mo = Math.max(mouth, mood === 'wow' ? 0.7 : mood === 'happy' ? 0.6 : 0);
    if (mo > 0.05) {
      const h = 8 + 30 * mo * (L.age === 'mature' ? 0.8 : 1), wd = mood === 'wow' ? 20 : L.age === 'mature' ? 34 : 38;
      const lip = () => { ctx.moveTo(-wd, 56); ctx.quadraticCurveTo(0, 64, wd, 56); ctx.bezierCurveTo(wd - 4, 60 + h * 1.15, -wd + 4, 60 + h * 1.15, -wd, 56); ctx.closePath(); };
      sh(ctx, '#6E2A2A', lip, 0, false);
      ctx.save(); ctx.beginPath(); lip(); ctx.clip();
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-wd, 50, wd * 2, 14 + h * 0.3);
      ctx.fillStyle = '#E27272'; ctx.beginPath(); ctx.ellipse(0, 60 + h * 0.95, wd * 0.55, h * 0.32, 0, 0, 7); ctx.fill(); ctx.restore();
      sh(ctx, null, lip, 5);
      if (mood !== 'wow') { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * (wd + 1), 55); ctx.quadraticCurveTo(d * (wd + 8), 60, d * (wd + 4), 66); ctx.stroke(); } ctx.restore(); }
    } else { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-26, 62); ctx.quadraticCurveTo(0, 76, 26, 62); ctx.stroke(); ctx.restore(); }
  }

  function head(ctx, L, o) {
    ctx.save(); ctx.translate(0, -160); ROUND = L.hairStyle === 'bald'; FULL = L.build === 'full';
    hairBack(ctx, L);
    for (const d of [-1, 1]) { sh(ctx, L.skin, () => ctx.ellipse(d * 90, -4, 18, 26, d * 0.1, 0, 7)); ctx.save(); ctx.strokeStyle = shade(L.skin, 0.75); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(d * 90, -2, 9, d > 0 ? -1.3 : Math.PI - 1.3 + 2.6 - 2.6 + 0, d > 0 ? 1.3 : Math.PI + 1.3); ctx.stroke(); ctx.restore(); }
    sh(ctx, L.skin, () => FACE()(ctx));
    // soft jaw shadow + cheeks
    ctx.save(); ctx.beginPath(); FACE()(ctx); ctx.clip(); ctx.fillStyle = 'rgba(232,106,67,0.22)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 56, 18, 20, 12, 0, 0, 7); ctx.fill(); } ctx.restore();
    facialHair(ctx, L);
    // nose: soft side line + tip
    ctx.save(); ctx.strokeStyle = shade(L.skin, 0.62); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(6, -14); ctx.quadraticCurveTo(14, 14, 4, 24); ctx.quadraticCurveTo(-6, 28, -12, 22); ctx.stroke(); ctx.restore();
    mouthDraw(ctx, L, o);
    if (FULL) { ctx.save(); ctx.strokeStyle = shade(L.skin, 0.72); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-26, 114); ctx.quadraticCurveTo(0, 124, 26, 114); ctx.stroke(); ctx.restore(); }
    if (L.facial === 'beard') sh(ctx, L.hair, () => { ctx.moveTo(-38, 52); ctx.bezierCurveTo(-26, 36, -8, 38, 0, 43); ctx.bezierCurveTo(8, 38, 26, 36, 38, 52); ctx.bezierCurveTo(22, 47, 8, 48, 0, 50); ctx.bezierCurveTo(-8, 48, -22, 47, -38, 52); ctx.closePath(); }, 4);
    eyes(ctx, L, o);
    hairFront(ctx, L);
    ctx.restore();
  }

  // ---------- body ----------
  function torso(ctx, L) {
    const F = L.build === 'full' ? 1 : 0;
    const C = L.topColor, C2 = L.top2 || '#FFFFFF';
    // neck
    const nw = 34 + 10 * F; sh(ctx, L.skin, () => { ctx.moveTo(-nw, -70); ctx.lineTo(-nw - 2, 0); ctx.quadraticCurveTo(0, 22, nw + 2, 0); ctx.lineTo(nw, -70); ctx.closePath(); });
    ctx.save(); ctx.fillStyle = shade(L.skin, 0.85); ctx.beginPath(); ctx.moveTo(-34, -60); ctx.quadraticCurveTo(0, -40, 34, -60); ctx.lineTo(34, -48); ctx.quadraticCurveTo(0, -28, -34, -48); ctx.closePath(); ctx.fill(); ctx.restore();
    const bw = 140 + 22 * F; const body = () => { ctx.moveTo(-bw, 40); ctx.bezierCurveTo(-bw, -4, -100, -16, -46, -18); ctx.lineTo(46, -18); ctx.bezierCurveTo(100, -16, bw, -4, bw, 40); if (F) { ctx.bezierCurveTo(bw + 30, 160, bw + 26, 260, bw + 14, 330); ctx.lineTo(-bw - 14, 330); ctx.bezierCurveTo(-bw - 26, 260, -bw - 30, 160, -bw, 40); } else { ctx.lineTo(150, 330); ctx.lineTo(-150, 330); } ctx.closePath(); };
    if (L.top === 'tee-overshirt') {
      sh(ctx, C2, body); // tee
      sh(ctx, null, () => { ctx.moveTo(-40, -16); ctx.quadraticCurveTo(0, 26, 40, -16); });
      for (const d of [-1, 1]) sh(ctx, C, () => { ctx.moveTo(d * 40, -16); ctx.bezierCurveTo(d * 90, -14, d * 140, 0, d * 140, 40); ctx.lineTo(d * 150, 330); ctx.lineTo(d * 62, 330); ctx.lineTo(d * 58, 90); ctx.lineTo(d * 30, -6); ctx.closePath(); });
      for (const d of [-1, 1]) sh(ctx, shade(C, 0.88), () => { ctx.moveTo(d * 30, -6); ctx.lineTo(d * 58, 90); ctx.lineTo(d * 84, 40); ctx.lineTo(d * 48, -18); ctx.closePath(); }, 5);
    } else if (L.top === 'tee') {
      sh(ctx, C, body);
      sh(ctx, shade(C, 0.85), () => { ctx.moveTo(-44, -16); ctx.quadraticCurveTo(0, 30, 44, -16); ctx.quadraticCurveTo(0, 16, -44, -16); ctx.closePath(); }, 5);
    } else if (L.top === 'denim') {
      sh(ctx, C, body);
      sh(ctx, null, () => { ctx.moveTo(0, 20); ctx.lineTo(0, 330); }, 5);
      for (const by of [70, 150, 230]) sh(ctx, '#F4E3C3', () => ctx.arc(10, by, 7, 0, 7), 4);
      for (const d of [-1, 1]) { sh(ctx, shade(C, 0.9), () => ctx.roundRect(d * 75 - 30, 70, 60, 54, 10), 5); sh(ctx, C, () => { ctx.moveTo(d * 42, -18); ctx.lineTo(d * 6, 40); ctx.lineTo(0, 16); ctx.lineTo(d * 20, -28); ctx.closePath(); }, 5); }
      ctx.save(); ctx.strokeStyle = '#F4E3C3'; ctx.setLineDash([6, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-140, 50); ctx.lineTo(-60, 44); ctx.moveTo(140, 50); ctx.lineTo(60, 44); ctx.stroke(); ctx.restore();
    } else if (L.top === 'hoodie') {
      sh(ctx, C, body);
      sh(ctx, shade(C, 0.85), () => { ctx.moveTo(-90, -10); ctx.quadraticCurveTo(0, 70, 90, -10); ctx.quadraticCurveTo(0, 30, -90, -10); ctx.closePath(); });
      ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 22, 34); ctx.lineTo(d * 26, 110); ctx.stroke(); } ctx.restore();
      sh(ctx, shade(C, 0.9), () => ctx.roundRect(-90, 210, 180, 90, 24), 5);
    } else { // sweater with collar
      sh(ctx, C, body);
      for (const d of [-1, 1]) sh(ctx, C2, () => { ctx.moveTo(d * 42, -18); ctx.lineTo(d * 6, 40); ctx.lineTo(0, 16); ctx.lineTo(d * 20, -28); ctx.closePath(); }, 5);
      sh(ctx, null, () => { ctx.moveTo(-56, 64); ctx.quadraticCurveTo(0, 100, 56, 64); }, 5);
    }
  }

  function arm(ctx, L, side, pose, t) {
    const sx = side * (L.build === 'full' ? 155 : 135), sy = 44, C = L.top === 'tee-overshirt' ? L.topColor : L.topColor;
    let elbow, hand, kind = 'rest';
    if (pose === 'wave' && side === 1) { const w = Math.sin(t * 9) * 0.25; elbow = [200, -20]; hand = [235 + w * 60, -160]; kind = 'open'; }
    else if (pose === 'thumbs' && side === 1) { elbow = [190, 120]; hand = [140, -5]; kind = 'thumb'; }
    else if (pose === 'point' && side === 1) { elbow = [230, 60]; hand = [320, -80]; kind = 'point'; }
    else if (pose === 'explain') { elbow = [side * 190, 150]; hand = [side * 115, 90]; kind = 'open'; }
    else { const w = L.build === 'full' ? 22 : 0; elbow = [side * (170 + w), 170]; hand = [side * (160 + w), 290]; }
    const path = () => { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(elbow[0], elbow[1], hand[0], hand[1]); };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const aw = L.build === 'full' ? 76 : 64; path(); ctx.strokeStyle = INK; ctx.lineWidth = aw + LW * 2; ctx.stroke(); path(); ctx.strokeStyle = C; ctx.lineWidth = aw; ctx.stroke();
    ctx.translate(hand[0], hand[1]); const ang = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]); ctx.rotate(ang); ctx.translate(30, 0); ctx.rotate(-ang);
    const S = L.skin;
    if (kind === 'open') { sh(ctx, S, () => ctx.roundRect(-30, -34, 60, 66, 24)); for (let k = -1.5; k <= 1.5; k++) sh(ctx, S, () => ctx.roundRect(k * 15 - 7, -74, 14, 46, 7), 5); sh(ctx, S, () => ctx.roundRect(-30, -30, 60, 60, 22), 0, false); sh(ctx, S, () => ctx.roundRect(side > 0 ? -54 : 26, -10, 28, 15, 7), 5); }
    else if (kind === 'thumb') { sh(ctx, S, () => ctx.roundRect(-32, -28, 64, 60, 20)); sh(ctx, S, () => ctx.roundRect(-12, -80, 24, 60, 12)); ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const yy of [-6, 10]) { ctx.beginPath(); ctx.moveTo(-26, yy); ctx.lineTo(8, yy); ctx.stroke(); } }
    else if (kind === 'point') { sh(ctx, S, () => ctx.roundRect(-30, -28, 58, 56, 20)); sh(ctx, S, () => ctx.roundRect(10, -24, 64, 20, 10)); }
    else sh(ctx, S, () => ctx.ellipse(0, 0, 30, 30, 0, 0, 7));
    ctx.restore();
  }

  const DEFAULT = { skin: '#F1C3A0', hair: '#4A3328', hairStyle: 'quiff', facial: 'stubble', eyes: '#6B4A2E', glasses: false, top: 'tee-overshirt', topColor: '#3E7C6E', top2: '#FFFFFF' };
  function draw(ctx, o = {}) {
    const L = { ...DEFAULT, ...(o.look || {}) };
    const { x = 0, y = 0, s = 1, pose = 'idle', t = 0 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const front = pose === 'wave' || pose === 'thumbs' || pose === 'point';
    torso(ctx, L);
    if (!front) arm(ctx, L, 1, pose, t);
    arm(ctx, L, -1, pose, t);
    if (L.top === 'tee-overshirt') for (const d of [-1, 1]) sh(ctx, shade(L.topColor, 0.88), () => { ctx.moveTo(d * 30, -6); ctx.lineTo(d * 58, 90); ctx.lineTo(d * 84, 40); ctx.lineTo(d * 48, -18); ctx.closePath(); }, 5);
    head(ctx, L, o);
    if (front) arm(ctx, L, 1, pose, t);
    ctx.restore();
  }
  // the channel's main look (chosen by the user): older dad, bald, dark rectangular glasses, navy tee, warm smile
  const MAIN = { skin: '#EFBE9C', hair: '#8C7F78', hairStyle: 'bald', facial: 'stubble', stubble: '#A7A19C', eyes: '#5C7A99', glasses: 'rect', age: 'mature', build: 'full', top: 'tee', topColor: '#24324F' };
  const Papa2 = { draw: (ctx, o = {}) => draw(ctx, { ...o, look: { ...MAIN, ...(o.look || {}) } }), drawRaw: draw, DEFAULT, MAIN };
  if (typeof module !== 'undefined') module.exports = Papa2; else globalThis.Papa2 = Papa2;
})();
