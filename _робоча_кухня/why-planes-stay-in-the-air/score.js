// THE SCORE — single source of truth for music AND picture.
// "Why Don't Planes Fall?" (Why It Works #1) — 9:16 explainer, v3: 6 steps, one step = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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
  const STAGES = ['Start', 'Forces', 'Lift', 'Myth', 'Speed'];
  // blueprint palette: every part gets its own accent on navy
  const steps = [
    { n: '01', title: 'Four forces', stage: 1, accent: '#5EE6D0', cap: [['Weight', '#FF7A59'], 'pulls down,', ['lift', '#5EE6D0'], 'pushes up'] },
    { n: '02', title: 'The wing', stage: 2, accent: '#FFD24A', cap: ['The wing is', ['tilted up', '#13233F', '#FFD24A'], '\na few degrees'] },
    { n: '03', title: 'Air goes down', stage: 2, accent: '#7FB8FF', cap: ['Push air', ['down', '#7FB8FF'], '→\nair pushes you', ['up', '#13233F', '#5EE6D0']] },
    { n: '04', title: 'Low pressure', stage: 2, accent: '#C9A6FF', cap: [['Fast', '#C9A6FF'], 'air on top =\n', ['low pressure', '#13233F', '#C9A6FF']] },
    { n: '05', title: 'The myth', stage: 3, accent: '#FF7A59', cap: ['"Equal time"?', ['Myth.', '#13233F', '#FF7A59'], '\nTop air', ['arrives first', '#FFD24A']] },
    { n: '06', title: 'Speed', stage: 4, accent: '#FFD24A', cap: [['2× speed', '#FFD24A'], '=', ['4× lift', '#13233F', '#5EE6D0']] },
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
    shake: [T(1, 0), T(1, 2)], // the jet sags under its weight
    done: steps[5].m2, // lift ×4
    land: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs Charlie) ----------
  const st = steps;
  const vo = [
    { at: 0.6, text: "A jumbo jet weighs four hundred tons. So why doesn't it fall?" },
    { at: st[0].m1 - 1.96, text: 'Four forces act on every plane.' },
    { at: st[0].m2 - 1.92, text: 'Weight pulls down, lift pushes up.' },
    { at: st[0].m2 + 0.35, text: 'Thrust and drag fight, too.' },
    { at: st[1].m1 - 1.42, text: 'Lift comes from the wings.' },
    { at: st[1].m2 - 2.18, text: 'Look closely — the wing is tilted up.' },
    { at: st[1].m2 + 0.35, text: 'Pilots call it the angle of attack.' },
    { at: st[2].m1 - 1.56, text: 'The wing pushes air downward.' },
    { at: st[2].m2 - 1.44, text: 'And when you push air down...' },
    { at: st[2].m2 + 0.35, text: 'the air pushes the plane up.' },
    { at: st[3].m1 - 1.43, text: 'Air over the top speeds up.' },
    { at: st[3].m2 - 1.75, text: 'Faster air means lower pressure.' },
    { at: st[3].m2 + 0.35, text: 'So the wing is pulled upward.' },
    { at: st[4].m1 - 1.69, text: "Ever heard the 'equal time' story?" },
    { at: st[4].m2 - 1.85, text: "Top air doesn't wait for bottom air." },
    { at: st[4].m2 + 0.35, text: 'It actually gets there first!' },
    { at: st[5].m1 - 1.77, text: "That's why speed matters so much." },
    { at: st[5].m2 - 2.25, text: 'Double the speed — four times the lift.' },
    { at: st[5].m2 + 0.35, text: "That's why runways are long." },
    { at: T(OUTRO) + 0.15, text: 'Wings push air down — and the air holds you up.' },
    { at: ev.subscribe + 0.3, text: 'What should I explain next? Tell me in the comments!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[2], sync: 'v' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    forces: st[0].m1, wing: st[1].m2, down: st[2].m2, low: st[3].m2, myth: st[4].m2, done: ev.done,
  };
  steps.forEach((s, i) => { markers['step' + (i + 1)] = { t: s.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
