// THE SCORE — single source of truth for music AND picture.
// "Как погладить рубашку" — 9:16 explainer, 5 steps, one step = 2 bars at 120 BPM.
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
  const DURATION = T(14) + 1.9; // ≈ 30.4 s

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
      n: '01', title: 'Температура', bg: '#F07C4F', bg2: '#F5A06A', ink: '#FFFFFF', accent: '#2B2B33', t: T(2),
      cap: [['Хлопок', '#2B2B33'], 'и лён —', ['максимум', '#FFFFFF', '#2B2B33'], 'и пар.\nСинтетика — едва тёплый.'],
    },
    {
      n: '02', title: 'Воротник', bg: '#B8A6F2', bg2: '#D9CEFA', ink: '#5B45C9', accent: '#7A62E0', t: T(4),
      cap: [['Воротник', '#5B45C9'], 'с изнанки:\nот кончиков', ['к центру', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '03', title: 'Манжеты и рукава', bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B', t: T(6),
      cap: ['Сначала', ['манжеты', '#2F8C5A'], ', потом\nрукав —', ['по шву', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '04', title: 'Спинка и полочки', bg: '#F1D19A', bg2: '#F7E3BE', ink: '#B9802C', accent: '#D4963A', t: T(8),
      cap: [['Плечи', '#B9802C'], 'на край доски,\nпотом спинка и', ['полочки', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '05', title: 'Сразу на плечики', bg: '#F7D64A', bg2: '#FBE78E', ink: '#2B2B33', accent: '#2B2B33', t: T(10),
      cap: ['Застегни', ['верхнюю пуговицу', '#FFFFFF', '#E86A43'], '\nи дай остыть'],
    },
  ];

  // wrinkles that vanish under the iron — each one is a marimba note
  const collarWr = [wr(4, 1, 0), wr(4, 1.5, 1), wr(4, 2, 2), wr(5, 0, 1), wr(5, 0.5, 2), wr(5, 1, 3)];
  const sleeveWr = [wr(6, 1, 0), wr(6, 1.5, 1), wr(7, 0, 2), wr(7, 0.5, 3), wr(7, 1, 4), wr(7, 1.5, 5)];
  const backWr = [wr(8, 1, 0), wr(8, 2, 1), wr(8, 3, 2), wr(9, 0, 3), wr(9, 1, 4), wr(9, 2, 5)];

  const ev = {
    titleWords: [T(0, 0), T(0, 1), T(0, 2)], // "Как" "погладить" "рубашку"
    pill: T(0, 3), // "за 5 шагов"
    shake: [T(1, 0), T(1, 2)], // the crumpled shirt shudders
    dialClicks: [T(2, 2), T(2, 2.5), T(2, 3)], // dial clicks • → •• → •••
    steam: [T(3, 0), T(3, 1), T(3, 2), T(3, 3)],
    hangerLand: T(10, 1),
    button: T(11, 0),
    tieLand: T(12, 1),
    subscribe: T(13, 2),
    end: T(14),
  };

  // ---------- voiceover (Russian, piper ru_RU-dmitri) — each line starts just AFTER its stamp ----------
  const vo = [
    { at: 0.6, text: 'Как погладить рубашку за пять шагов — и без заломов.', who: 'claude' },
    { at: T(2) + 0.12, text: 'Хлопок и лён — максимум и пар. Синтетика — едва тёплый.', who: 'claude' },
    { at: T(4) + 0.15, text: 'Воротник — с изнанки, от кончиков к центру.', who: 'claude' },
    { at: T(6) + 0.15, text: 'Сначала манжеты, потом рукав — по шву.', who: 'claude' },
    { at: T(8) + 0.15, text: 'Плечи на край доски, потом спинка и полочки.', who: 'claude' },
    { at: T(10) + 0.15, text: 'Сразу на плечики и застегни верхнюю пуговицу.', who: 'claude' },
    { at: T(12) + 0.15, text: 'Готово! А галстук — в прошлом видео.', who: 'claude' },
    { at: T(13, 2) + 0.3, text: 'Подписывайся!', who: 'claude' },
  ];

  const markers = {
    title: { t: ev.titleWords[0], sync: 'av' },
    step1: { t: steps[0].t, sync: 'av' },
    step2: { t: steps[1].t, sync: 'av' },
    step3: { t: steps[2].t, sync: 'av' },
    step4: { t: steps[3].t, sync: 'av' },
    step5: { t: steps[4].t, sync: 'av' },
    outro: { t: S.outro[0], sync: 'av' },
    tie: ev.tieLand, // the voice speaks over the landing, so it is a name only
    subscribe: { t: ev.subscribe, sync: 'av' },
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, collarWr, sleeveWr, backWr, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
