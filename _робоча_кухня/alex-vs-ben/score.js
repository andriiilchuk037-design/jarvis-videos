// THE SCORE — single source of truth for music AND picture.
// "Alex ($100/mo from 20) vs Ben ($500/mo from 40)" (Money, Simply #33) — 9:16 explainer, v3: 6 parts, one part = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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
  const STAGES = ['Start', 'Wait', 'Pay', 'Race', 'Why'];
  // sticker palette on cream paper
  const GREEN = '#19B86A', GOLD = '#FFC23D', RED = '#FF5A4E', SKY = '#5DB8FF', PLUM = '#A77BFF', INK = '#17171C';
  const steps = [
    { n: '01', title: 'Two savers', stage: 0, accent: GOLD, cap: ['Same 7%.', ['Different', INK, GOLD], 'start.'] },
    { n: '02', title: 'Age 20 → 40', stage: 1, accent: SKY, cap: ['Alex at 40:', ['$52,093', INK, SKY]] },
    { n: '03', title: 'Who paid more?', stage: 2, accent: PLUM, cap: ['Ben pays', ['almost 3×', INK, PLUM], 'more'] },
    { n: '04', title: 'Age 40 → 65', stage: 3, accent: GREEN, cap: ['Neck', ['and neck…', '#FFFFFF', GREEN]] },
    { n: '05', title: 'Why?', stage: 4, accent: GOLD, cap: ['Early money', ['works longer', INK, GOLD]] },
    { n: '06', title: 'The twist', stage: 4, accent: RED, cap: ['Start small.', ['Start early.', '#FFFFFF', RED]] },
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

  // ---------- the money: monthly deposits, 7%/yr compounded monthly (an example rate) ----------
  const R7 = 0.07 / 12, fv = (p, n) => (n <= 0 ? 0 : p * ((Math.pow(1 + R7, n) - 1) / R7));
  const alexAt = (age) => fv(100, (age - 20) * 12), benAt = (age) => fv(500, (age - 40) * 12);
  // ---------- the age counter: every birthday = a coin tick (picture and sound share these times) ----------
  const days = [];
  const s = steps;
  const spread = (a0, a1, t0, t1) => { for (let a = a0; a <= a1; a++) days.push({ d: a, t: a0 === a1 ? t1 : t0 + (t1 - t0) * (a - a0) / (a1 - a0) }); };
  spread(21, 40, s[1].t + 0.6, s[1].m1);
  spread(41, 60, s[3].t + 0.5, s[3].m1);
  spread(61, 65, s[3].m1 + 0.5, s[3].m2);
  const dayAt = (t) => { let d = 20; for (const x of days) if (x.t <= t) d = x.d; return d; };
  const value = alexAt;
  const ev = {
    titleWords: [T(0, 0), T(0, 1), T(0, 2)],
    pill: T(0, 3),
    shake: [T(1, 0), T(1, 2)], // Penny wobbles nervously
    boom: s[3].m2, // age 65: Ben $405,036 vs Alex $379,259
    land: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs) — retimed from real durations in out/voice.json ----------
  const vo = [
    { at: 0.5, text: 'Alex saves a hundred a month from twenty. Ben, five hundred from forty. Who wins?' },
    { at: s[0].m1 - 1.2, text: 'Alex starts at twenty.' },
    { at: s[0].m2 - 2.0, text: 'Ben waits until forty — then goes big.' },
    { at: s[0].m2 + 0.35, text: 'Same seven percent for both.' },
    { at: s[1].m1 - 1.6, text: 'By forty, Alex already has...' },
    { at: s[1].m2 - 1.6, text: 'fifty-two thousand. Ben? Zero.' },
    { at: s[1].m2 + 0.35, text: 'But Ben is about to go five times harder.' },
    { at: s[2].m1 - 1.8, text: 'Alex paid in fifty-four thousand.' },
    { at: s[2].m2 - 2.0, text: 'Ben paid in a hundred and fifty thousand.' },
    { at: s[2].m2 + 0.35, text: 'Almost three times more!' },
    { at: s[3].m1 - 1.6, text: "At sixty, it's neck and neck!" },
    { at: s[3].m2 - 2.6, text: 'At sixty-five, Ben wins... by twenty-six thousand.' },
    { at: s[3].m2 + 0.35, text: "Wait. That's it?" },
    { at: s[4].m1 - 2.2, text: "Alex's first hundred became twenty-three hundred." },
    { at: s[4].m2 - 1.8, text: "Ben's first hundred? Just five seventy." },
    { at: s[4].m2 + 0.35, text: 'Time did the heavy lifting for Alex.' },
    { at: s[5].m1 - 1.8, text: 'If Ben had also started at twenty...' },
    { at: s[5].m2 - 1.3, text: "he'd have almost two million." },
    { at: s[5].m2 + 0.35, text: 'Start small. Just start early.' },
    { at: T(OUTRO) + 0.15, text: 'Time is cheaper than money.' },
    { at: ev.subscribe + 0.3, text: 'Alex or Ben? Tell me in the comments!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[2], sync: 'v' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    age40: s[1].m1, age60: s[3].m1, boom: ev.boom, why: s[4].m2, rule72: s[5].m1,
  };
  steps.forEach((x, i) => { markers['step' + (i + 1)] = { t: x.t, sync: 'av' }; });

  const SCORE = { alexAt, benAt, FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo, days, dayAt, value, GREEN, GOLD, RED, SKY, PLUM, INK };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
