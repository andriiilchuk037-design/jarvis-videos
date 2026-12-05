// THE SCORE — "How Much Is a Billion Dollars, Really?" (Money, Simply · long video L2), 16:9, ~9 min.
// Long-form timing is VOICE-DRIVEN: each line starts when the previous one ends (+ a small gap), with real
// durations from durs.js (written by song.js from the cached voice; estimated until then). Every chapter
// starts on a bar downbeat (120 BPM) so its stamp sits on the music grid.
// Facts & sources: see КАНАЛ_3_MONEY_SIMPLY/3_ТЕКСТИ_ДЛЯ_ПУБЛІКАЦІЇ/02_how-much-is-a-billion.md
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  let DURS = {};
  if (node) { try { const p = require.resolve('./durs.js'); delete require.cache[p]; DURS = require('./durs.js'); } catch (e) { DURS = {}; } }
  else DURS = globalThis.DURS || {};

  const FPS = 30;
  const FORMAT = U.pickFormat('16:9');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const STYLE = 'flat';
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT } = clock;
  const BAR = 4 * BEAT;

  // ---------- the script: chapters of lines. [text, pauseBefore?] ----------
  const GREEN = '#19B86A', GOLD = '#FFC23D', RED = '#FF5A4E', SKY = '#5DB8FF', PLUM = '#A77BFF', INK = '#17171C';
  const CHAPTERS = [
    { id: 'hook', title: 'How much is a billion?', accent: GOLD, lines: [
      'Imagine you earned a thousand dollars. Every single day.',
      'Not since you were born. Since the year one A.D.',
      'Over two thousand years of a thousand dollars a day.',
      'So, do you have a billion dollars yet?',
      ['No. Not even close.', 0.3],
      "You'd have about seven hundred and forty million.",
      ["A billion is so big, our brains just can't picture it.", 0.4],
      "So today, we're not going to imagine it.",
      "We're going to see it.",
      "And by the end, you'll see a stack of cash taller than the tallest building on Earth.",
      ["Let's go.", 0.2],
    ] },
    { id: 'time', title: 'A million seconds vs a billion', short: 'Time', accent: SKY, lines: [
      "Let's start with something we all understand. Time.",
      'A million seconds. How long is that?',
      "Start a timer right now, and don't stop it.",
      ["A million seconds later, it's been eleven and a half days.", 0.3],
      'About a week and a half. Not bad.',
      ['Now, a billion seconds.', 0.4],
      'Your guess? A few months? A year?',
      ['A billion seconds is...', 0.3],
      ['thirty-one years.', 0.25],
      ['Eleven days, versus thirty-one years.', 0.4],
      "That's the real gap between a million and a billion.",
      'A billion is a thousand millions.',
      ["It sounds like just a bit more. It's not. It's a thousand times more.", 0.2],
      ['Here is another one. Your heart beats about seventy times a minute.', 0.5],
      'At that pace, it takes your heart about twenty-seven years to beat one billion times.',
      'To beat a million times? Less than ten days.',
    ] },
    { id: 'spend', title: 'Spend it: $1,000 a day', short: 'Spend', accent: RED, lines: [
      "Okay, let's play a game.",
      'I give you a million dollars, and one rule.',
      'You have to spend a thousand dollars, every single day.',
      'A new phone. Fancy dinners. A trip. Every day.',
      ['How long does the million last?', 0.3],
      ['One thousand days. Less than three years.', 0.3],
      ['Now, same rule. But I give you a billion.', 0.5],
      'You spend a thousand dollars a day...',
      'and you would need about two thousand seven hundred years to spend it all.',
      ['If you had started back when ancient Rome was still a small town...', 0.4],
      "you'd still be spending today.",
      ['Now flip it. Say a billionaire gives away a million dollars. Every single day.', 0.5],
      'That sounds like a crazy amount to give away.',
      'It would still take almost three years to give away just one billion.',
      ['Spending a thousand a day, a million lasts three years. Giving away a million a day, a billion lasts three years.', 0.3],
      'Same pattern. A thousand times bigger.',
      ['Quick question for the comments. If you had a billion dollars, would you still go to work? Tell me below.', 0.5],
      ['Okay. Back to it.', 0.3],
    ] },
    { id: 'see', title: 'What a billion looks like', short: 'See it', accent: GREEN, lines: [
      'Time to actually see it.',
      "Here's a single hundred-dollar bill.",
      "It's really thin. About a tenth of a millimeter.",
      ['Stack one hundred of them, and you have ten thousand dollars.', 0.3],
      'About one centimeter tall. It fits in your pocket.',
      ["Now let's stack a million dollars.", 0.4],
      "That's a stack about one meter tall.",
      'About as tall as a five-year-old kid.',
      'It weighs around ten kilograms. You could carry it in a big backpack.',
      ['Now, a billion.', 0.5],
      'We keep stacking... and stacking... and stacking.',
      ['A billion dollars in hundred-dollar bills is a stack more than one kilometer tall.', 0.3],
      "That's taller than the Burj Khalifa, the tallest building in the world.",
      ['And it would weigh about ten tonnes. About as much as two elephants.', 0.3],
      ["You can carry a million. You can't even lift a billion.", 0.3],
      ['And what if we used one-dollar bills instead?', 0.4],
      'A billion one-dollar bills would make a stack about one hundred and nine kilometers tall.',
      'That goes past the line where space begins, one hundred kilometers up.',
      ['A billion dollars, stacked up, reaches space.', 0.3],
    ] },
    { id: 'earn', title: 'Earn it with a job?', short: 'Earn', accent: PLUM, lines: [
      "So how do you get a billion? Let's try the normal way. A job.",
      'A typical full-time worker in America earns about sixty-five thousand dollars a year.',
      ['Work for forty years, and that adds up to about two and a half million dollars.', 0.3],
      'A whole lifetime of work. Before taxes, and without spending a cent.',
      ["That's a lot of money. Now compare it to a billion.", 0.4],
      ['You would need around fifteen thousand years of work.', 0.3],
      "That's almost four hundred lifetimes. Back to back.",
      ['Fifteen thousand years ago, people were still hunting mammoths.', 0.3],
      ['Okay, what if you had a dream job, and earned one million dollars every year?', 0.4],
      'A million a year. For you, every year.',
      'You would still need one thousand years to make a billion.',
      ['So no. Nobody gets a billion from a paycheck.', 0.4],
    ] },
    { id: 'brain', title: 'Why your brain gets it wrong', short: 'Brain', accent: SKY, lines: [
      "Here's a quick test.",
      'Picture a line. Zero on the left. A billion on the right.',
      'Where would one million go?',
      ['Pause and guess.', 0.2],
      ['Here it is.', 1.2],
      'Right next to zero. Almost touching it.',
      ["Now let's turn the whole billion into a grid of a thousand squares.", 0.4],
      'Each square is one million dollars.',
      ['The million most of us dream about...', 0.3],
      ['is this one tiny square.', 0.2],
      ['So why do we get this wrong?', 0.5],
      "Because million and billion sound almost the same. They're one letter apart.",
      'And we never see numbers this big in real life.',
      'So the brain squashes them together. Big, and really big.',
      ['Here is a better way to feel it.', 0.4],
      'Imagine a million is one kilometer. A ten-minute walk.',
      'Then a billion is one thousand kilometers.',
      'That is walking all day, every day, for more than a month.',
    ] },
    { id: 'how', title: 'So how do billionaires exist?', short: 'Owners', accent: GOLD, lines: [
      'So if it takes fifteen thousand years to earn a billion...',
      'how are there billionaires at all?',
      ['In twenty twenty-six, Forbes counted three thousand four hundred and twenty-eight of them.', 0.3],
      "That's fewer than one person in two million.",
      ['And almost none of them got there with a salary.', 0.3],
      ['Most of them own something.', 0.3],
      'Usually, a big piece of a company.',
      'When the company grows, the piece they own grows too.',
      ['Imagine you own one tenth of a tiny lemonade stand, worth one hundred dollars. Your piece is worth ten dollars.', 0.3],
      'Now the stand grows into a huge drinks company, worth one billion dollars.',
      'You still own one tenth. Your piece is now worth one hundred million dollars.',
      "You didn't work a thousand times harder. The thing you owned grew.",
      ["So most of that billion isn't cash sitting in a vault.", 0.4],
      "It's the value of what they own. And that can go up... or down.",
      ['Here is one more way to see how much that is.', 0.4],
      'There are over eight billion people on Earth.',
      'If you split one billion dollars between all of them, everyone gets about twelve cents.',
      ['But all the billionaires together are worth about twenty trillion dollars.', 0.3],
      'Split that between everyone on Earth, and each person gets around two thousand four hundred dollars.',
      ["That's the big lesson. Owning things that grow can grow money much faster than a paycheck.", 0.4],
    ] },
    { id: 'trillion', title: 'Bonus: a trillion', short: 'Trillion', accent: PLUM, lines: [
      'One more thing. Governments and giant companies talk in trillions.',
      'A trillion is a thousand billions.',
      ['A trillion seconds ago was about thirty-one thousand years ago.', 0.3],
      'Before farming. Before writing. Before cities.',
      ['And a trillion dollars in hundred-dollar bills?', 0.4],
      'A stack more than one thousand kilometers high.',
      'Way past the International Space Station.',
    ] },
    { id: 'trick', title: 'The seconds trick', short: 'Trick', accent: SKY, lines: [
      "Now here's a trick you can use for the rest of your life.",
      'Whenever you hear a big number in the news, swap the dollars for seconds.',
      'A million? Eleven days.',
      'A billion? Thirty-one years.',
      'A trillion? Thirty-one thousand years.',
      ['So when a news story says a project costs fifty million, and another costs fifty billion...', 0.4],
      "they're not kind of similar.",
      'One is like a year and a half. The other is like one and a half thousand years.',
      ['Same word ending. A thousand times different.', 0.3],
      'Try it the next time you hear a big number. It works every time.',
    ] },
    { id: 'outro', title: 'Recap', short: 'Recap', accent: GREEN, lines: [
      "So, let's recap.",
      'A million seconds is eleven days. A billion is thirty-one years.',
      'A million dollars fits in a backpack. A billion is taller than any building.',
      "A billion isn't a bit more than a million. It's a thousand times more.",
      ['In kid words: a billion is a thousand millions. And that is way more than it sounds.', 0.4],
      ['If this blew your mind, subscribe. We make money simple.', 0.5],
      "And tell me in the comments: what would you do with just one million?",
    ] },
  ];

  // ---------- layout from durations ----------
  const syl = (w) => Math.max(1, (String(w).toLowerCase().match(/[aeiouy]+/g) || []).length);
  const est = (s) => s.split(/\s+/).filter(Boolean).reduce((a, w) => a + syl(w), 0) * 0.17 + 0.16; // ≈ ElevenLabs pace (calibrated on the pilot)
  const dur = (s) => DURS[s] ?? est(s);
  const GAP = 0.6, CH_GAP = 2.4;
  let t = 0.25;
  const vo = [];
  CHAPTERS.forEach((ch, ci) => {
    if (ci > 0) t = Math.ceil((t + CH_GAP) / BAR) * BAR; // chapter on a downbeat
    ch.t = ci === 0 ? 0 : t;
    if (ci > 0) t += 0.9; // the stamp lands, then the voice
    ch.L = []; ch.E = [];
    ch.lines.forEach((ln, li) => {
      const [text, pause] = Array.isArray(ln) ? ln : [ln, 0];
      if (li > 0) t += GAP + pause;
      const d = dur(text);
      ch.L.push(t); ch.E.push(t + d);
      vo.push({ at: t, text, who: 'penny', ch: ch.id, li });
      t += d;
    });
    ch.end = t;
  });
  // end screen: 14 s after the last line (YouTube end-screen elements need 5–20 s)
  const outro = CHAPTERS[CHAPTERS.length - 1];
  const ENDSCREEN = Math.ceil((outro.end + 1.0) / BEAT) * BEAT;
  const DURATION = ENDSCREEN + 14;
  CHAPTERS.forEach((ch, i) => { ch.next = i < CHAPTERS.length - 1 ? CHAPTERS[i + 1].t : DURATION; });
  const byId = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));

  // ---------- music harmony: a calm 4-bar loop for the whole film ----------
  const loop = ['C', 'Am', 'F', 'G'];
  const NB = Math.ceil(DURATION / BAR) + 1;
  const prog = [];
  for (let b = 0; b < NB; b++) prog.push([b, 0, 4, loop[b % 4]]);
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' },
    G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
  }, prog);

  // ---------- sound cues (the film pops a visual at the same moments) ----------
  const L = (id, i) => byId[id].L[i];
  const cues = [
    { t: L('hook', 4), k: 'buzz' }, { t: L('hook', 5), k: 'ding' }, { t: L('hook', 8), k: 'boom' },
    { t: L('time', 3), k: 'ding' }, { t: L('time', 8), k: 'boom' }, { t: L('time', 11), k: 'ding' },
    { t: L('spend', 5), k: 'ding' }, { t: L('spend', 8), k: 'boom' },
    { t: L('see', 1), k: 'pop' }, { t: L('see', 3), k: 'ding' }, { t: L('see', 6), k: 'ding' }, { t: L('see', 11), k: 'boom' }, { t: L('see', 13), k: 'thud' },
    { t: L('earn', 2), k: 'ding' }, { t: L('earn', 5), k: 'boom' },
    { t: L('brain', 4), k: 'ding' }, { t: L('brain', 9), k: 'pop' },
    { t: L('how', 2), k: 'ding' }, { t: L('how', 5), k: 'pop' },
    { t: L('trillion', 2), k: 'ding' }, { t: L('trillion', 5), k: 'boom' },
    { t: L('outro', 5), k: 'pop' },
  ];

  const markers = {};
  CHAPTERS.forEach((c, i) => { if (i) markers[c.id] = { t: c.t, sync: 'av' }; });
  markers.endscreen = ENDSCREEN;

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, CHAPTERS, byId, vo, cues, markers, ENDSCREEN, GREEN, GOLD, RED, SKY, PLUM, INK };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
