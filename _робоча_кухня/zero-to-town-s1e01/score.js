// THE SCORE — Season Zero · S1E01 «Zero to Town» (pilot), 9:16 Short, ~80 s.
// VOICE-DRIVEN timing (as in how-much-is-a-billion): each line starts when the previous one ends (+ a gap),
// using real durations from durs.js (written by song.js from the cached voice; syllable estimate until then).
// Each chapter starts on a beat. Costs: КАНАЛ_2_SEASON_ZERO/СЕЗОН_1_ПЛАН.md (sources) — the town is fictional.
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

  // ---------- the episode ----------
  const CHAPTERS = [
    { id: 'hook', lines: [
      'I just bought this entire town... for one dollar.',
      'Fourteen houses. A water tower. And zero people.',
      'Now I have one million dollars and three hundred sixty-five days to bring it back to life.',
      'The goal? One hundred people living here.',
      ["And here's the twist.", 0.15],
      'At the end of every episode, you vote. And I do exactly what you say.',
    ] },
    { id: 'tour', lines: [
      'Welcome to Rustwater, Nevada.',
      'The last family left over twenty years ago.',
      'No water. No power. No internet.',
      ['And the worst part?', 0.15],
      "There's no way in.",
    ] },
    { id: 'road', lines: [
      'Six miles of dirt road connect the town to the highway.',
      'A flash flood ripped three miles of it apart.',
      'No road means no trucks.',
      'No trucks means no pipes, no lumber... and no people.',
    ] },
    { id: 'fix', lines: [
      'So, day one. We fix the road.',
      'Not asphalt. Gravel.',
      'A gravel road costs about forty thousand to a hundred and twenty thousand dollars a mile.',
      'A grader levels the ground.',
      'Trucks dump crushed rock, and a roller packs it hard.',
      'And under the road, steel pipes, so the next flood flows under it, not over it.',
      ['Three miles, at about forty-five thousand a mile.', 0.15],
      "That's one hundred thirty-five thousand dollars.",
    ] },
    { id: 'result', lines: [
      'Day twenty. The first truck rolls into Rustwater.',
      'Eight hundred sixty-five thousand dollars left.',
      ['People? Still zero.', 0.15],
      'Because nobody moves to a town with no water.',
    ] },
    { id: 'vote', lines: [
      "So, what's next?",
      'A. Drill a well deep into the desert, and hope we hit water.',
      'Or B. Truck water in. Every single week.',
      'Comment A or B. The top comment decides episode two.',
    ] },
    { id: 'letter', lines: [
      'Oh, and one more thing.',
      'This morning, a letter came to Rustwater.',
      ['"I lived in house number seven. I\'m coming home."', 0.2],
    ] },
  ];

  // ---------- layout from durations ----------
  const syl = (w) => Math.max(1, (String(w).toLowerCase().match(/[aeiouy]+/g) || []).length);
  const est = (s) => s.split(/\s+/).filter(Boolean).reduce((a, w) => a + syl(w), 0) * 0.16 + 0.16;
  const dur = (s) => DURS[s] ?? est(s);
  const GAP = 0.32, CH_GAP = 0.45;
  let t = 0.15;
  const vo = [];
  CHAPTERS.forEach((ch, ci) => {
    if (ci > 0) t = Math.ceil((t + CH_GAP) / BEAT) * BEAT; // chapter on a beat
    ch.t = ci === 0 ? 0 : t;
    if (ci > 0) t += 0.25;
    ch.L = []; ch.E = [];
    ch.lines.forEach((ln, li) => {
      const [text, pause] = Array.isArray(ln) ? ln : [ln, 0];
      if (li > 0) t += GAP + pause;
      const d = dur(text);
      ch.L.push(t); ch.E.push(t + d);
      vo.push({ at: t, text, who: 'narrator', ch: ch.id, li });
      t += d;
    });
    ch.end = t;
  });
  const last = CHAPTERS[CHAPTERS.length - 1];
  const DURATION = Math.ceil((last.end + 2.2) / BEAT) * BEAT;
  CHAPTERS.forEach((ch, i) => { ch.next = i < CHAPTERS.length - 1 ? CHAPTERS[i + 1].t : DURATION; });
  const byId = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
  const L = (id, i) => byId[id].L[i];

  // ---------- the story numbers (drive the licence plates) ----------
  const BUDGET0 = 1000000, ROAD = 135000;
  const budgetDropT = L('fix', 7) + 0.6;          // "$135,000" lands → the budget drains
  const dayRun = [L('fix', 3), L('result', 0) + 0.2]; // days tick 1 → 20 while the road is built
  const STORY = { BUDGET0, ROAD, budgetDropT, dayRun, DAY_END: 20, GOAL: 100 };

  // ---------- music: a dusty 4-bar loop ----------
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

  // ---------- sound cues (the film pops a visual at the same moments) ----------
  const cues = [
    { t: L('hook', 0) + 0.15, k: 'pop' }, { t: L('hook', 0) + 1.9, k: 'boom' }, { t: L('hook', 1) + 2.1, k: 'thud' }, { t: L('hook', 2) + 0.6, k: 'ding' }, { t: L('hook', 3) + 0.6, k: 'pop' }, { t: L('hook', 4) + 0.3, k: 'boom' }, { t: L('hook', 5) + 2.2, k: 'ding' },
    { t: L('tour', 1), k: 'pop' }, { t: L('tour', 2), k: 'thud' }, { t: L('tour', 2) + 0.7, k: 'thud' }, { t: L('tour', 2) + 1.4, k: 'thud' }, { t: L('tour', 4), k: 'buzz' },
    { t: L('road', 0) + 0.4, k: 'pop' }, { t: L('road', 1) + 0.3, k: 'boom' }, { t: L('road', 2), k: 'buzz' },
    { t: L('fix', 1), k: 'thud' }, { t: L('fix', 1) + 0.6, k: 'ding' }, { t: L('fix', 2) + 1.0, k: 'pop' }, { t: L('fix', 6), k: 'pop' }, { t: L('fix', 7) + 0.6, k: 'boom' },
    { t: L('result', 0) + 0.2, k: 'ding' }, { t: L('result', 2) + 0.5, k: 'buzz' },
    { t: L('vote', 0), k: 'boom' }, { t: L('vote', 1), k: 'pop' }, { t: L('vote', 2), k: 'pop' }, { t: L('vote', 3), k: 'ding' },
    { t: L('letter', 1) + 0.5, k: 'pop' }, { t: L('letter', 2), k: 'ding' }, { t: L('letter', 2) + 2.6, k: 'boom' },
  ];

  const markers = {};
  CHAPTERS.forEach((c, i) => { if (i) markers[c.id] = { t: c.t, sync: 'av' }; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, CHAPTERS, byId, vo, cues, markers, STORY };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
