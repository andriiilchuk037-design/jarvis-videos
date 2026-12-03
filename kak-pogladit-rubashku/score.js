// THE SCORE — single source of truth for music AND picture.
// "Как погладить рубашку" — 9:16 explainer, 5 steps, one step = 3 bars (6 s) at 120 BPM.
// Every step: line A -> stroke 1 lands on the next bar line -> line B -> stroke 2 lands on beat 3 of the 3rd bar.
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
  const clock = makeClock({ bpm: 120, offset: 0.5 });
  const { T, BEAT } = clock;
  const STEP_BARS = 3;
  const B = (i) => 2 + i * STEP_BARS;
  const OUTRO = B(5); // bar 17
  const DURATION = T(OUTRO + 3) + 2.1; // ≈ 42.6 s

  const S = {
    hook: [0, T(2)],
    step1: [T(B(0)), T(B(1))],
    step2: [T(B(1)), T(B(2))],
    step3: [T(B(2)), T(B(3))],
    step4: [T(B(3)), T(B(4))],
    step5: [T(B(4)), T(OUTRO)],
    outro: [T(OUTRO), DURATION],
  };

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

  const PENTA = ['F5', 'G5', 'A5', 'C6', 'D6', 'F6', 'G6'];
  const STAGES = ['Старт', 'Утюг', 'Воротник', 'Рукава', 'Спинка', 'Готово'];
  const steps = [
    {
      n: '01', title: 'Температура', stage: 1, bg: '#F07C4F', bg2: '#F5A06A', ink: '#FFFFFF', accent: '#2B2B33',
      cap: [['Хлопок', '#2B2B33'], 'и лён —', ['максимум', '#FFFFFF', '#2B2B33'], 'и пар.\nСинтетика — едва тёплый.'],
    },
    {
      n: '02', title: 'Воротник', stage: 2, bg: '#B8A6F2', bg2: '#D9CEFA', ink: '#5B45C9', accent: '#7A62E0',
      cap: [['Воротник', '#5B45C9'], 'с изнанки:\nот кончиков', ['к центру', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '03', title: 'Манжеты и рукава', stage: 3, bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B',
      cap: ['Сначала', ['манжета', '#2F8C5A'], ', потом\nрукав —', ['по шву', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '04', title: 'Спинка и полочки', stage: 4, bg: '#F1D19A', bg2: '#F7E3BE', ink: '#B9802C', accent: '#D4963A',
      cap: [['Плечи', '#B9802C'], 'на край доски,\nпотом', ['спинка', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '05', title: 'Сразу на плечики', stage: 5, bg: '#F7D64A', bg2: '#FBE78E', ink: '#2B2B33', accent: '#2B2B33',
      cap: ['Застегни', ['верхнюю пуговицу', '#FFFFFF', '#E86A43'], '\nи дай остыть'],
    },
  ];
  steps.forEach((st, i) => {
    st.bar = B(i);
    st.t = T(st.bar);
    st.m1 = T(st.bar + 1, 0); // stroke 1 lands
    st.m2 = T(st.bar + 2, 2); // stroke 2 lands
  });

  // a stroke of the iron smooths n wrinkles, one per beat, the last one exactly on its landing
  const stroke = (t1, n, i0) => ({ t1, n, travel: 0.5 * (n - 1) + 0.45, clears: Array.from({ length: n }, (_, k) => ({ t: t1 - 0.5 * (n - 1 - k), midi: m(PENTA[(i0 + k) % PENTA.length]) })) });
  const strokes = {
    s2: [stroke(steps[1].m1, 3, 0), stroke(steps[1].m2, 3, 1)],
    s3: [stroke(steps[2].m1, 2, 1), stroke(steps[2].m2, 4, 2)],
    s4: [stroke(steps[3].m1, 3, 2), stroke(steps[3].m2, 3, 3)],
  };
  const st1 = steps[0], st5 = steps[4];
  const ev = {
    titleWords: [T(0, 0), T(0, 1), T(0, 2)],
    pill: T(0, 3),
    shake: [T(1, 0), T(1, 2)],
    dialClicks: [T(st1.bar + 1, 0), T(st1.bar + 1, 1), T(st1.bar + 1, 2)], // • •• ••• (••• on "максимум")
    steam: [T(st1.bar + 2, 0), T(st1.bar + 2, 1), T(st1.bar + 2, 2), T(st1.bar + 2, 3)],
    hangerLand: st5.m1,
    button: st5.m2,
    tieLand: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 3),
  };
  // every smoothed wrinkle + the hanger + the button = a marimba note
  const notes = [...Object.values(strokes).flat().flatMap((s) => s.clears)];

  const st = steps;
  const vo = [
    { at: 0.6, text: 'Как погладить рубашку без заломов? Смотри!' },
    { at: st[0].t + 0.15, text: 'Сначала — проверь ярлык.' },
    { at: st[0].m1 + 0.15, text: 'Хлопок и лён — максимум и пар. Синтетика — едва тёплый.' },
    { at: st[1].t + 0.25, text: 'Воротник — с изнанки, от кончика к центру.' },
    { at: st[1].m1 + 0.6, text: 'Теперь второй кончик — тоже к центру.' },
    { at: st[2].t + 0.25, text: 'Сначала манжета — изнутри.' },
    { at: st[2].m1 + 1.6, text: 'Потом рукав — по шву.' },
    { at: st[3].t + 0.25, text: 'Плечи — на узкий край доски.' },
    { at: st[3].m1 + 1.0, text: 'Дальше спинка и полочки.' },
    { at: st[4].t + 0.25, text: 'Сразу вешай на плечики.' },
    { at: st[4].m1 + 0.4, text: 'Застегни верхнюю пуговицу.' },
    { at: T(OUTRO) + 0.15, text: 'Готово! Рубашка — как новая.' },
    { at: ev.subscribe + 0.3, text: 'Галстук — в прошлом видео. Подписывайся!' },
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
    collar: st[1].m1, sleeve: st[2].m2, back: st[3].m2, hanger: ev.hangerLand, button: ev.button,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, OUTRO, strokes, notes, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
