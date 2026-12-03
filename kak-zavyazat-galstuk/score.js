// THE SCORE — single source of truth for music AND picture.
// "Как завязать галстук" — 9:16 explainer, 5 steps, one step = 2 bars at 120 BPM.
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
  const DURATION = T(14) + 2.4; // ≈ 30.9 s

  const S = {
    hook: [0, T(2)],
    step1: [T(2), T(4)],
    step2: [T(4), T(6)],
    step3: [T(6), T(8)],
    step4: [T(8), T(10)],
    step5: [T(10), T(12)],
    outro: [T(12), DURATION],
  };

  // ---------- harmony: a bright 4-bar loop ----------
  const loop = ['F', 'C', 'Dm', 'Bb'];
  const prog = [];
  for (let b = 0; b < 12; b++) prog.push([b, 0, 4, loop[b % 4]]);
  prog.push([12, 0, 4, 'Bb'], [13, 0, 4, 'Fmaj9']);
  const { chords, chordAt } = makeChords(clock, {
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' },
    Bb: { notes: ['Bb3', 'D4', 'F4'], bass: 'Bb1' },
    Fmaj9: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'F1' },
  }, prog);

  // music-box hook under the title
  const HOOK = {
    1: [['C5', 0, 2], ['A4', 2, 1], ['C5', 3, 1], ['F5', 4, 2], ['E5', 6, 1], ['D5', 7, 1]],
    2: [['C5', 0, 3], ['G4', 3, 1], ['C5', 4, 2], ['E5', 6, 2]],
  };
  const musicbox = [...placeBar(clock, HOOK[1], 0, 12), ...placeBar(clock, HOOK[2], 1, 12)];

  // ---------- the steps ----------
  // each step starts with a STAMP (title + hard colour cut) on its downbeat
  const PENTA = ['F5', 'G5', 'A5', 'C6', 'D6', 'F6', 'G6'];
  const wr = (bar, beat, i) => ({ t: T(bar, beat), midi: m(PENTA[i % PENTA.length]) });
  const steps = [
    {
      n: '01', title: 'Подготовка', bg: '#F07C4F', bg2: '#F5A06A', ink: '#FFFFFF', accent: '#2B2B33', t: T(2),
      cap: [['Широкий', '#2B2B33'], 'конец — справа,\nна', ['30 см ниже', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '02', title: 'Поверх', bg: '#B8A6F2', bg2: '#D9CEFA', ink: '#5B45C9', accent: '#7A62E0', t: T(4),
      cap: [['Широкий', '#5B45C9'], 'поверх узкого\nи', ['оберни сзади', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '03', title: 'Петля', bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B', t: T(6),
      cap: ['Ещё раз', ['поверх', '#2F8C5A'], '—\nи вверх,', ['в петлю', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '04', title: 'Сквозь узел', bg: '#F1D19A', bg2: '#F7E3BE', ink: '#B9802C', accent: '#D4963A', t: T(8),
      cap: ['Вниз', ['сквозь узелок', '#FFFFFF', '#2B2B33'], '\nспереди'],
    },
    {
      n: '05', title: 'Затяни', bg: '#F7D64A', bg2: '#FBE78E', ink: '#2B2B33', accent: '#2B2B33', t: T(10),
      cap: ['Держи узкий,', ['подтяни узел', '#FFFFFF', '#E86A43'], '\nк воротнику'],
    },
  ];

  // every move of the tie = one marimba note (ascending pentatonic per step)
  const mv = (bars) => bars.map(([bar, beat], i) => wr(bar, beat, i));
  const moves = {
    s1: mv([[2, 2], [2, 2.5], [2, 3]]), // the ruler grows
    s2: mv([[4, 1], [4, 2], [5, 0], [5, 1]]), // over, across, wrap behind, round
    s3: mv([[6, 1], [6, 3], [7, 0.5]]), // over again, up, into the loop
    s4: mv([[8, 1], [8, 2], [8, 3], [9, 0]]), // down through the knot, knot forms
    s5: mv([[10, 1], [10, 2], [10, 3]]), // knot slides up to the collar
  };

  const ev = {
    titleWords: [T(0, 0), T(0, 1), T(0, 2)], // "Как" "завязать" "галстук"
    pill: T(0, 3), // "за 5 шагов"
    shake: [T(1, 0), T(1, 2)], // the loose tie swings
    cm30: T(3, 0), // "≈ 30 см" stamp
    belt: T(11, 0), // tip reaches the belt: check
    tieLand: T(12, 1),
    subscribe: T(13, 2),
    end: T(14),
  };

  // ---------- voiceover (Russian, piper ru_RU-dmitri via bin/piper: livelier, +1 st, warm EQ) ----------
  const vo = [
    { at: 0.6, text: 'Как завязать галстук? Легко — повторяй за мной!', who: 'claude' },
    { at: T(2) + 0.12, text: 'Широкий конец — справа, на тридцать сантиметров ниже.', who: 'claude' },
    { at: T(4) + 0.15, text: 'Широкий конец кладём поверх узкого и оборачиваем сзади.', who: 'claude' },
    { at: T(6) + 0.15, text: 'Ещё раз поверх — и вверх, в петлю у шеи.', who: 'claude' },
    { at: T(8) + 0.15, text: 'Теперь опускаем его вниз, сквозь узелок спереди.', who: 'claude' },
    { at: T(10) + 0.15, text: 'Держи узкий конец и подтяни узел к воротнику.', who: 'claude' },
    { at: T(12) + 0.15, text: 'Готово! Кончик — ровно до ремня.', who: 'claude' },
    { at: T(13, 2) + 0.3, text: 'Дальше — рубашка. Подписывайся!', who: 'claude' },
  ];

  const markers = {
    title: { t: ev.titleWords[0], sync: 'av' },
    step1: { t: steps[0].t, sync: 'av' },
    step2: { t: steps[1].t, sync: 'av' },
    step3: { t: steps[2].t, sync: 'av' },
    step4: { t: steps[3].t, sync: 'av' },
    step5: { t: steps[4].t, sync: 'av' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
