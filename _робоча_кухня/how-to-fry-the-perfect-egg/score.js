// THE SCORE — single source of truth for music AND picture.
// "How to Fry the Perfect Egg" — 9:16 explainer, v3: 6 steps, one step = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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
  const STAGES = ['Start', 'Heat', 'Crack', 'Cook', 'Serve'];
  const steps = [
    {
      n: '01', title: 'Heat the pan', stage: 1, bg: '#F7D64A', bg2: '#FBE78E', ink: '#2B2B33', accent: '#2B2B33',
      cap: [['Medium', '#FFFFFF', '#2B2B33'], 'heat +\na little', ['butter', '#B9802C']],
    },
    {
      n: '02', title: 'Crack it', stage: 2, bg: '#F07C4F', bg2: '#F5A06A', ink: '#FFFFFF', accent: '#2B2B33',
      cap: ['Crack on a', ['flat', '#FFFFFF', '#2B2B33'], 'surface,\ninto a', ['bowl', '#2B2B33'], 'first'],
    },
    {
      n: '03', title: 'Slide it in', stage: 3, bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B',
      cap: ['Bowl', ['low', '#2F8C5A'], '— slide\nthe egg in', ['gently', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '04', title: 'Low & slow', stage: 3, bg: '#B8A6F2', bg2: '#D9CEFA', ink: '#5B45C9', accent: '#7A62E0',
      cap: ['Turn it', ['down', '#5B45C9'], ',\ncook', ['2–3 min', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '05', title: 'Cover it', stage: 3, bg: '#F1D19A', bg2: '#F7E3BE', ink: '#B9802C', accent: '#D4963A',
      cap: ['A', ['lid', '#FFFFFF', '#2B2B33'], 'steams\nthe', ['top', '#B9802C'], 'of the white'],
    },
    {
      n: '06', title: 'Serve it', stage: 4, bg: '#F4A7B9', bg2: '#F9CBD6', ink: '#B23A5B', accent: '#C9506F',
      cap: ['Slide it out,', ['pinch', '#FFFFFF', '#2B2B33'], '\nof', ['salt & pepper', '#B23A5B']],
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
    shake: [T(1, 0), T(1, 2)], // the egg drops in and wobbles
    done: steps[5].m2, // salt & pepper
    land: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs Charlie) ----------
  const st = steps;
  const vo = [
    { at: 0.6, text: "Here's how to fry the perfect egg — in one minute." },
    { at: st[0].m1 - 1.19, text: 'Put a pan on medium heat.' },
    { at: st[0].m2 - 1.34, text: 'Add a little butter or oil.' },
    { at: st[0].m2 + 0.35, text: 'Wait until it foams.' },
    { at: st[1].m1 - 1.74, text: 'Crack the egg on a flat surface.' },
    { at: st[1].m2 - 1.88, text: 'Open it into a small bowl first.' },
    { at: st[1].m2 + 0.35, text: 'Easy to fish out any shell.' },
    { at: st[2].m1 - 1.47, text: 'Hold the bowl close to the pan.' },
    { at: st[2].m2 - 1.37, text: 'Gently slide the egg in.' },
    { at: st[2].m2 + 0.35, text: 'A soft sizzle means just right.' },
    { at: st[3].m1 - 1.29, text: 'Now turn the heat down a bit.' },
    { at: st[3].m2 - 1.29, text: 'Cook for two to three minutes.' },
    { at: st[3].m2 + 0.35, text: "Don't poke it. Let it set." },
    { at: st[4].m1 - 1.15, text: 'Cover the pan with a lid.' },
    { at: st[4].m2 - 1.56, text: 'The steam cooks the top of the white.' },
    { at: st[4].m2 + 0.35, text: 'No flipping needed!' },
    { at: st[5].m1 - 1.38, text: 'Slide a spatula underneath.' },
    { at: st[5].m2 - 1.30, text: 'Add a pinch of salt and pepper.' },
    { at: st[5].m2 + 0.35, text: 'Want it firmer? One more minute.' },
    { at: T(OUTRO) + 0.15, text: 'Done! The perfect fried egg.' },
    { at: ev.subscribe + 0.3, text: 'What should I teach you next? Comment — and subscribe!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[2], sync: 'v' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    heat: st[0].m1, crack: st[1].m1, slide: st[2].m1, low: st[3].m1, lid: st[4].m1, done: ev.done,
  };
  steps.forEach((s, i) => { markers['step' + (i + 1)] = { t: s.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
