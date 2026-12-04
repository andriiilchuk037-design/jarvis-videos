// THE SCORE — single source of truth for music AND picture.
// "A Penny vs $1,000,000" (Money, Simply #1) — 9:16 explainer, v3: 6 parts, one part = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
// Every step: line A -> move 1 lands on T(bar+1, 2) -> line B -> move 2 lands on T(bar+3, 0) -> short tip (line C).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const STYLE = 'flat';
  const clock = makeClock({ bpm: 120, offset: 0.5 }); // 1 beat = 0.5 s, 1 bar = 2 s
  const { T, BEAT } = clock;
  const STEP_BARS = 4;
  const NSTEPS = 6;
  const B = (i) => 2 + i * STEP_BARS; // first bar of step i (0..5)
  const OUTRO = B(NSTEPS); // bar 26
  const DURATION = T(OUTRO + 4) + 1.8; // ≈ 61.8 s

  const S = { hook: [0, T(2)], outro: [T(OUTRO), DURATION] };

  // ---------- harmony: a bright, hopeful 4-bar loop ----------
  const loop = ['C', 'G', 'Am', 'F'];
  const prog = [];
  for (let b = 0; b < OUTRO; b++) prog.push([b, 0, 4, loop[b % 4]]);
  prog.push([OUTRO, 0, 4, 'F'], [OUTRO + 1, 0, 4, 'G'], [OUTRO + 2, 0, 4, 'Cmaj9'], [OUTRO + 3, 0, 4, 'Cmaj9']);
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' },
    Cmaj9: { notes: ['E4', 'G4', 'B4', 'D5'], bass: 'C2' },
  }, prog);

  const HOOK = {
    1: [['E5', 0, 2], ['G5', 2, 1], ['C6', 3, 1], ['B5', 4, 2], ['G5', 6, 2]],
    2: [['A5', 0, 3], ['G5', 3, 1], ['E5', 4, 2], ['G5', 6, 2]],
  };
  const musicbox = [...placeBar(clock, HOOK[1], 0, 12), ...placeBar(clock, HOOK[2], 1, 12)];

  // ---------- the parts ----------
  const PENTA = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];
  const note = (t, i) => ({ t, midi: m(PENTA[i % PENTA.length]) });
  const STAGES = ['Deal', 'Slow', 'Boom', 'Why', 'You'];
  // sticker palette on cream paper
  const GREEN = '#19B86A', GOLD = '#FFC23D', RED = '#FF5A4E', SKY = '#5DB8FF', PLUM = '#A77BFF', INK = '#17171C';
  const steps = [
    { n: '01', title: 'The deal', stage: 0, accent: GOLD, cap: ['Your penny', ['doubles', INK, GOLD], '\nevery single day'] },
    { n: '02', title: 'Day 10', stage: 1, accent: SKY, cap: ['After 10 days:', ['$5.12', INK, SKY]] },
    { n: '03', title: 'Day 20', stage: 1, accent: PLUM, cap: [['$5,242', INK, PLUM], '— still\nway behind'] },
    { n: '04', title: 'Day 30', stage: 2, accent: GREEN, cap: ['Day 30:', ['$5,368,709', '#FFFFFF', GREEN]] },
    { n: '05', title: 'Why?', stage: 3, accent: GOLD, cap: ['Growth', ['on top of', INK, GOLD], 'growth'] },
    { n: '06', title: 'Real life', stage: 4, accent: RED, cap: ['The secret', 'ingredient:', ['TIME', '#FFFFFF', RED]] },
  ];
  steps.forEach((st, i) => {
    st.bar = B(i);
    st.t = T(st.bar);
    st.m1 = T(st.bar + 1, 2); // move 1 lands here (end of line A)
    st.m2 = T(st.bar + 3, 0); // move 2 lands here (end of line B)
  });
  const TRAVEL = 0.8;

  const moves = {};
  steps.forEach((st, i) => { moves['s' + (i + 1)] = [note(st.m1, i), note(st.m2, i + 2)]; });

  // ---------- the day counter: every new day = a coin tick (picture and sound share these times) ----------
  const value = (d) => 0.01 * Math.pow(2, d - 1);
  const days = [];
  const spread = (d0, d1, t0, t1) => { for (let d = d0; d <= d1; d++) days.push({ d, t: d0 === d1 ? t1 : lerpT(t0, t1, (d - d0) / (d1 - d0)) }); };
  function lerpT(a, b, u) { return a + (b - a) * u; }
  const s = steps;
  days.push({ d: 1, t: s[0].m1 }, { d: 2, t: s[0].m2 }, { d: 3, t: s[0].m2 + 0.5 }, { d: 4, t: s[0].m2 + 1.0 });
  spread(5, 10, s[1].t + 0.7, s[1].m1);
  spread(11, 20, s[2].t + 0.6, s[2].m1);
  spread(21, 27, s[3].t + 0.6, s[3].m1);
  days.push({ d: 28, t: s[3].m2 - 1.0 }, { d: 29, t: s[3].m2 - 0.5 }, { d: 30, t: s[3].m2 });
  const dayAt = (t) => { let d = 0; for (const x of days) if (x.t <= t) d = x.d; return d; };

  const ev = {
    titleWords: [T(0, 0), T(0, 1), T(0, 2)],
    pill: T(0, 3),
    shake: [T(1, 0), T(1, 2)], // Penny wobbles nervously
    boom: s[3].m2, // $5.37M
    land: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs) — retimed from real durations in out/voice.json ----------
  const vo = [
    { at: 0.6, text: 'A million dollars now — or one penny that doubles every day for a month?' },
    { at: s[0].m1 - 0.76, text: "Here's the deal." },
    { at: s[0].m2 - 1.27, text: 'Day one, you get one cent.' },
    { at: s[0].m2 + 0.35, text: 'Then two. Then four. Then eight.' },
    { at: s[1].m1 - 1.39, text: 'After ten whole days, you have...' },
    { at: s[1].m2 - 1.31, text: 'five dollars and twelve cents.' },
    { at: s[1].m2 + 0.35, text: 'Ouch. The million looks great.' },
    { at: s[2].m1 - 1.88, text: 'Day twenty. Surely it is big now?' },
    { at: s[2].m2 - 1.60, text: 'Five thousand. Still way behind.' },
    { at: s[2].m2 + 0.35, text: 'Most people quit right here.' },
    { at: s[3].m1 - 1.52, text: 'Day twenty-seven? Still losing!' },
    { at: s[3].m2 - 2.38, text: 'But day thirty... five point three million!' },
    { at: s[3].m2 + 0.35, text: 'Half of it came on the last day.' },
    { at: s[4].m1 - 1.68, text: 'Why? Because it grows on its growth.' },
    { at: s[4].m2 - 1.47, text: 'Each day, your money makes money.' },
    { at: s[4].m2 + 0.35, text: "That's compound interest." },
    { at: s[5].m1 - 2.20, text: 'At seven percent a year, money doubles in ten years.' },
    { at: s[5].m2 - 2.51, text: 'Start at twenty-five, and it doubles about four times.' },
    { at: s[5].m2 + 0.35, text: 'So start early. Time does the work.' },
    { at: T(OUTRO) + 0.15, text: 'Small money plus lots of time — equals big money.' },
    { at: ev.subscribe + 0.3, text: 'Penny or the million? Tell me in the comments!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[2], sync: 'v' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    day10: s[1].m1, day20: s[2].m1, day27: s[3].m1, boom: ev.boom, why: s[4].m2, rule72: s[5].m1,
  };
  steps.forEach((x, i) => { markers['step' + (i + 1)] = { t: x.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo, days, dayAt, value, GREEN, GOLD, RED, SKY, PLUM, INK };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
