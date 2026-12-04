// THE SCORE — single source of truth for music AND picture.
// "How to Change a Light Bulb Safely" — 9:16 explainer, v3: 6 steps, one step = 4 bars (8 s) at 120 BPM, ≈ 61.8 s.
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
  const STAGES = ['Start', 'Power off', 'Stool', 'Swap', 'Light'];
  const steps = [
    {
      n: '01', title: 'Power off', stage: 1, bg: '#F07C4F', bg2: '#F5A06A', ink: '#FFFFFF', accent: '#2B2B33',
      cap: [['Switch', '#2B2B33'], 'it off —\nor', ['unplug', '#FFFFFF', '#2B2B33'], 'the lamp'],
    },
    {
      n: '02', title: 'Let it cool', stage: 1, bg: '#B8A6F2', bg2: '#D9CEFA', ink: '#5B45C9', accent: '#7A62E0',
      cap: ['Wait', ['5 minutes', '#FFFFFF', '#2B2B33'], '—\nhot bulbs', ['burn', '#5B45C9']],
    },
    {
      n: '03', title: 'Stand steady', stage: 2, bg: '#9ED8B3', bg2: '#C9EBD4', ink: '#2F8C5A', accent: '#3DA36B',
      cap: ['Use a', ['steady stool', '#FFFFFF', '#2B2B33'], ',\nnot a', ['chair', '#2F8C5A']],
    },
    {
      n: '04', title: 'Unscrew', stage: 3, bg: '#F1D19A', bg2: '#F7E3BE', ink: '#B9802C', accent: '#D4963A',
      cap: [['Turn left', '#B9802C'], 'to loosen,\nhold it', ['gently', '#FFFFFF', '#2B2B33']],
    },
    {
      n: '05', title: 'Match it', stage: 3, bg: '#F4A7B9', bg2: '#F9CBD6', ink: '#B23A5B', accent: '#C9506F',
      cap: [['Same base', '#FFFFFF', '#2B2B33'], 'size,\nwatts', ['≤ lamp max', '#B23A5B']],
    },
    {
      n: '06', title: 'Screw in', stage: 4, bg: '#F7D64A', bg2: '#FBE78E', ink: '#2B2B33', accent: '#2B2B33',
      cap: [['Turn right', '#2B2B33'], 'until snug,\nthen', ['switch on', '#FFFFFF', '#E86A43']],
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
    shake: [T(1, 0), T(1, 2)], // the dead bulb flickers
    done: steps[5].m2, // the new bulb lights up
    lampLand: T(OUTRO, 1),
    subscribe: T(OUTRO + 2, 0),
    end: T(OUTRO + 4),
  };

  // ---------- voiceover (English, ElevenLabs Charlie) ----------
  const st = steps;
  const vo = [
    { at: 0.6, text: "Here's how to change a bulb safely — in one minute." },
    { at: st[0].m1 - 1.50, text: 'First, switch the light off.' },
    { at: st[0].m2 - 1.22, text: 'For a lamp, just unplug it.' },
    { at: st[0].m2 + 0.35, text: 'No power, no shock.' },
    { at: st[1].m1 - 1.23, text: 'Now wait about five minutes.' },
    { at: st[1].m2 - 1.05, text: 'Bulbs get really hot.' },
    { at: st[1].m2 + 0.35, text: 'Cool to the touch? Good.' },
    { at: st[2].m1 - 1.26, text: 'Grab a sturdy step stool.' },
    { at: st[2].m2 - 1.17, text: 'Not a wobbly chair!' },
    { at: st[2].m2 + 0.35, text: 'Keep your balance.' },
    { at: st[3].m1 - 1.17, text: 'Turn the bulb to the left.' },
    { at: st[3].m2 - 1.41, text: 'Keep turning until it comes out.' },
    { at: st[3].m2 + 0.35, text: "Gently — don't squeeze the glass." },
    { at: st[4].m1 - 1.39, text: 'Check the base on the old bulb.' },
    { at: st[4].m2 - 1.13, text: 'Get a new one that matches.' },
    { at: st[4].m2 + 0.35, text: "Don't go over the max watts." },
    { at: st[5].m1 - 1.12, text: 'Screw it in to the right.' },
    { at: st[5].m2 - 1.68, text: 'Switch it on, and — light!' },
    { at: st[5].m2 + 0.35, text: 'Snug, not too tight.' },
    { at: T(OUTRO) + 0.15, text: 'Done! You just changed a bulb, safely.' },
    { at: ev.subscribe + 0.3, text: 'What should I teach you next? Comment — and subscribe!' },
  ].map((l) => ({ ...l, who: 'claude' }));

  const markers = {
    title: { t: ev.titleWords[0], sync: 'av' },
    outro: { t: S.outro[0], sync: 'av' },
    subscribe: { t: ev.subscribe, sync: 'av' },
    switchOff: st[0].m1, cool: st[1].m2, stool: st[2].m1, out: st[3].m2, match: st[4].m2, done: ev.done,
  };
  steps.forEach((s, i) => { markers['step' + (i + 1)] = { t: s.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, musicbox, steps, STAGES, TRAVEL, OUTRO, moves, ev, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
