// THE SCORE — Season Zero · S1E02 «Zero to Town»: water + Mae arrives. 9:16 Short, ~60 s.
// VOICE-DRIVEN timing (as in S1E01): each line starts when the previous one ends (+ a gap), real durations from durs.js.
// Lines marked 'mae' are spoken by Grandma Mae in her own ElevenLabs voice (MAE_VOICE).
// Costs: КАНАЛ_2_SEASON_ZERO/СЕЗОН_1_ПЛАН.md (sources) — the town and Mae are fictional, the prices are real ranges.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  let DURS = {};
  if (node) { try { const p = require.resolve('./durs.js'); delete require.cache[p]; DURS = require('./durs.js'); } catch (e) { DURS = {}; } }
  else DURS = globalThis.DURS || {};

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const STYLE = 'flat';
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT } = clock;
  const BAR = 4 * BEAT;
  const MAE_VOICE = 'elevenlabs:5u41aNhyCU6hXOcjPPv0'; // «Carol — grandma» (ElevenLabs voice library)

  // ---------- the episode ----------
  const CHAPTERS = [
    { id: 'hook', lines: [
      'Day twenty-one. The first truck rolls into Rustwater.',
      ['And somebody climbs out.', 0.1],
      ["Twenty years I've waited for this road.", 0.15, 'mae'],
      'This is Mae. Eighty-one. She grew up in house number seven.',
      ['Population: one!', 0.1],
    ] },
    { id: 'choice', lines: [
      'Last episode, nobody voted.',
      'So Mae decided.',
      ["Drill. Right by my father's old well.", 0.1, 'mae'],
      "Truck water in? She says that's how Rustwater died.",
    ] },
    { id: 'drill', lines: [
      'A well out here costs about thirty to seventy dollars a foot.',
      'One hundred feet. Dry.',
      'Two hundred. Dry.',
      ['Three hundred... still nothing.', 0.1],
      ['Keep going. Daddy hit water at four hundred.', 0.2, 'mae'],
      ['Four hundred ten feet...', 0.2],
      ['Water!', 0.35],
    ] },
    { id: 'bill', lines: [
      'Drilling plus a pump: about twenty-two thousand dollars.',
      'Eight hundred forty-three thousand left.',
      'And for the first time in twenty years, the tower fills up.',
    ] },
    { id: 'vote', lines: [
      "But Mae's house is still dark.",
      'A. Run a power line from the highway.',
      'Or B. Go solar.',
      'Comment A or B. If nobody votes, Mae picks again.',
      ["I don't mind, dear.", 0.15, 'mae'],
    ] },
  ];

  // ---------- layout from durations ----------
  const syl = (w) => Math.max(1, (String(w).toLowerCase().match(/[aeiouy]+/g) || []).length);
  const est = (s) => s.split(/\s+/).filter(Boolean).reduce((a, w) => a + syl(w), 0) * 0.16 + 0.16;
  const dur = (s) => DURS[s] ?? est(s);
  const GAP = 0.3, CH_GAP = 0.4;
  let t = 0.15;
  const vo = [];
  CHAPTERS.forEach((ch, ci) => {
    if (ci > 0) t = Math.ceil((t + CH_GAP) / BEAT) * BEAT; // chapter on a beat
    ch.t = ci === 0 ? 0 : t;
    if (ci > 0) t += 0.25;
    ch.L = []; ch.E = []; ch.who = [];
    ch.lines.forEach((ln, li) => {
      const [text, pause = 0, who = 'narrator'] = Array.isArray(ln) ? ln : [ln];
      if (li > 0) t += GAP + pause;
      const d = dur(text);
      ch.L.push(t); ch.E.push(t + d); ch.who.push(who);
      vo.push({ at: t, text, who, ch: ch.id, li, ...(who === 'mae' ? { voice: MAE_VOICE } : {}) });
      t += d;
    });
    ch.end = t;
  });
  const last = CHAPTERS[CHAPTERS.length - 1];
  const DURATION = Math.max(61.5, Math.ceil((last.end + 2.0) / BEAT) * BEAT);
  CHAPTERS.forEach((ch, i) => { ch.next = i < CHAPTERS.length - 1 ? CHAPTERS[i + 1].t : DURATION; });
  const byId = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
  const L = (id, i) => byId[id].L[i];
  const E = (id, i) => byId[id].E[i];

  // ---------- the story numbers ----------
  const BUDGET0 = 865000, WELL = 22000;
  const budgetDropT = L('bill', 0) + 1.2;
  const dayRun = [L('drill', 1) - 0.4, L('drill', 6)];   // days tick 21 → 34 while drilling
  const popT = L('hook', 4) + 0.35;                       // "Population: one!"
  // drill depth (feet) over time: 100 / 200 / 300 on the lines, a pause for Mae, then 410 → water
  const depthKeys = [[L('drill', 1) - 1.0, 0], [L('drill', 1) + 0.2, 100], [L('drill', 2) + 0.1, 200], [L('drill', 3) + 0.5, 300], [L('drill', 5) - 0.2, 300], [L('drill', 6) - 0.1, 410]];
  const waterT = L('drill', 6);
  const STORY = { BUDGET0, WELL, budgetDropT, dayRun, DAY0: 21, DAY_END: 34, GOAL: 100, popT, depthKeys, waterT, EP: 2 };

  // ---------- music: the same dusty loop as E01 ----------
  const loop = ['Am', 'F', 'C', 'G'];
  const NB = Math.ceil(DURATION / BAR) + 1;
  const prog = [];
  for (let b = 0; b < NB; b++) prog.push([b, 0, 4, loop[b % 4]]);
  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
  }, prog);

  // ---------- sound cues ----------
  const cues = [
    { t: 0.15, k: 'boom' }, { t: L('hook', 1) + 0.3, k: 'pop' }, { t: popT, k: 'boom' }, { t: L('hook', 3) + 1.2, k: 'ding' },
    { t: L('choice', 0) + 0.8, k: 'buzz' }, { t: L('choice', 2) + 0.4, k: 'ding' }, { t: L('choice', 3) + 0.9, k: 'thud' },
    { t: L('drill', 0) + 2.2, k: 'pop' },
    { t: L('drill', 1) + 0.2, k: 'thud' }, { t: L('drill', 2) + 0.1, k: 'thud' }, { t: L('drill', 3) + 0.5, k: 'buzz' },
    { t: L('drill', 4) + 0.2, k: 'pop' }, { t: waterT, k: 'boom' },
    { t: L('bill', 0) + 0.3, k: 'pop' }, { t: budgetDropT, k: 'boom' }, { t: L('bill', 2) + 0.5, k: 'ding' },
    { t: L('vote', 0) + 0.4, k: 'thud' }, { t: L('vote', 1), k: 'pop' }, { t: L('vote', 2), k: 'pop' }, { t: L('vote', 3), k: 'ding' },
  ];

  const markers = {};
  CHAPTERS.forEach((c, i) => { if (i) markers[c.id] = { t: c.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, CHAPTERS, byId, vo, cues, markers, STORY, MAE_VOICE };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
