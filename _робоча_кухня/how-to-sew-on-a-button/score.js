// THE SCORE — single source of truth for music AND picture.
// "How to Sew On a Button" — 9:16 explainer, v3: 6 steps, one step = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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

  // ---------- harmony: a warm 4-bar loop ----------
  const loop = ['F', 'C', 'Dm', 'Bb'];
  const prog = [];
  for (let b = 0; b < OUTRO; b++) prog.push([b, 0, 4, loop[b % 4]]);
  prog.push([OUTRO, 0, 4, 'Bb'], [OUTRO + 1, 0, 4, 'C'], [OUTRO + 2, 0, 4, 'Fmaj9'], [OUTRO + 3, 0, 4, 'Fmaj9']);
  const { chords, chordAt } = makeChords(clock, {
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' },
    Bb: { notes: ['Bb3', 'D4', 'F4'], bass: 'Bb1' },
    Fmaj9: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'F1' },
  }, prog);

  const HOOK = {
    1: [['C5', 0, 2], ['A4', 2, 1], ['C5', 3, 1], ['F5', 4, 2], ['E5', 6, 1], ['D5', 7, 1]],
    2: [['C5', 0, 3], ['G4', 3, 1], ['C5', 4, 2], ['E5', 6, 2]],
  };
  const musicbox = [...placeBar(clock, HOOK[1], 0, 12), ...placeBar(clock, HOOK[2], 1, 12)];

  // ---------- the steps ----------
  const PENTA = ['F5', 'G5', 'A5', 'C6', 'D6', 'F6', 'G6'];
  const note = (t, i) => ({ t, midi: m(PENTA[i % PENTA.length]) });
  const STAGES = ['Start', 'Thread', 'Sew', 'Stem', 'Tie off'];
  const steps = [
    {
      n: '01', title: 'Thread it', stage: 1, bg: '#F07C4F', bg2: '#F5A06A', ink: '#FFFFFF', accent: '#2B2B33',
      cap: ['Cut', ['24 in / 60 cm', '#FFFFFF', '#2B2B33'], ',\nthread it,', ['knot', '#2B2B33'], 'the ends'],
    },
    {
      n: '02', title: 'Place it', stage: 1, bg: '#B8A6F2', bg2: '#D9CEFA', ink: '#5B45C9', accent: '#7A62E0',
      cap: [['Up', '#5B45C9'], 'from the back,\nslide the', ['button', '#FFFFFF', '#2B2B33'], 'on'],
    },
    {
      n: '03', title: 'Add a spacer', stage: 2, bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B',
      cap: ['Lay a', ['toothpick', '#FFFFFF', '#2B2B33'], 'on top —\nsew', ['over it', '#2F8C5A']],
    },
    {
      n: '04', title: 'Sew through', stage: 2, bg: '#F1D19A', bg2: '#F7E3BE', ink: '#B9802C', accent: '#D4963A',
      cap: [['Up & down', '#B9802C'], 'through the holes,\n', ['5–6 times', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '05', title: 'Wrap a stem', stage: 3, bg: '#F4A7B9', bg2: '#F9CBD6', ink: '#B23A5B', accent: '#C9506F',
      cap: ['Pull the pick,', ['wrap 3×', '#FFFFFF', '#2B2B33'], '\nunder the', ['button', '#B23A5B']],
    },
    {
      n: '06', title: 'Tie off', stage: 4, bg: '#F7D64A', bg2: '#FBE78E', ink: '#2B2B33', accent: '#2B2B33',
      cap: ['Needle to the back,\n', ['3 tiny knots', '#FFFFFF', '#2B2B33'], ', then', ['cut', '#E86A43']],
    },
  ];
  steps.forEach((st, i) => {
    st.bar = B(i);
    st.t = T(st.bar);
    st.m1 = T(st.bar + 1, 2); // move 1 lands here (end of line A)
    st.m2 = T(st.bar + 3, 0); // move 2 lands here (end of line B)
  });
  const TRAVEL = 0.8; // every move glides for 0.8 s and LANDS on its beat

  const moves = {};
  steps.forEach((st, i) => { moves['s' + (i + 1)] = [note(st.m1, i), note(st.m2, i + 1)]; });

  const ev = {
    titleWords: [T(0, 0), T(0, 1), T(0, 2)],
    pill: T(0, 3),
    shake: [T(1, 0), T(1, 2)], // the button pops off, lands
    done: steps[5].m2, // the thread is cut
    shirtLand: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs Charlie) ----------
  const st = steps;
  const vo = [
    { at: 0.6, text: "Here's how to sew a button on for good — in one minute." },
    { at: st[0].m1 - 2.15, text: 'First, cut about two feet of thread.' },
    { at: st[0].m2 - 2.07, text: 'Thread the needle, then knot the ends.' },
    { at: st[0].m2 + 0.35, text: 'Double thread is stronger.' },
    { at: st[1].m1 - 1.31, text: 'Push the needle up from the back.' },
    { at: st[1].m2 - 1.60, text: 'Slide the button down the thread.' },
    { at: st[1].m2 + 0.35, text: 'Use the old marks as a guide.' },
    { at: st[2].m1 - 1.22, text: 'Lay a toothpick on top.' },
    { at: st[2].m2 - 1.41, text: 'Your stitches go right over it.' },
    { at: st[2].m2 + 0.35, text: "So it won't be too tight." },
    { at: st[3].m1 - 1.23, text: 'Go down through the next hole.' },
    { at: st[3].m2 - 1.67, text: 'Up and down, five or six times.' },
    { at: st[3].m2 + 0.35, text: 'Pull each stitch snug.' },
    { at: st[4].m1 - 1.04, text: 'Pull out the toothpick.' },
    { at: st[4].m2 - 1.41, text: 'Wrap the thread under the button.' },
    { at: st[4].m2 + 0.35, text: 'Three times makes a strong stem.' },
    { at: st[5].m1 - 1.18, text: 'Push the needle to the back.' },
    { at: st[5].m2 - 2.15, text: 'Tie three tiny knots, then cut.' },
    { at: st[5].m2 + 0.35, text: "It's on for good." },
    { at: T(OUTRO) + 0.15, text: 'Done! You just sewed on a button.' },
    { at: ev.subscribe + 0.3, text: 'What should I teach you next? Comment — and subscribe!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[0], sync: 'av' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    snip: st[0].m1, place: st[1].m2, pick: st[2].m1, sew: st[3].m2, stem: st[4].m2, done: ev.done,
  };
  steps.forEach((s, i) => { markers['step' + (i + 1)] = { t: s.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
