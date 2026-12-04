// THE SCORE — single source of truth for music AND picture.
// "Как завязать галстук" — 9:16 explainer, 5 steps, one step = 3 bars (6 s) at 120 BPM.
// Every step: line A (voice) -> move 1 lands on the next bar line -> line B -> move 2 lands on beat 1 of the 3rd bar.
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
  const STEP_BARS = 3;
  const B = (i) => 2 + i * STEP_BARS; // first bar of step i (0..4)
  const OUTRO = B(5); // bar 17
  const DURATION = T(OUTRO + 3) + 1.8; // ≈ 42.3 s

  const S = {
    hook: [0, T(2)],
    step1: [T(B(0)), T(B(1))],
    step2: [T(B(1)), T(B(2))],
    step3: [T(B(2)), T(B(3))],
    step4: [T(B(3)), T(B(4))],
    step5: [T(B(4)), T(OUTRO)],
    outro: [T(OUTRO), DURATION],
  };

  // ---------- harmony: a bright 4-bar loop ----------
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
  const STAGES = ['Start', 'Prep', 'Wrap', 'Loop', 'Done'];
  const steps = [
    {
      n: '01', title: 'Prep', stage: 1, bg: '#F07C4F', bg2: '#F5A06A', ink: '#FFFFFF', accent: '#2B2B33',
      cap: [['Wide', '#2B2B33'], 'end on the right,\n', ['12 in lower', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '02', title: 'Wrap', stage: 2, bg: '#B8A6F2', bg2: '#D9CEFA', ink: '#5B45C9', accent: '#7A62E0',
      cap: [['Over', '#5B45C9'], 'to the left,\nthen', ['behind', '#FFFFFF', '#2B2B33'], 'to the right'],
    },
    {
      n: '03', title: 'Loop', stage: 3, bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B',
      cap: ['Once more', ['over', '#2F8C5A'], ',\nthen', ['up into the loop', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '04', title: 'Through', stage: 3, bg: '#F1D19A', bg2: '#F7E3BE', ink: '#B9802C', accent: '#D4963A',
      cap: ['Down', ['through the knot', '#FFFFFF', '#2B2B33'], '\nin front'],
    },
    {
      n: '05', title: 'Tighten', stage: 4, bg: '#F7D64A', bg2: '#FBE78E', ink: '#2B2B33', accent: '#2B2B33',
      cap: ['Hold the narrow end,', ['slide the knot', '#FFFFFF', '#E86A43'], '\nup to the collar'],
    },
  ];
  steps.forEach((st, i) => {
    st.bar = B(i);
    st.t = T(st.bar);
    st.m1 = T(st.bar + 1, 0); // move 1 lands here (end of line A)
    st.m2 = T(st.bar + 2, 1); // move 2 lands here (end of line B)
  });
  const TRAVEL = 0.8; // every move glides for 0.8 s and LANDS on its beat

  // every landing = one marimba note
  const s5 = steps[4];
  const moves = {
    s1: [note(steps[0].m1, 0)],
    s2: [note(steps[1].m1, 1), note(steps[1].m2, 2)],
    s3: [note(steps[2].m1, 2), note(steps[2].m2, 3)],
    s4: [note(steps[3].m1, 3), note(steps[3].m2, 4)],
    s5: [note(T(s5.bar, 3), 2), note(T(s5.bar + 1, 1), 3), note(T(s5.bar + 1, 3), 4)], // knot slides up in three nudges
  };

  const ev = {
    titleWords: [T(0, 0), T(0, 1), T(0, 2)],
    pill: T(0, 3),
    shake: [T(1, 0), T(1, 2)],
    ruler: [T(B(0) + 1, 1.5), T(B(0) + 1, 2), T(B(0) + 1, 2.5)],
    cm30: T(B(0) + 1, 3.5),
    belt: T(s5.bar + 2, 2),
    tieLand: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 3),
  };

  // ---------- voiceover (Russian, piper ru_RU-dmitri via bin/piper) ----------
  const st = steps;
  const vo = [
    { at: 0.6, text: "Want a knot this sharp? Here's how — in five steps." },
    { at: st[0].t + 0.15, text: 'Drape the tie around your neck.' },
    { at: st[0].m1 + 0.15, text: 'Wide end on the right — about twelve inches lower.' },
    { at: st[1].t + 0.65, text: 'Over the narrow end — to the left.' },
    { at: st[1].m1 + 0.6, text: 'Now wrap it behind — to the right.' },
    { at: st[2].t + 0.4, text: 'Over again — to the left.' },
    { at: st[2].m1 + 0.6, text: 'Up — into the loop at the neck.' },
    { at: st[3].t + 0.15, text: 'Down — through the knot in front.' },
    { at: st[3].m1 + 0.7, text: 'Almost there!' },
    { at: st[4].t + 0.15, text: 'Hold the narrow end and slide the knot up to the collar.' },
    { at: T(s5.bar + 1, 3) + 0.15, text: 'The tip should just touch your belt.' },
    { at: T(OUTRO) + 0.15, text: 'Done! Now you know how to tie a tie.' },
    { at: ev.subscribe + 0.3, text: 'What should I teach next? Comment below!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[0], sync: 'av' },
    step1: { t: st[0].t, sync: 'av' },
    step2: { t: st[1].t, sync: 'av' },
    step3: { t: st[2].t, sync: 'av' },
    step4: { t: st[3].t, sync: 'av' },
    step5: { t: st[4].t, sync: 'av' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    over: st[1].m1, behind: st[1].m2, loop: st[2].m2, knot: st[3].m2, belt: ev.belt,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
