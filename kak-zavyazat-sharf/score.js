// THE SCORE — single source of truth for music AND picture.
// "Как завязать шарф" — 9:16 explainer, 5 steps, one step = 3 bars (6 s) at 120 BPM.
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

  // ---------- the steps (Parisian knot) ----------
  const PENTA = ['F5', 'G5', 'A5', 'C6', 'D6', 'F6', 'G6'];
  const note = (t, i) => ({ t, midi: m(PENTA[i % PENTA.length]) });
  const STAGES = ['Старт', 'Подготовка', 'На шее', 'Узел', 'Готово'];
  const steps = [
    {
      n: '01', title: 'Сложи пополам', stage: 1, bg: '#F07C4F', bg2: '#F5A06A', ink: '#FFFFFF', accent: '#2B2B33',
      cap: ['Шарф', ['пополам', '#FFFFFF', '#2B2B33'], ':\nтут', ['петля', '#2B2B33'], ', там концы'],
    },
    {
      n: '02', title: 'На шею', stage: 2, bg: '#B8A6F2', bg2: '#D9CEFA', ink: '#5B45C9', accent: '#7A62E0',
      cap: ['Накинь на шею:\n', ['петля', '#5B45C9'], 'короче,', ['концы длиннее', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '03', title: 'Концы в петлю', stage: 3, bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B',
      cap: [['Концы', '#2F8C5A'], '— в петлю\nи', ['насквозь вниз', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '04', title: 'Подтяни', stage: 3, bg: '#F1D19A', bg2: '#F7E3BE', ink: '#B9802C', accent: '#D4963A',
      cap: [['Петлю', '#B9802C'], '— к шее,\n', ['не туго', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '05', title: 'Расправь', stage: 4, bg: '#F7D64A', bg2: '#FBE78E', ink: '#2B2B33', accent: '#2B2B33',
      cap: ['Расправь', ['концы', '#FFFFFF', '#E86A43'], '\nи узел'],
    },
  ];
  steps.forEach((st, i) => {
    st.bar = B(i);
    st.t = T(st.bar);
    st.m1 = T(st.bar + 1, 0); // move 1 lands here (end of line A)
    st.m2 = T(st.bar + 2, 1); // move 2 lands here (end of line B)
  });
  const TRAVEL = 0.8; // every move glides for 0.8 s and LANDS on its beat

  const s4 = steps[3];
  const moves = {
    s1: [note(steps[0].m1, 0), note(steps[0].m2, 1)],
    s2: [note(steps[1].m1, 1), note(steps[1].m2, 2)],
    s3: [note(steps[2].m1, 2), note(steps[2].m2, 3)],
    s4: [note(T(s4.bar, 3), 2), note(T(s4.bar + 1, 1), 3), note(T(s4.bar + 1, 3), 4)], // the loop slides up in three nudges
    s5: [note(steps[4].m1, 4), note(steps[4].m2, 5)],
  };

  const ev = {
    titleWords: [T(0, 0), T(0, 1), T(0, 2)],
    pill: T(0, 3),
    shake: [T(1, 0), T(1, 2)],
    loopLabel: steps[0].m1 + 1.0,
    done: steps[4].m2,
    tieLand: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 3),
  };

  // ---------- voiceover (Russian, ElevenLabs Charlie) ----------
  const st = steps;
  const vo = [
    { at: 0.6, text: 'Как красиво завязать шарф? Парижский узел — смотри!' },
    { at: st[0].t + 0.65, text: 'Сложи шарф пополам.' },
    { at: st[0].m1 + 0.15, text: 'С одной стороны — петля, с другой — концы.' },
    { at: st[1].t + 0.75, text: 'Накинь его на шею.' },
    { at: st[1].m1 + 0.9, text: 'Петля — короче, концы — длиннее.' },
    { at: st[2].t + 0.7, text: 'Оба конца — в петлю.' },
    { at: st[2].m1 + 1.5, text: 'И протяни насквозь.' },
    { at: st[3].t + 0.15, text: 'Подтяни петлю к шее.' },
    { at: T(s4.bar + 1, 3) + 0.2, text: 'Не слишком туго.' },
    { at: st[4].t + 0.6, text: 'Расправь концы спереди.' },
    { at: st[4].m1 + 1.4, text: 'Уютно и стильно!' },
    { at: T(OUTRO) + 0.15, text: 'Готово! Это парижский узел.' },
    { at: ev.subscribe + 0.3, text: 'Подписывайся — будет ещё!' },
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
    fold: st[0].m1, drape: st[1].m1, through: st[2].m2, done: ev.done,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
