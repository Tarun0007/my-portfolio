// All sound is generated live with the Web Audio API: no audio files.
// A soft lo-fi loop (chords, kick, snare, hats, vinyl crackle) + keyboard clicks + chair whoosh + a "hi" chime.
let ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null;
let on = false, timer = 0, nextTime = 0, step = 0, crackle = null;
const BPM = 76, STEP = 60 / BPM / 4; // 16th notes

// Fmaj7 – Em7 – Dm7 – Cmaj7 (two bars each)
const CHORDS = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);

function init() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2400; lp.Q.value = 0.4;
  musicBus = ctx.createGain(); musicBus.gain.value = 0.55; musicBus.connect(lp); lp.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

function noise(dur, { type = "bandpass", freq = 2000, q = 1, gain = 0.2, attack = 0.002, at = ctx.currentTime, dest = sfxBus } = {}) {
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(f); f.connect(g); g.connect(dest); src.start(at, Math.random()); src.stop(at + dur + 0.05);
  return { src, f, g };
}

function tone(freq, dur, { type = "sine", gain = 0.1, at = ctx.currentTime, attack = 0.01, dest = musicBus, detune = 0 } = {}) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = detune;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g); g.connect(dest); o.start(at); o.stop(at + dur + 0.05);
  return o;
}

function schedule() {
  while (nextTime < ctx.currentTime + 0.25) {
    const s = step % 128, bar = Math.floor(s / 16), beat = s % 16, at = nextTime;
    const swing = beat % 2 ? STEP * 0.18 : 0;
    if (beat === 0 && bar % 2 === 0) {
      const ch = CHORDS[(bar / 2) % 4];
      ch.forEach((n, i) => { tone(hz(n), STEP * 30, { type: "triangle", gain: 0.035, at: at + i * 0.012, attack: 0.08, detune: (Math.random() - 0.5) * 12 }); tone(hz(n + 12), STEP * 24, { gain: 0.012, at: at + 0.03, attack: 0.2 }); });
      tone(hz(ch[0] - 12), STEP * 28, { gain: 0.07, at, attack: 0.04 });
    }
    // soft melody blips
    if ((beat === 6 || beat === 10 || beat === 14) && Math.random() > 0.45) { const ch = CHORDS[Math.floor(bar / 2) % 4]; tone(hz(ch[Math.floor(Math.random() * 4)] + 12), STEP * 3, { type: "sine", gain: 0.03, at: at + swing, attack: 0.005 }); }
    // drums
    if (beat === 0 || beat === 7 || (beat === 10 && bar % 2)) { const o = tone(110, 0.32, { gain: 0.32, at, attack: 0.002 }); o.frequency.setValueAtTime(120, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.25); }
    if (beat === 4 || beat === 12) noise(0.22, { type: "bandpass", freq: 1800, q: 0.7, gain: 0.08, at: at + 0.01, dest: musicBus });
    if (beat % 2 === 0) noise(0.05, { type: "highpass", freq: 7000, q: 0.5, gain: beat % 4 ? 0.012 : 0.02, at: at + swing, dest: musicBus });
    nextTime += STEP; step++;
  }
}

function startCrackle() {
  if (crackle) return;
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 3000;
  const g = ctx.createGain(); g.gain.value = 0.006;
  src.connect(f); f.connect(g); g.connect(musicBus); src.start();
  const pop = () => { if (!on) return; noise(0.012, { type: "highpass", freq: 2500, gain: 0.02 + Math.random() * 0.03, dest: musicBus }); setTimeout(pop, 80 + Math.random() * 700); };
  pop(); crackle = src;
}

export const sound = {
  get on() { return on; },
  async enable() {
    init(); await ctx.resume(); on = true;
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0.8, ctx.currentTime, 0.6);
    nextTime = ctx.currentTime + 0.1; clearInterval(timer); timer = setInterval(schedule, 80); schedule(); startCrackle();
    try { localStorage.setItem("sound", "on"); } catch (e) {}
  },
  disable() {
    on = false; try { localStorage.setItem("sound", "off"); } catch (e) {}
    if (!ctx) return;
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    setTimeout(() => { if (!on) { clearInterval(timer); if (crackle) { crackle.stop(); crackle = null; } ctx.suspend(); } }, 900);
  },
  toggle() { return on ? (this.disable(), false) : (this.enable(), true); },
  wanted() { try { return localStorage.getItem("sound") === "on"; } catch (e) { return false; } },
  key() { if (!on) return; noise(0.035, { type: "bandpass", freq: 2600 + Math.random() * 1800, q: 2.5, gain: 0.05 + Math.random() * 0.03 }); if (Math.random() < 0.08) noise(0.06, { type: "bandpass", freq: 1200, q: 2, gain: 0.06 }); },
  whoosh() {
    if (!on) return;
    const n = noise(0.9, { type: "bandpass", freq: 500, q: 0.9, gain: 0.12, attack: 0.25 });
    n.f.frequency.setValueAtTime(400, ctx.currentTime); n.f.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.7);
    const sq = tone(900, 0.25, { type: "sine", gain: 0.012, dest: sfxBus, at: ctx.currentTime + 0.05 }); sq.frequency.linearRampToValueAtTime(1300, ctx.currentTime + 0.3);
  },
  hi() { if (!on) return; const t = ctx.currentTime; [76, 81, 88].forEach((n, i) => tone(hz(n), 0.35, { type: "sine", gain: 0.08, at: t + i * 0.09, dest: sfxBus, attack: 0.005 })); },
  tick() { if (!on) return; tone(1400, 0.05, { type: "sine", gain: 0.03, dest: sfxBus, attack: 0.002 }); },
};
