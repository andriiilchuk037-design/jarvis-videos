// THE SCORE — single source of truth for music AND picture.
// "A Million Seconds = 11 Days. A Billion = ?" (Money, Simply Short #2) — 9:16 explainer, v3: 6 parts, one part = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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
  const STAGES = ['Second', 'Thousand', 'Million', 'Billion', 'Trillion'];
  const GREEN = '#19B86A', GOLD = '#FFC23D', RED = '#FF5A4E', SKY = '#5DB8FF', PLUM = '#A77BFF', INK = '#17171C';
  // facts: 1e3 s = 16.7 min · 1e6 s = 11.57 days · 1e9 s = 31.7 years (365.25-day years) · 1e12 s ≈ 31,700 years
  const steps = [
    { n: '01', title: '$1 a second', stage: 0, accent: GOLD, cap: ['You earn', ['$1', INK, GOLD], 'every\nsingle second'] },
    { n: '02', title: '$1,000', stage: 1, accent: SKY, cap: ['$1,000 =', ['17 minutes', INK, SKY]] },
    { n: '03', title: '$1 million', stage: 2, accent: PLUM, cap: ['$1,000,000 =', ['11.6 days', INK, PLUM]] },
    { n: '04', title: '$1 billion', stage: 3, accent: GREEN, cap: ['$1 billion =', ['31.7 years', '#FFFFFF', GREEN]] },
    { n: '05', title: 'Why?', stage: 3, accent: GOLD, cap: ['1 billion =', ['1,000', INK, GOLD], 'millions'] },
    { n: '06', title: '$1 trillion', stage: 4, accent: RED, cap: ['$1 trillion =', ['31,700 years', '#FFFFFF', RED]] },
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

  // ---------- clock ticks: every tick = a coin clink (picture and sound share these times) ----------
  const days = [];
  const s = steps;
  const spread = (n, t0, t1, d0) => { for (let i = 0; i < n; i++) days.push({ d: d0 + i, t: t0 + (t1 - t0) * (n === 1 ? 1 : i / (n - 1)) }); };
  spread(5, s[0].m1, s[0].m2, 1);              // $1, $2, $3 … one coin a second
  spread(8, s[1].t + 0.7, s[1].m2, 6);         // counting to $1,000
  spread(8, s[2].t + 0.7, s[2].m2, 14);        // counting to $1,000,000
  spread(8, s[3].m1 + 0.2, s[3].m2, 22);       // years tick by up to 31.7
  const dayAt = (t) => { let d = 0; for (const x of days) if (x.t <= t) d = x.d; return d; };
  const value = () => 0;

  const ev = {
    titleWords: [T(0, 0), T(0, 1), T(0, 2)],
    pill: T(0, 3),
    shake: [T(1, 0), T(1, 2)],
    boom: s[3].m2, // 31.7 years
    land: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs Chris) ----------
  const vo = [
    { at: 0.6, text: 'A million seconds is eleven days. How long is a billion?' },
    { at: s[0].m1 - 2.0, text: 'Imagine you earn one dollar every second.' },
    { at: s[0].m2 - 2.0, text: 'Day and night, even while you sleep.' },
    { at: s[0].m2 + 0.35, text: "Let's start the clock." },
    { at: s[1].m1 - 2.0, text: 'A thousand dollars takes...' },
    { at: s[1].m2 - 2.0, text: 'about seventeen minutes.' },
    { at: s[1].m2 + 0.35, text: 'A coffee break.' },
    { at: s[2].m1 - 2.0, text: 'A million dollars takes...' },
    { at: s[2].m2 - 2.0, text: 'eleven and a half days.' },
    { at: s[2].m2 + 0.35, text: 'Under two weeks!' },
    { at: s[3].m1 - 2.0, text: 'So a billion takes... a month?' },
    { at: s[3].m2 - 2.0, text: 'Almost thirty-two years.' },
    { at: s[3].m2 + 0.35, text: 'Not a typo.' },
    { at: s[4].m1 - 2.0, text: 'A billion is a thousand millions.' },
    { at: s[4].m2 - 2.0, text: 'Not a bit bigger. A thousand times bigger.' },
    { at: s[4].m2 + 0.35, text: 'Our brains blur them together.' },
    { at: s[5].m1 - 2.0, text: 'And a trillion dollars?' },
    { at: s[5].m2 - 2.0, text: 'About thirty-one thousand, seven hundred years.' },
    { at: s[5].m2 + 0.35, text: 'Back to the Ice Age.' },
    { at: T(OUTRO) + 0.15, text: 'Million, billion, trillion. Huge difference.' },
    { at: ev.subscribe + 0.3, text: 'The full billion video is on my channel!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[2], sync: 'v' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    thousand: s[1].m2, million: s[2].m2, billion: ev.boom, grid: s[4].m2, trillion: s[5].m2,
  };
  steps.forEach((x, i) => { markers['step' + (i + 1)] = { t: x.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo, days, dayAt, value, GREEN, GOLD, RED, SKY, PLUM, INK };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
