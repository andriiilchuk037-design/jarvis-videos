// THE SCORE — single source of truth for music AND picture.
// "Shoe Polish: 3 Mistakes" (format F2: mistake → fix) — 9:16 explainer, v3: 6 steps, one step = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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
  const STAGES = ['Start', 'Clean', 'Polish', 'Shine', 'Done'];
  const steps = [
    {
      n: '01', title: 'Dirty shoes', stage: 1, kind: 'wrong', tag: 'MISTAKE 1 / 3', bg: '#F28B7D', bg2: '#F7B1A6', ink: '#FFFFFF', accent: '#2B2B33',
      cap: ['Polishing', ['dirty', '#FFFFFF', '#2B2B33'], 'shoes\n=', ['scratches', '#2B2B33']],
    },
    {
      n: '02', title: 'Brush first', stage: 1, kind: 'fix', tag: 'THE FIX', bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B',
      cap: [['Brush', '#FFFFFF', '#2B2B33'], 'first,\nthen a', ['damp cloth', '#2F8C5A']],
    },
    {
      n: '03', title: 'Too much polish', stage: 2, kind: 'wrong', tag: 'MISTAKE 2 / 3', bg: '#F28B7D', bg2: '#F7B1A6', ink: '#FFFFFF', accent: '#2B2B33',
      cap: [['Too much', '#FFFFFF', '#2B2B33'], 'polish\ncracks &', ['smudges', '#2B2B33']],
    },
    {
      n: '04', title: 'Thin layers', stage: 2, kind: 'fix', tag: 'THE FIX', bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B',
      cap: ['A', ['tiny bit', '#FFFFFF', '#2B2B33'], ',\nsmall', ['circles', '#2F8C5A']],
    },
    {
      n: '05', title: 'No buffing', stage: 3, kind: 'wrong', tag: 'MISTAKE 3 / 3', bg: '#F28B7D', bg2: '#F7B1A6', ink: '#FFFFFF', accent: '#2B2B33',
      cap: ['No', ['buffing', '#FFFFFF', '#2B2B33'], '\n=', ['no shine', '#2B2B33']],
    },
    {
      n: '06', title: 'Buff it', stage: 3, kind: 'fix', tag: 'THE FIX', bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B',
      cap: [['Buff', '#FFFFFF', '#2B2B33'], 'fast +\na', ['drop of water', '#2F8C5A']],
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
    shake: [T(1, 0), T(1, 2)], // the shoe drops in and gleams
    done: steps[5].m2, // mirror shine
    land: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs Charlie) ----------
  const st = steps;
  const vo = [
    { at: 0.6, text: "Shoes that shine like a mirror \u2014 just skip these three mistakes." },
    { at: st[0].m1 - 2.17, text: "Mistake one: polishing dirty shoes." },
    { at: st[0].m2 - 1.55, text: "The dirt grinds into the leather." },
    { at: st[0].m2 + 0.2, text: "Hello, scratches." },
    { at: st[1].m1 - 1.19, text: "Brush off the dust first." },
    { at: st[1].m2 - 1.25, text: "Then wipe with a damp cloth." },
    { at: st[1].m2 + 0.2, text: "Clean shoes shine best." },
    { at: st[2].m1 - 2.15, text: "Mistake two: way too much polish." },
    { at: st[2].m2 - 1.63, text: "Thick layers crack and smudge." },
    { at: st[2].m2 + 0.2, text: "More is not better." },
    { at: st[3].m1 - 1.20, text: "Take a tiny bit on a cloth." },
    { at: st[3].m2 - 2.36, text: "Rub in small circles, let it dry." },
    { at: st[3].m2 + 0.2, text: "About five minutes." },
    { at: st[4].m1 - 1.97, text: "Mistake three: skipping the buff." },
    { at: st[4].m2 - 1.25, text: "Polish alone looks dull." },
    { at: st[4].m2 + 0.2, text: "So close!" },
    { at: st[5].m1 - 1.65, text: "Buff fast with a horsehair brush." },
    { at: st[5].m2 - 1.36, text: "A drop of water on the toe." },
    { at: st[5].m2 + 0.2, text: "Mirror shine!" },
    { at: T(OUTRO) + 0.45, text: 'Done! Shoes that shine.' },
    { at: ev.subscribe + 0.3, text: 'What should Dad teach next? Comment — and subscribe!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[2], sync: 'v' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    scratch: st[0].m2, brush: st[1].m1, glob: st[2].m1, circles: st[3].m2, dull: st[4].m2, done: ev.done,
  };
  steps.forEach((s, i) => { markers['step' + (i + 1)] = { t: s.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
