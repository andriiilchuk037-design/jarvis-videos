// THE SCORE — single source of truth for music AND picture.
// "Why Do Leaves Change Color in Fall?" (Why It Works #3) — 9:16 explainer, v3: 6 steps, one step = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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
  const loop = ['Dm', 'Bb', 'F', 'C'];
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
  const STAGES = ['Start', 'Green', 'Fade', 'Colors', 'Drop'];
  const steps = [
    { n: '01', title: 'Green mask', stage: 1, accent: '#5EE6D0', cap: [['Chlorophyll', '#13233F', '#5EE6D0'], '\nhides the', ['other colors', '#FFD24A']] },
    { n: '02', title: 'Longer nights', stage: 2, accent: '#7FB8FF', cap: ['Nights grow', ['longer', '#13233F', '#7FB8FF'], '\n→ no new', ['green', '#5EE6D0']] },
    { n: '03', title: 'Hidden yellow', stage: 3, accent: '#FFD24A', cap: [['Yellow', '#13233F', '#FFD24A'], 'was there\nall', ['summer', '#FFD24A']] },
    { n: '04', title: 'Brand-new red', stage: 3, accent: '#FF7A59', cap: ['Trapped', ['sugar', '#FFD24A'], '\n→ new', ['red', '#13233F', '#FF7A59']] },
    { n: '05', title: 'Not frost', stage: 3, accent: '#C9A6FF', cap: ['"Frost paints"?', ['Myth.', '#13233F', '#C9A6FF'], '\nIt\'s', ['night length', '#7FB8FF']] },
    { n: '06', title: 'Pack & drop', stage: 4, accent: '#5EE6D0', cap: ['Save', ['nutrients', '#5EE6D0'], '\nthen', ['let go', '#13233F', '#5EE6D0']] },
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
    shake: [T(1, 0), T(1, 2)], // leaves fall
    done: steps[5].m2, // repair
    land: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs Charlie) ----------
  const st = steps;
  const vo = [
    { at: 0.6, text: "Fall leaves don't turn yellow. They already were. How?" },
    { at: st[0].m1 - 1.94, text: "Leaves are packed with green chlorophyll." },
    { at: st[0].m2 - 2.07, text: "So much green, it hides other colors." },
    { at: st[0].m2 + 0.2, text: "Like paint over paint." },
    { at: st[1].m1 - 1.73, text: "In fall, the nights get longer." },
    { at: st[1].m2 - 1.89, text: "So the tree stops making new green." },
    { at: st[1].m2 + 0.2, text: "Old green breaks down." },
    { at: st[2].m1 - 1.77, text: "And the yellow underneath appears." },
    { at: st[2].m2 - 1.54, text: "It was hiding there all summer." },
    { at: st[2].m2 + 0.2, text: "Same family as in carrots." },
    { at: st[3].m1 - 2.62, text: "But here's the weird part: red is new." },
    { at: st[3].m2 - 1.81, text: "Trapped sugar turns into red pigment." },
    { at: st[3].m2 + 0.2, text: "Sunny days, cool nights." },
    { at: st[4].m1 - 2.01, text: "Myth: frost paints the leaves." },
    { at: st[4].m2 - 1.68, text: "The real trigger is longer nights." },
    { at: st[4].m2 + 0.2, text: "Frost isn't the painter." },
    { at: st[5].m1 - 2.25, text: "First, the tree pulls nutrients back." },
    { at: st[5].m2 - 1.60, text: "Then a seal cuts the leaf off." },
    { at: st[5].m2 + 0.2, text: "Brown means it's done." },
    { at: T(OUTRO) + 0.45, text: "The colors were hiding all summer." },
    { at: ev.subscribe + 0.3, text: 'What should I explain next? Tell me in the comments!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[2], sync: 'v' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    chloro: st[0].m1, night: st[1].m1, yellow: st[2].m1, red: st[3].m2, myth: st[4].m1, drop: ev.done,
  };
  steps.forEach((s, i) => { markers['step' + (i + 1)] = { t: s.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
