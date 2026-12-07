// THE SCORE — single source of truth for music AND picture.
// "$1,000,000 Now or $1 That Doubles for 21 Days?" (Money, Simply #32) — 9:16 explainer, v3: 6 parts, one part = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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
  const STAGES = ['Deal', 'Slow', 'Close', 'Why', 'You'];
  // sticker palette on cream paper
  const GREEN = '#19B86A', GOLD = '#FFC23D', RED = '#FF5A4E', SKY = '#5DB8FF', PLUM = '#A77BFF', INK = '#17171C';
  const steps = [
    { n: '01', title: 'The deal', stage: 0, accent: GOLD, cap: ['Your dollar', ['doubles', INK, GOLD], '\nevery day for 3 weeks'] },
    { n: '02', title: 'Week 1', stage: 1, accent: SKY, cap: ['After 7 days:', ['$64', INK, SKY]] },
    { n: '03', title: 'Week 2', stage: 1, accent: PLUM, cap: [['$8,192', INK, PLUM], '— still\nway behind'] },
    { n: '04', title: 'Week 3', stage: 2, accent: GREEN, cap: ['Still losing…', ['until day 21', '#FFFFFF', GREEN]] },
    { n: '05', title: 'Why?', stage: 3, accent: GOLD, cap: ['Half the money', ['came on', INK, GOLD], 'the last day'] },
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
  const value = (d) => Math.pow(2, d - 1); // $1 on day 1, doubling daily
  const days = [];
  const spread = (d0, d1, t0, t1) => { for (let d = d0; d <= d1; d++) days.push({ d, t: d0 === d1 ? t1 : lerpT(t0, t1, (d - d0) / (d1 - d0)) }); };
  function lerpT(a, b, u) { return a + (b - a) * u; }
  const s = steps;
  days.push({ d: 1, t: s[0].m1 }, { d: 2, t: s[0].m2 }, { d: 3, t: s[0].m2 + 0.5 }, { d: 4, t: s[0].m2 + 1.0 });
  spread(5, 7, s[1].t + 0.7, s[1].m1);
  spread(8, 14, s[2].t + 0.6, s[2].m1);
  spread(15, 20, s[3].t + 0.6, s[3].m1);
  days.push({ d: 21, t: s[3].m2 });
  const dayAt = (t) => { let d = 0; for (const x of days) if (x.t <= t) d = x.d; return d; };

  const ev = {
    titleWords: [T(0, 0), T(0, 1), T(0, 2)],
    pill: T(0, 3),
    shake: [T(1, 0), T(1, 2)], // Penny wobbles nervously
    boom: s[3].m2, // day 21: $1,048,576
    land: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs) — retimed from real durations in out/voice.json ----------
  const vo = [
    { at: 0.6, text: 'A million dollars now — or one dollar that doubles every day for three weeks?' },
    { at: s[0].m1 - 0.8, text: "Here's the deal." },
    { at: s[0].m2 - 1.2, text: 'Day one, you get one dollar.' },
    { at: s[0].m2 + 0.35, text: 'Then two. Then four. Then eight.' },
    { at: s[1].m1 - 1.2, text: 'After a whole week, you have...' },
    { at: s[1].m2 - 1.05, text: 'sixty-four dollars.' },
    { at: s[1].m2 + 0.35, text: 'The million is laughing at you.' },
    { at: s[2].m1 - 1.6, text: 'Two weeks. Surely it is big now?' },
    { at: s[2].m2 - 1.6, text: 'Eight thousand. Still way behind.' },
    { at: s[2].m2 + 0.35, text: 'Most people quit right here.' },
    { at: s[3].m1 - 2.0, text: 'Day twenty: half a million. Still losing!' },
    { at: s[3].m2 - 2.45, text: 'Day twenty-one... one million and forty-eight thousand!' },
    { at: s[3].m2 + 0.35, text: 'You win — by a hair.' },
    { at: s[4].m1 - 1.0, text: 'Here is the crazy part.' },
    { at: s[4].m2 - 2.3, text: 'Half of all the money came on the very last day.' },
    { at: s[4].m2 + 0.35, text: 'One day less, and you lose.' },
    { at: s[5].m1 - 2.55, text: 'At seven percent a year, money doubles in ten years.' },
    { at: s[5].m2 - 2.6, text: 'Start at twenty-five, and it doubles about four times.' },
    { at: s[5].m2 + 0.35, text: 'Start late — and you miss the big one.' },
    { at: T(OUTRO) + 0.15, text: 'Small money plus lots of time — equals big money.' },
    { at: ev.subscribe + 0.3, text: 'Dollar or the million? Tell me in the comments!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[2], sync: 'v' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    day7: s[1].m1, day14: s[2].m1, day20: s[3].m1, boom: ev.boom, why: s[4].m2, rule72: s[5].m1,
  };
  steps.forEach((x, i) => { markers['step' + (i + 1)] = { t: x.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo, days, dayAt, value, GREEN, GOLD, RED, SKY, PLUM, INK };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
