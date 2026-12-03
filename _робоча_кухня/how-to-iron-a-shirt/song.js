// THE SONG — renders every sound from the score into out/music.wav.
const path = require('path');
process.env.PIPER_MODEL = process.env.PIPER_MODEL || 'elevenlabs:IKne3meq5aSn9XLyUdCD'; // Charlie (ElevenLabs). Piper fallback: ../voices/ru_RU-dmitri-medium.onnx
// the 'better voice' wrapper (livelier, +1 semitone, warm EQ, compression) shadows the real piper
process.env.PATH = path.join(__dirname, '..', 'bin') + path.delimiter + process.env.PATH;
const Voice = require('./engine/audio/voice');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), mar = bus(), fx = bus();
const verb = bus(), dly = bus();

// ---------- drums: bars 2-13, a light bouncy groove ----------
const K = I.kick({ punch: 1 }), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], SH = [I.shaker(1, 15), I.shaker(0, 16)];
const kicks = [];
clock.eachStep(2, sc.OUTRO + 3, 16, (t, b, s) => {
  if (s % 8 === 0 || s === 11) { drums.addMono(K, t, s === 11 ? 0.55 : 0.85); kicks.push(t); }
  if (s % 8 === 4) { drums.addMono(CL, t, 0.5); verb.addMono(CL, t, 0.25); }
  if (s % 4 === 2) drums.addMono(HC[(s / 2) % 2], t, 0.2, -0.3);
  else if (s % 2 === 1) drums.addMono(SH[s % 4 === 1 ? 0 : 1], t, 0.12, 0.35);
});
// hook: just a soft kick on the title words
for (const t of ev.titleWords) drums.addMono(K, t, 0.6);

// ---------- step stamps: crash-lite + thud on every step downbeat ----------
const CR = I.crash(18);
const hits = bus(); // step stamps live on their own bus that the voice never ducks, so every downbeat stays sharp
for (const st of sc.steps) {
  hits.addMono(I.thud(90, 0.12), st.t, 0.7); hits.addMono(K, st.t, 0.5);
  hits.addMono(CR, st.t, 0.18, st.n.endsWith('1') || st.n.endsWith('3') || st.n.endsWith('5') ? -0.3 : 0.3);
}
hits.addMono(I.thud(90, 0.12), sc.S.outro[0], 0.7); hits.addMono(K, sc.S.outro[0], 0.5);
hits.addMono(CR, sc.S.outro[0], 0.22);

// ---------- bass ----------
clock.eachStep(2, sc.OUTRO + 3, 8, (t) => {
  const c = sc.chordAt(t); if (!c) return;
  const R = c.bass + 12;
  const step = Math.round(((t - sc.T(0)) / (BEAT / 2))) % 8;
  if (step === 0 || step === 3 || step === 4 || step === 6) bass.addMono(I.bass(step === 6 ? R + 7 : R, BEAT / 2 * (step % 4 === 0 ? 1.4 : 0.7), { sub: 0.7 }), t, 0.5);
});

// ---------- pads + offbeat e-piano skank ----------
for (const c of sc.chords) {
  for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: 1300, attack: 0.3, release: 1.0 }); pad.addStereo(L, R, c.t0, 0.08); }
}
clock.eachStep(2, sc.OUTRO + 2, 8, (t) => {
  const step = Math.round((t - sc.T(0)) / (BEAT / 2)) % 8;
  if (step % 2 !== 1) return;
  const c = sc.chordAt(t); if (!c) return;
  for (const n of c.notes) keys.addMono(I.epiano(n + 12, BEAT * 0.35, { decay: 0.5 }), t, 0.07, 0.15);
});

// ---------- music box under the title ----------
for (const n of sc.musicbox) { const mb = I.musicBox(n.midi); keys.addMono(mb, n.t, 0.2); verb.addMono(mb, n.t, 0.18); dly.addMono(mb, n.t, 0.07); }
keys.addMono(I.musicBox(m('F6')), ev.end, 0.2); verb.addMono(I.musicBox(m('F6')), ev.end, 0.2);

// ---------- each wrinkle the iron smooths = one marimba note ----------
for (const w of sc.notes) {
  const x = I.marimba(w.midi, { thock: 0.2 });
  mar.addMono(x, w.t, 0.5); verb.addMono(x, w.t, 0.18); dly.addMono(x, w.t, 0.06);
}
// each stroke: a soft soleplate hiss for the whole glide
for (const s of Object.values(sc.strokes).flat()) fx.addMono(I.noiseSweep(s.travel, 5200, 3000, { q: 0.6, pink: true, shape: (x) => Math.sin(Math.PI * x) }), s.t1 - s.travel, 0.09);
// step 1: dial clicks and steam puffs
ev.dialClicks.forEach((t, i) => fx.addMono(I.woodTick(1 + i * 0.25), t, 0.5));
for (const t of ev.steam) fx.addMono(I.noiseSweep(0.35, 7000, 3000, { q: 0.6, pink: true, shape: (x) => 1 - x }), t, 0.22);
// step 5: hanger + button
fx.addMono(I.woodTick(0.7), ev.hangerLand, 0.6); fx.addMono(I.thud(140, 0.06), ev.hangerLand, 0.4);
mar.addMono(I.marimba(m('C6'), { thock: 0.2 }), ev.hangerLand, 0.4);
fx.addMono(I.pop(1.3), ev.button, 0.5);
const tg = I.ting(m('C6')); fx.addMono(tg, ev.button + 0.02, 0.25); verb.addMono(tg, ev.button, 0.12);

// ---------- warm plucked guitar arpeggio through the steps (new: fuller, softer than the e-piano alone) ----------
clock.eachStep(2, sc.OUTRO + 2, 8, (t) => {
  const step = Math.round((t - sc.T(0)) / (BEAT / 2)) % 8;
  const c = sc.chordAt(t); if (!c) return;
  const ns = [c.notes[0], c.notes[1], c.notes[2], c.notes[1]];
  const g = I.guitar(ns[step % 4], BEAT * 0.9, { bright: 0.45, seed: step + 3 });
  keys.addMono(g, t, 0.1, step % 2 ? 0.35 : -0.35); verb.addMono(g, t, 0.04);
});

// ---------- outro: the tie (callback to the previous video) + subscribe ----------
fx.addMono(I.boing(), ev.tieLand - 0.02, 0.35);
fx.addMono(I.thud(110, 0.06), ev.tieLand, 0.5);
fx.addMono(I.pop(1.0), ev.subscribe, 0.65);
const tg2 = I.ting(m('F6')); fx.addMono(tg2, ev.subscribe + 0.03, 0.3); verb.addMono(tg2, ev.subscribe, 0.15);
// paper fwip for the hook pill
fx.addMono(I.paperFwip(1.1, 3), ev.pill - 0.02, 0.3);

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks);
// ---------- the Russian voiceover; the music dips under it ----------
const vo = Voice.speak(sc.vo, { out: path.join(__dirname, 'out'), length: DURATION, engine: 'piper', voice: process.env.PIPER_MODEL });
MIX.duck([drums, bass, pad, keys, mar, fx, verb, dly], vo.bus, { depth: 0.62 });
const stems = {
  drums, bass, pad, keys, mar, fx, hits, voice: vo.bus,
  verb: reverb(verb, { room: 0.8, damp: 0.35 }),
  dly: pingpong(dly, BEAT * 0.75, 0.32, 3500),
};
const GAIN = { hits: 0.6, voice: 1.7, drums: 0.42, bass: 0.65, pad: 2.2, keys: 0.9, mar: 1.0, fx: 0.85, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 24);
MIX.fadeOut(mix, DURATION - 0.7, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
