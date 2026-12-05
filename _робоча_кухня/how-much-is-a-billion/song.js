// THE SONG — long-form: voice first (its real durations drive the timeline), then a calm music bed under it.
// 1) speak every line (cached in out/.vo-cache) → write durs.js (text → seconds) → re-load score with real times
// 2) render the bed + chapter stamps + cue sounds, duck the music under the voice, master to -14 LUFS.
// Draft without spending credits: ANIM_TTS=none node song.js (silent voice, estimated times, durs.js untouched).
const fs = require('fs');
const path = require('path');
process.env.PIPER_MODEL = process.env.PIPER_MODEL || 'elevenlabs:iP95p4xoKVk53GoZ742B'; // Chris — the voice of 'Money, Simply'
process.env.ELEVEN_SPEED = process.env.ELEVEN_SPEED || '0.94'; // a calmer pace for long-form
process.env.PATH = path.join(__dirname, '..', 'bin') + path.delimiter + process.env.PATH;
const Voice = require('./engine/audio/voice');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const out = path.join(__dirname, 'out');
fs.mkdirSync(out, { recursive: true });
const ENGINE = process.env.ANIM_TTS || 'piper';
const VOICE = ENGINE === 'piper' ? process.env.PIPER_MODEL : undefined;

// ---------- 1) the voice decides the timeline ----------
let sc = require('./score');
if (ENGINE !== 'none') {
  const probe = Voice.speak(sc.vo, { out, engine: ENGINE, voice: VOICE, save: false });
  const durs = {};
  probe.lines.forEach((l, i) => { durs[sc.vo[i].text] = +(l.end - l.t).toFixed(3); });
  const file = path.join(__dirname, 'durs.js');
  const body = `// written by song.js from the real voice — do not edit\n(function(){const D=${JSON.stringify(durs, null, 0)};if(typeof module!=='undefined')module.exports=D;else globalThis.DURS=D;})();\n`;
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== body) fs.writeFileSync(file, body);
  delete require.cache[require.resolve('./score')];
  sc = require('./score');
}
const { BEAT, BAR, DURATION, clock, m } = sc;
const vo = Voice.speak(sc.vo, { out, engine: ENGINE, voice: VOICE, length: DURATION });

// ---------- 2) the bed ----------
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), hits = bus(), verb = bus(), dly = bus();
const END = sc.ENDSCREEN + 12;
const bodyOf = (t) => sc.CHAPTERS.find((c) => t >= c.t && t < c.next);

// pads all the way through
for (const c of sc.chords) {
  if (c.t0 >= END) break;
  for (const n of c.notes) { const { L, R } = I.padNote(n, Math.min(c.t1, END) - c.t0, { cutoff: 1100, attack: 0.6, release: 1.4 }); pad.addStereo(L, R, c.t0, 0.07); }
}
// soft plucked arpeggio (8ths) + bass on 1 and the "and" of 3
const kicks = [];
const K = I.kick({ punch: 0.6 }), HC = [I.hat(false, 11), I.hat(false, 12)], SH = I.shaker(1, 15);
clock.eachStep(0, Math.floor(END / BAR), 8, (t) => {
  if (t >= END) return;
  const c = sc.chordAt(t); if (!c) return;
  const step = Math.round(t / (BEAT / 2)) % 8;
  const ch = bodyOf(t), calm = ch && (ch.id === 'hook' || ch.id === 'outro');
  const ns = [c.notes[0], c.notes[1], c.notes[2], c.notes[1] + 12];
  const g = I.guitar(ns[step % 4], BEAT * 0.9, { bright: 0.4, seed: step + 3 });
  keys.addMono(g, t, 0.075, step % 2 ? 0.35 : -0.35); verb.addMono(g, t, 0.035);
  if (step === 0 || step === 5) bass.addMono(I.bass(c.bass + 12, BEAT * 0.9, { sub: 0.6 }), t, 0.32);
  if (!calm) {
    if (step === 0 || step === 4) { drums.addMono(K, t, 0.4); kicks.push(t); }
    if (step % 2 === 1) drums.addMono(step % 4 === 1 ? SH : HC[0], t, 0.06, 0.3);
  }
});
// a music box motif at the very start and on the end screen
const MOTIF = ['E5', 'G5', 'C6', 'B5', 'G5', 'A5', 'G5', 'E5'];
for (const t0 of [0, sc.ENDSCREEN]) MOTIF.forEach((n, i) => { const mb = I.musicBox(m(n)); keys.addMono(mb, t0 + 0.2 + i * BEAT, 0.16); verb.addMono(mb, t0 + 0.2 + i * BEAT, 0.14); dly.addMono(mb, t0 + 0.2 + i * BEAT, 0.05); });

// chapter stamps: thud + crash + a paper swish into it
const CR = I.crash(18);
sc.CHAPTERS.forEach((c, i) => {
  if (!i) return;
  hits.addMono(I.thud(90, 0.12), c.t, 0.65); hits.addMono(K, c.t, 0.5); hits.addMono(CR, c.t, 0.16, i % 2 ? -0.3 : 0.3);
  fx.addMono(I.noiseSweep(0.7, 500, 3000, { q: 0.8, pink: true, shape: (x) => x * x }), c.t - 0.7, 0.08);
});
// cue sounds
for (const q of sc.cues) {
  if (q.k === 'ding') { const s = I.ting(m('E6')); fx.addMono(s, q.t, 0.26); verb.addMono(s, q.t, 0.12); }
  else if (q.k === 'pop') { fx.addMono(I.pop(1700), q.t, 0.32); }
  else if (q.k === 'thud') { fx.addMono(I.thud(70, 0.2), q.t, 0.55); }
  else if (q.k === 'buzz') { fx.addMono(I.bwomp(), q.t, 0.35); }
  else if (q.k === 'boom') {
    fx.addMono(I.subBoom(1.4, 70, 34), q.t, 0.42); fx.addMono(I.pop(1800), q.t, 0.3);
    const s = I.ting(m('G6')); fx.addMono(s, q.t + 0.02, 0.24); verb.addMono(s, q.t, 0.14);
  }
}
// the subscribe click
const subT = sc.byId.outro.L[5];
fx.addMono(I.pop(1600), subT + 1.2, 0.35);

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks);
MIX.duck([drums, bass, pad, keys, fx, verb, dly], vo.bus, { depth: 0.55 });
const stems = { drums, bass, pad, keys, fx, hits, voice: vo.bus, verb: reverb(verb, { room: 0.8, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3500) };
const GAIN = { hits: 0.5, voice: 1.75, drums: 0.4, bass: 0.6, pad: 2.0, keys: 0.85, fx: 0.8, verb: 1, dly: 1 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 24);
MIX.fadeOut(mix, DURATION - 2.5, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s = ${Math.floor(DURATION / 60)}:${String(Math.round(DURATION % 60)).padStart(2, '0')}${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''}) · voice: ${vo.engine}`);
