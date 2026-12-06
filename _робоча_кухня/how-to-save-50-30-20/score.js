// THE SCORE — single source of truth for music AND picture.
// "How to Save: the 50/30/20 Rule" — 9:16 explainer, v3: 6 steps, one step = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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
  const STAGES = ['Start', 'Pay', 'Split', 'Save', 'Done'];
  const MONEY = { PAY: 2000, NEEDS: 1000, WANTS: 600, SAVE: 400, YEAR: 4800 };
  const steps = [
    {
      n: '01', title: 'Take-home pay', stage: 1, bg: '#B8A6F2', bg2: '#D9CEFA', ink: '#5B45C9', accent: '#7A62E0',
      cap: ['Start with your', ['take-home', '#FFFFFF', '#2B2B33'], '\npay —', ['after tax', '#5B45C9']],
    },
    {
      n: '02', title: 'Three jars', stage: 2, bg: '#F7D64A', bg2: '#FBE78E', ink: '#2B2B33', accent: '#2B2B33',
      cap: ['Split it into', ['3 jars', '#FFFFFF', '#2B2B33'], '\n50 · 30 · 20'],
    },
    {
      n: '03', title: '50% needs', stage: 2, bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B',
      cap: ['Half for', ['needs', '#FFFFFF', '#2B2B33'], '\nrent, food,', ['bills', '#2F8C5A']],
    },
    {
      n: '04', title: '30% wants', stage: 2, bg: '#F07C4F', bg2: '#F5A06A', ink: '#FFFFFF', accent: '#2B2B33',
      cap: ['30% for', ['wants', '#FFFFFF', '#2B2B33'], '—\nfun is in the', ['plan', '#FFFFFF', '#E86A43']],
    },
    {
      n: '05', title: '20% savings', stage: 3, bg: '#F1D19A', bg2: '#F7E3BE', ink: '#B9802C', accent: '#D4963A',
      cap: [['Pay yourself', '#FFFFFF', '#2B2B33'], '\nfirst — on', ['payday', '#B9802C']],
    },
    {
      n: '06', title: 'Watch it grow', stage: 3, bg: '#F4A7B9', bg2: '#F9CBD6', ink: '#B23A5B', accent: '#C9506F',
      cap: ['Every month', ['adds up', '#FFFFFF', '#2B2B33']],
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
    shake: [T(1, 0), T(1, 2)], // coins drop into the hook jars
    done: steps[5].m2,
    land: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs Charlie) ----------
  const st = steps;
  const vo = [
    { at: 0.6, text: "Here's how to save money with the fifty-thirty-twenty rule." },
    { at: st[0].m1 - 1.59, text: 'Start with your take-home pay.' },
    { at: st[0].m2 - 1.38, text: "That's what you get after taxes." },
    { at: st[0].m2 + 0.2, text: 'Say, two thousand dollars.' },
    { at: st[1].m1 - 1.20, text: 'Now grab three jars.' },
    { at: st[1].m2 - 1.53, text: 'Fifty, thirty, and twenty percent.' },
    { at: st[1].m2 + 0.2, text: 'Or three bank accounts.' },
    { at: st[2].m1 - 1.00, text: 'Half goes to needs.' },
    { at: st[2].m2 - 2.19, text: 'Rent, food, bills, and the bus.' },
    { at: st[2].m2 + 0.2, text: "That's one thousand." },
    { at: st[3].m1 - 1.39, text: 'Thirty percent is for wants.' },
    { at: st[3].m2 - 1.59, text: 'Games, takeout, new clothes.' },
    { at: st[3].m2 + 0.2, text: 'Fun is part of the plan.' },
    { at: st[4].m1 - 1.63, text: 'The last twenty goes to savings.' },
    { at: st[4].m2 - 1.40, text: 'Move it the day you get paid.' },
    { at: st[4].m2 + 0.2, text: 'Pay yourself first.' },
    { at: st[5].m1 - 1.19, text: 'Do it every single month.' },
    { at: st[5].m2 - 2.30, text: "In a year, that's forty-eight hundred dollars." },
    { at: st[5].m2 + 0.2, text: 'Start small if you need to.' },
    { at: T(OUTRO) + 0.45, text: 'Done! Your money has a plan.' },
    { at: ev.subscribe + 0.3, text: 'What should Dad teach next? Comment — and subscribe!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[2], sync: 'v' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    pay: st[0].m1, jars: st[1].m1, needs: st[2].m1, wants: st[3].m1, save: st[4].m1, done: ev.done,
  };
  steps.forEach((s, i) => { markers['step' + (i + 1)] = { t: s.t, sync: 'av' }; });

  const SCORE = { MONEY, FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
