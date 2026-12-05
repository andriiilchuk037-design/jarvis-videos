// THE SCORE — single source of truth for music AND picture.
// "Why Do We Need Sleep?" (Why It Works #2) — 9:16 explainer, v3: 6 steps, one step = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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
  const STAGES = ['Start', 'Myth', 'Cycles', 'Clean', 'Repair'];
  const steps = [
    { n: '01', title: 'Not switched off', stage: 1, accent: '#FF7A59', cap: ['"Brain off"?', ['Myth.', '#13233F', '#FF7A59'], '\nIt works', ['all night', '#FFD24A']] },
    { n: '02', title: 'Sleep cycles', stage: 2, accent: '#7FB8FF', cap: [['~90 min', '#13233F', '#7FB8FF'], 'waves:\nlight → deep →', ['dream', '#C9A6FF']] },
    { n: '03', title: 'Brain wash', stage: 3, accent: '#5EE6D0', cap: ['Fluid', ['flushes', '#13233F', '#5EE6D0'], '\nwaste', ['out', '#5EE6D0']] },
    { n: '04', title: 'Save memories', stage: 3, accent: '#FFD24A', cap: ['The day is', ['replayed', '#FFD24A'], '\nand', ['saved', '#13233F', '#FFD24A']] },
    { n: '05', title: 'Dream lock', stage: 4, accent: '#C9A6FF', cap: ['Dreaming =', ['muscles', '#C9A6FF'], '\non', ['pause', '#13233F', '#C9A6FF']] },
    { n: '06', title: 'Body repair', stage: 4, accent: '#5EE6D0', cap: [['Growth hormone', '#5EE6D0'], '\npeaks in', ['deep sleep', '#13233F', '#5EE6D0']] },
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
    shake: [T(1, 0), T(1, 2)], // Zzz pops
    done: steps[5].m2, // repair
    land: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs Charlie) ----------
  const st = steps;
  const vo = [
    { at: 0.6, text: "You spend a third of your life asleep. Why?" },
    { at: st[0].m1 - 2.01, text: "Myth: your brain switches off at night." },
    { at: st[0].m2 - 1.74, text: "In fact, it stays busy all night." },
    { at: st[0].m2 + 0.2, text: "Sometimes almost like awake." },
    { at: st[1].m1 - 2.12, text: "Sleep comes in waves, about ninety minutes." },
    { at: st[1].m2 - 1.90, text: "Light, then deep, then dreaming." },
    { at: st[1].m2 + 0.2, text: "Four to six rounds a night." },
    { at: st[2].m1 - 1.84, text: "Deep sleep starts a cleaning crew." },
    { at: st[2].m2 - 2.03, text: "Fluid flushes waste out of the brain." },
    { at: st[2].m2 + 0.2, text: "First seen in mice." },
    { at: st[3].m1 - 2.16, text: "Meanwhile, your brain replays the day." },
    { at: st[3].m2 - 1.59, text: "The important stuff gets saved." },
    { at: st[3].m2 + 0.2, text: "That's why sleep helps learning." },
    { at: st[4].m1 - 1.20, text: "But here's the weird part." },
    { at: st[4].m2 - 1.98, text: "When you dream, your muscles go limp." },
    { at: st[4].m2 + 0.2, text: "So you don't act it out." },
    { at: st[5].m1 - 1.73, text: "Your body repairs itself too." },
    { at: st[5].m2 - 1.94, text: "Growth hormone peaks in deep sleep." },
    { at: st[5].m2 + 0.2, text: "Sleep isn't lazy." },
    { at: T(OUTRO) + 0.45, text: "Sleep is your brain's night shift." },
    { at: ev.subscribe + 0.3, text: 'What should I explain next? Tell me in the comments!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[2], sync: 'v' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    myth: st[0].m1, cycle: st[1].m1, wash: st[2].m2, save: st[3].m2, lock: st[4].m2, done: ev.done,
  };
  steps.forEach((s, i) => { markers['step' + (i + 1)] = { t: s.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
