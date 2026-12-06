// "$100 a Month" — Money, Simply (Short, 1080×1920) — the single source of timing: beats, builds, voice-over, subtitles, labels
// 96 BPM, 4/4: one beat 0.625 s, one bar 2.5 s.
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const q = (bar, beat = 0) => +(bar * BAR + beat * BEAT).toFixed(4);
export const DUR = 43.4;

// the data: $100 deposited at the end of every month, 7 %/yr compounded monthly (see FACTS.md)
export const DECADES = [
  { yrs: 10, bal: 17308, put: 12000 },
  { yrs: 20, bal: 52093, put: 24000 },
  { yrs: 30, bal: 121997, put: 36000 },
  { yrs: 40, bal: 262481, put: 48000 },
];
export const PER_COIN = 1000;                 // 1 coin = $1,000
export const RULER_EVERY = 10;                // every 10th coin of a stack has a blackened edge

export const T = {
  coin1: 0.45,                                // the hook: the first copper coin lands
  build: [q(1, 3), q(5, 1), q(8, 0), q(10, 0)],   // when each decade's stack starts assembling
  buildLen: [1.0, 1.5, 2.0, .75],             // stack 4: only its copper part cascades; the gold is fed
  feed: [25.8, 30.625],                       // stack 4: 214 gold coins fed one by one, accelerating; the last one lands on q(12,1)
  unit: [6.0, 9.95],                          // brackets: 1 coin = $1,000; copper vs gold
  read: [[10.0, 13.2], [14.8, 20.0], [22.0, 25.6], [26.0, 32.6]],   // stack readings
  suck1: 17.75, turn: q(7, 1),                // the turn: verdict "year 19"
  verdictOut: 22.0,
  suck2: 30.3, land4: q(12, 1),               // the tower's last coin
  crane: 32.4,                                // pull back to the installation
  suck3: 34.6, puck: q(14, 0),                // the last object
  end: 38.9,                                  // end card
};

// narration (ElevenLabs "Chris"); `t` = start; subtitles show `sub`
export const VO = [
  { id: 'l1', t: 0.6 }, { id: 'l2', t: 4.9 }, { id: 'l3', t: 10.3 }, { id: 'l4', t: 13.4 }, { id: 'l5', t: q(8, 2) },
  { id: 'l6', t: q(10, 0) + .1 }, { id: 'l7', t: 30.8 }, { id: 'l8', t: q(14, 1) }, { id: 'l9', t: 39.5 },
];

export const LABELS = {
  rule: '1 coin = $1,000',
  copper: 'Copper = what you put in',
  gold: 'Gold = what it earned',
  verdict: 'Year 19: it earns more than you add',
  puckTop: '40 YEARS', puckMid: '$262,481',
  puckLine1: 'You put in $48,000', puckLine2: 'Time added $214,481',
  title: 'Start early.', channel: 'Money, Simply',
  disclaimer: 'Education only — not financial advice',
  source: 'Calc: $100/mo · 7%/yr, monthly · not a forecast',
};
export const fmt = v => '$' + Math.round(v).toLocaleString('en-US');
