// «Папа» — the channel's recurring character. Pure canvas, flat style with #2B2B33 outline, like the rest of the series.
// Usage (browser film or any canvas):  Papa.draw(ctx, { x, y, s, mouth: 0..1, blink: 0..1, look: -1..1, pose, mood })
//   (x, y) = base of the neck; s = scale (1 → head ≈ 230 px tall).
//   pose: 'idle' | 'wave' | 'thumbs' | 'point' | 'explain';  mood: 'happy' | 'smile' | 'wow' | 'think'
//   mouth: how open the mouth is (drive it from voice.json like the Claude mascot), blink: 1 = eyes closed.
(function () {
  const INK = '#2B2B33', SKIN = '#F2C29C', SKIN_D = '#E2A47C', HAIR = '#5B3B2A', HAIR_D = '#472D20', SWEATER = '#3E5C8A', SWEATER_D = '#2F4A73', SHIRT = '#FFFFFF', CHEEK = 'rgba(232,106,67,0.35)';
  const LW = 7;
  function shape(ctx, fill, f, lw = LW) { ctx.beginPath(); f(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); }

  function arm(ctx, side, pose, t) {
    // side -1 = his right (viewer left), +1 = his left
    const sx = side * 150, sy = 40;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    let elbow, hand, handKind = 'fist';
    if (pose === 'wave' && side === 1) { const w = Math.sin(t * 9) * 0.25; elbow = [215, -30]; hand = [250 + w * 60, -170]; handKind = 'open'; }
    else if (pose === 'thumbs' && side === 1) { elbow = [200, 120]; hand = [150, -10]; handKind = 'thumb'; }
    else if (pose === 'point' && side === 1) { elbow = [240, 60]; hand = [330, -90]; handKind = 'point'; }
    else if (pose === 'explain') { elbow = [side * 200, 150]; hand = [side * 120, 90]; handKind = 'open'; }
    else { elbow = [side * 185, 170]; hand = [side * 175, 290]; handKind = 'rest'; }
    const path = () => { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(elbow[0], elbow[1], hand[0], hand[1]); };
    path(); ctx.strokeStyle = INK; ctx.lineWidth = 70 + LW * 2; ctx.stroke();
    path(); ctx.strokeStyle = SWEATER; ctx.lineWidth = 70; ctx.stroke();
    // cuff
    ctx.save(); ctx.translate(hand[0], hand[1]);
    const ang = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]); ctx.rotate(ang);
    shape(ctx, SWEATER_D, () => ctx.roundRect(-14, -38, 22, 76, 8));
    ctx.translate(26, 0); ctx.rotate(-ang);
    if (handKind === 'open') {
      shape(ctx, SKIN, () => { ctx.ellipse(0, 0, 34, 40, 0, 0, 7); });
      for (let k = -1.5; k <= 1.5; k++) shape(ctx, SKIN, () => ctx.roundRect(k * 17 - 8, -78, 16, 50, 8), 6);
      shape(ctx, SKIN, () => { ctx.ellipse(0, 0, 32, 38, 0, 0, 7); }, 0.001);
      shape(ctx, SKIN, () => ctx.roundRect(side > 0 ? -58 : 30, -14, 30, 16, 8), 6);
    } else if (handKind === 'thumb') {
      shape(ctx, SKIN, () => ctx.roundRect(-36, -30, 72, 64, 22));
      shape(ctx, SKIN, () => ctx.roundRect(-14, -86, 26, 64, 13));
      ctx.strokeStyle = INK; ctx.lineWidth = 5; for (const yy of [-8, 10]) { ctx.beginPath(); ctx.moveTo(-30, yy); ctx.lineTo(10, yy); ctx.stroke(); }
    } else if (handKind === 'point') {
      shape(ctx, SKIN, () => ctx.roundRect(-34, -30, 64, 60, 22));
      shape(ctx, SKIN, () => ctx.roundRect(10, -26, 70, 22, 11));
    } else shape(ctx, SKIN, () => ctx.ellipse(0, 0, 34, 34, 0, 0, 7));
    ctx.restore();
    ctx.restore();
  }

  function head(ctx, o) {
    const { mouth = 0, blink = 0, look = 0, mood = 'happy' } = o;
    ctx.save(); ctx.translate(0, -165);
    // ears
    for (const d of [-1, 1]) { shape(ctx, SKIN, () => ctx.ellipse(d * 98, 10, 22, 30, 0, 0, 7)); shape(ctx, null, () => { ctx.arc(d * 98, 12, 10, d > 0 ? -1.2 : Math.PI - 1.2 + 2.4, d > 0 ? 1.2 : Math.PI + 1.2 - 2.4 + 2.4); }, 4); }
    // face
    shape(ctx, SKIN, () => { ctx.moveTo(-96, -40); ctx.bezierCurveTo(-100, -150, 100, -150, 96, -40); ctx.bezierCurveTo(98, 60, 70, 115, 0, 118); ctx.bezierCurveTo(-70, 115, -98, 60, -96, -40); ctx.closePath(); });
    // beard (short, along the jaw) with the mouth cut into it
    shape(ctx, HAIR, () => { ctx.moveTo(-92, 22); ctx.bezierCurveTo(-86, 82, -56, 124, 0, 126); ctx.bezierCurveTo(56, 124, 86, 82, 92, 22); ctx.bezierCurveTo(80, 60, 62, 64, 52, 66); ctx.bezierCurveTo(46, 98, 24, 106, 0, 106); ctx.bezierCurveTo(-24, 106, -46, 98, -52, 66); ctx.bezierCurveTo(-62, 64, -80, 60, -92, 22); ctx.closePath(); });
    // the beard (above) goes AROUND the mouth, so the smile is never hidden
    // mouth (drawn before the moustache, fully below it)
    const mo = Math.max(mouth, mood === 'wow' ? 0.8 : mood === 'happy' ? 0.5 : 0);
    if (mo > 0.05) {
      const h = 10 + 30 * mo, wd = mood === 'wow' ? 26 : 40;
      const lip = () => { ctx.moveTo(-wd, 62); ctx.quadraticCurveTo(0, 70, wd, 62); ctx.bezierCurveTo(wd - 4, 62 + h, -wd + 4, 62 + h, -wd, 62); ctx.closePath(); };
      shape(ctx, '#7A2E2E', lip, 5);
      ctx.save(); ctx.beginPath(); lip(); ctx.clip();
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-wd, 56, wd * 2, 10 + h * 0.18);
      ctx.fillStyle = '#E86A6A'; ctx.beginPath(); ctx.ellipse(0, 62 + h * 0.95, wd * 0.55, h * 0.35, 0, 0, 7); ctx.fill(); ctx.restore();
      shape(ctx, null, lip, 5);
      if (mood !== 'wow') for (const d of [-1, 1]) shape(ctx, null, () => { ctx.moveTo(d * (wd + 2), 56); ctx.quadraticCurveTo(d * (wd + 9), 61, d * (wd + 5), 68); }, 4); // smile dimples
    } else shape(ctx, null, () => { ctx.moveTo(-30, 64); ctx.quadraticCurveTo(0, 82, 30, 64); }, 5);
    // moustache: neat and thin, sits above the lip
    shape(ctx, HAIR, () => { ctx.moveTo(-44, 54); ctx.bezierCurveTo(-30, 36, -8, 38, 0, 44); ctx.bezierCurveTo(8, 38, 30, 36, 44, 54); ctx.bezierCurveTo(26, 48, 10, 50, 0, 53); ctx.bezierCurveTo(-10, 50, -26, 48, -44, 54); ctx.closePath(); }, 4.5);
    // cheeks + nose
    ctx.fillStyle = CHEEK; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 62, 12, 18, 11, 0, 0, 7); ctx.fill(); }
    shape(ctx, SKIN_D, () => { ctx.moveTo(-4, -18); ctx.quadraticCurveTo(-16, 18, -2, 22); ctx.quadraticCurveTo(10, 24, 14, 16); }, 5);
    // eyes
    for (const d of [-1, 1]) {
      const ex = d * 40 + look * 6, ey = -22;
      if (blink > 0.6) shape(ctx, null, () => { ctx.moveTo(ex - 14, ey); ctx.quadraticCurveTo(ex, ey + 8, ex + 14, ey); }, 6);
      else {
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(d * 40, ey, 17, 19 * (1 - blink), 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex, ey + 1, 8.5, 10 * (1 - blink), 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex + 3, ey - 3, 3.5, 0, 7); ctx.fill();
        if (mood === 'happy' || mood === 'smile') { // cheeks push the lower lids up: a warm, smiling look
          ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(d * 40, ey + 17, 27, 13, 0, 0, 7); ctx.fill();
          shape(ctx, null, () => { ctx.moveTo(d * 40 - 19, ey + 7); ctx.quadraticCurveTo(d * 40, ey - 1, d * 40 + 19, ey + 7); }, 4.5);
        }
      }
      // brows
      const lift = mood === 'wow' ? -10 : mood === 'think' ? (d > 0 ? -10 : 2) : 0;
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = HAIR_D; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(d * 22, -54 + lift); ctx.quadraticCurveTo(d * 42, -64 + lift, d * 60, -54 + lift); ctx.stroke(); ctx.restore();
    }
    // hair: short, side swoop
    shape(ctx, HAIR, () => {
      ctx.moveTo(-100, -30); ctx.bezierCurveTo(-112, -120, -60, -165, 10, -160); ctx.bezierCurveTo(80, -158, 115, -110, 100, -30);
      ctx.bezierCurveTo(96, -62, 86, -82, 70, -92); ctx.bezierCurveTo(40, -70, -10, -78, -40, -100); ctx.bezierCurveTo(-60, -80, -86, -66, -100, -30); ctx.closePath();
    });
    shape(ctx, null, () => { ctx.moveTo(-20, -150); ctx.quadraticCurveTo(10, -120, 50, -112); }, 4);
    ctx.restore();
  }

  function draw(ctx, o = {}) {
    const { x = 0, y = 0, s = 1, pose = 'idle', t = 0, bob = 0 } = o;
    ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // body: sweater with a white shirt collar
    shape(ctx, SWEATER, () => { ctx.moveTo(-150, 30); ctx.bezierCurveTo(-150, -10, -90, -22, -50, -24); ctx.lineTo(50, -24); ctx.bezierCurveTo(90, -22, 150, -10, 150, 30); ctx.lineTo(165, 330); ctx.lineTo(-165, 330); ctx.closePath(); });
    if (pose !== 'wave' && pose !== 'thumbs' && pose !== 'point') arm(ctx, 1, pose, t);
    arm(ctx, -1, pose, t);
    // neck + collar
    shape(ctx, SKIN, () => { ctx.moveTo(-40, -60); ctx.lineTo(-42, 0); ctx.quadraticCurveTo(0, 30, 42, 0); ctx.lineTo(40, -60); ctx.closePath(); });
    for (const d of [-1, 1]) shape(ctx, SHIRT, () => { ctx.moveTo(d * 46, -26); ctx.lineTo(d * 6, 40); ctx.lineTo(0, 14); ctx.lineTo(d * 24, -34); ctx.closePath(); }, 6);
    shape(ctx, null, () => { ctx.moveTo(-60, 70); ctx.quadraticCurveTo(0, 110, 60, 70); }, 5); // sweater neckline
    head(ctx, o);
    if (pose === 'wave' || pose === 'thumbs' || pose === 'point') arm(ctx, 1, pose, t);
    ctx.restore();
  }
  const Papa = { draw };
  if (typeof module !== 'undefined') module.exports = Papa; else globalThis.Papa = Papa;
})();
