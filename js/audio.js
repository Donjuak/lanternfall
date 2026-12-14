// Lanternfall sound: ambience made live with Web Audio, so no sound files are needed.
// Each place has a sound profile (sea, gulls, wind, murmur, fire, clinks, creak).
// Weather, night and fires change the mix. Log entries can carry a cue for a one-shot sound.
(function () {
  const LF = window.LF;
  const A = (LF.Audio = {});
  const KEY = 'lanternfall-sound';
  let ctx = null, master = null, meter = null, bufs = {}, beds = {}, lastN = 0, music = null, musicSrc = '';
  let on = localStorage.getItem(KEY) !== 'off';
  const mix = { sea: 0, gulls: 0, wind: 0, murmur: 0, fire: 0, clinks: 0, creak: 0, rain: 0, rainIn: 0 };

  A.enabled = () => on;
  // Loudness right now (RMS, 0..1), for checking that sound is playing.
  A.level = function () {
    if (!meter) return 0;
    const d = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(d);
    let sum = 0; for (let i = 0; i < d.length; i++) sum += d[i] * d[i];
    return Math.sqrt(sum / d.length);
  };
  A.state = () => (ctx ? ctx.state : 'not started');
  A.toggle = function () {
    on = !on;
    localStorage.setItem(KEY, on ? 'on' : 'off');
    if (on) A.start();
    if (master) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.3);
    if (music) music.volume = on ? 0.5 : 0;
  };

  // ---------- noise ----------
  function noise(kind) {
    if (bufs[kind]) return bufs[kind];
    const len = ctx.sampleRate * 4, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    let last = 0, b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else if (kind === 'pink') { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.02) * 2.2; }
      else d[i] = w;
    }
    return (bufs[kind] = b);
  }
  function bed(kind, type, freq, q) {
    const src = ctx.createBufferSource();
    src.buffer = noise(kind); src.loop = true;
    src.playbackRate.value = 0.97 + Math.random() * 0.06;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(0, Math.random() * 3);
    return { g: g, f: f };
  }

  A.start = function () {
    if (!on) return;
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    meter = ctx.createAnalyser(); meter.fftSize = 2048; master.connect(meter);
    beds.rain = bed('white', 'bandpass', 3800, 0.5);
    beds.rainIn = bed('pink', 'lowpass', 700);
    beds.sea = bed('brown', 'lowpass', 520);
    beds.wind = bed('pink', 'bandpass', 420, 0.9);
    beds.murmurA = bed('brown', 'bandpass', 380, 1.4);
    beds.murmurB = bed('pink', 'bandpass', 820, 2.2);
    beds.fire = bed('brown', 'lowpass', 180);
    setInterval(tick, 120);
    A.sync();
  };

  // ---------- the mix for where you are ----------
  A.sync = function () {
    const E = LF.Engine;
    if (!E || !E.state()) return;
    const p = E.place(), S = E.state(), sp = p.sound || {};
    const night = E.isNight(), raining = S.weather === 'rain';
    const burning = E.here().some((e) => e.states.burning != null);
    mix.sea = sp.sea || 0;
    mix.gulls = night ? 0 : (sp.gulls || 0) * (raining ? 0.5 : 1);
    mix.wind = (sp.wind || 0) * (raining ? 1.2 : 1);
    mix.murmur = (sp.murmur || 0) * (night ? 1 : 0.8);
    mix.fire = Math.min(1, (sp.fire || 0) + (burning ? 0.7 : 0));
    mix.clinks = sp.clinks || 0;
    mix.creak = sp.creak || 0;
    mix.rain = raining && p.outdoor ? 0.32 : 0;
    mix.rainIn = raining && !p.outdoor ? 0.22 : 0;
    syncMusic(p.music);
    if (!ctx) return;
    const t = ctx.currentTime, k = 1.2;
    beds.rain.g.gain.setTargetAtTime(mix.rain * 0.5, t, k);
    beds.rainIn.g.gain.setTargetAtTime(mix.rainIn * 0.6, t, k);
    beds.sea.g.gain.setTargetAtTime(mix.sea * 0.55, t, k);
    beds.wind.g.gain.setTargetAtTime(mix.wind * 0.22, t, k);
    beds.fire.g.gain.setTargetAtTime(mix.fire * 0.35, t, k);
    if (!mix.murmur) { beds.murmurA.g.gain.setTargetAtTime(0, t, k); beds.murmurB.g.gain.setTargetAtTime(0, t, k); }
  };

  // Music slot: a place may name a track in assets/music/. None are shipped yet.
  function syncMusic(file) {
    const src = file ? 'assets/music/' + file : '';
    if (src === musicSrc) return;
    musicSrc = src;
    if (music) { music.pause(); music = null; }
    if (!src) return;
    music = new Audio(src); music.loop = true; music.volume = on ? 0.5 : 0;
    music.play().catch(() => {});
  }

  // ---------- things that move: waves, gusts, voices, pops ----------
  let wavePhase = 0;
  function tick() {
    if (!ctx || !on) return;
    const t = ctx.currentTime;
    wavePhase += 0.12;
    if (mix.sea) {
      const swell = 0.55 + 0.45 * Math.sin(wavePhase / 1.3) * Math.sin(wavePhase / 3.1 + 1);
      beds.sea.g.gain.setTargetAtTime(mix.sea * 0.55 * (0.35 + swell), t, 0.6);
      beds.sea.f.frequency.setTargetAtTime(380 + 320 * swell, t, 0.6);
    }
    if (mix.wind && Math.random() < 0.08) beds.wind.f.frequency.setTargetAtTime(260 + Math.random() * 520, t, 1.5);
    if (mix.murmur) {
      beds.murmurA.g.gain.setTargetAtTime(mix.murmur * (0.05 + Math.random() * 0.12), t, 0.08);
      beds.murmurB.g.gain.setTargetAtTime(mix.murmur * (Math.random() < 0.5 ? 0.01 : 0.06 * Math.random()), t, 0.06);
    }
    if (mix.fire && Math.random() < mix.fire * 0.9) pop(mix.fire);
    if (mix.gulls && Math.random() < mix.gulls * 0.008) gull();
    if (mix.clinks && Math.random() < mix.clinks * 0.012) clink();
    if (mix.creak && Math.random() < mix.creak * 0.01) creak();
  }

  // ---------- one-shot voices ----------
  function env(g, t, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }
  function panned(node, pan) {
    if (!ctx.createStereoPanner) { node.connect(master); return; }
    const p = ctx.createStereoPanner(); p.pan.value = pan; node.connect(p); p.connect(master);
  }
  function burst(t, dur, type, freq, peak, pan, q) {
    const src = ctx.createBufferSource(); src.buffer = noise('white');
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.8;
    const g = ctx.createGain();
    src.connect(f); f.connect(g); panned(g, pan || 0);
    env(g, t, peak, 0.004, dur);
    src.start(t, Math.random() * 3); src.stop(t + dur + 0.05);
    return f;
  }
  function tone(t, type, f0, f1, dur, peak, pan) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); o.connect(g); panned(g, pan || 0);
    env(g, t, peak, 0.01, dur);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function pop(level) {
    const t = ctx.currentTime + Math.random() * 0.1;
    burst(t, 0.01 + Math.random() * 0.03, 'highpass', 1200 + Math.random() * 2500, 0.05 + level * 0.12 * Math.random(), Math.random() - 0.5);
  }
  function gull() {
    const t = ctx.currentTime, pan = Math.random() * 1.6 - 0.8, calls = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < calls; i++) {
      const s = t + i * 0.32;
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(1250, s); o.frequency.linearRampToValueAtTime(1750, s + 0.05); o.frequency.exponentialRampToValueAtTime(900, s + 0.28);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 3;
      const g = ctx.createGain(); o.connect(f); f.connect(g); panned(g, pan);
      env(g, s, 0.035, 0.03, 0.26);
      o.start(s); o.stop(s + 0.35);
    }
  }
  function clink() {
    const t = ctx.currentTime, pan = Math.random() - 0.5, f = 2400 + Math.random() * 1600;
    tone(t, 'sine', f, f * 0.99, 0.35, 0.025, pan);
    tone(t, 'sine', f * 1.5, f * 1.49, 0.25, 0.012, pan);
  }
  function creak() {
    const t = ctx.currentTime, f = 110 + Math.random() * 60;
    const o = tone(t, 'sawtooth', f, f * 1.35, 0.7, 0.012, Math.random() - 0.5);
    o.detune.value = Math.random() * 50;
  }

  const SFX = {
    click() { tone(ctx.currentTime, 'square', 880, 660, 0.04, 0.015); },
    dice() {
      const t = ctx.currentTime;
      [0, 0.07, 0.15, 0.22, 0.3, 0.36, 0.41].forEach((d, i) => burst(t + d, 0.02, 'bandpass', 2600 + Math.random() * 1500, 0.18 / (1 + i * 0.25), Math.random() - 0.5, 4));
    },
    fire() { const f = burst(ctx.currentTime, 0.9, 'lowpass', 300, 0.3); f.frequency.exponentialRampToValueAtTime(3200, ctx.currentTime + 0.5); },
    glass() {
      const t = ctx.currentTime;
      burst(t, 0.15, 'highpass', 4000, 0.25);
      for (let i = 0; i < 6; i++) tone(t + Math.random() * 0.2, 'sine', 3000 + Math.random() * 3500, 2800, 0.25, 0.03, Math.random() - 0.5);
    },
    splash() { const f = burst(ctx.currentTime, 0.7, 'lowpass', 1800, 0.3); f.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.6); },
    hiss() { burst(ctx.currentTime, 1.2, 'highpass', 3500, 0.12); },
    step() { const t = ctx.currentTime; burst(t, 0.08, 'lowpass', 260, 0.35); burst(t + 0.28, 0.08, 'lowpass', 240, 0.3); },
    pick() { tone(ctx.currentTime, 'triangle', 520, 880, 0.09, 0.05); },
  };
  A.sfx = function (name) { if (ctx && on && SFX[name]) SFX[name](); };

  // Play the cues of log entries added since the last call.
  A.cues = function (log) {
    const fresh = log.filter((l) => l.n > lastN);
    if (log.length) lastN = log[log.length - 1].n;
    if (!ctx || !on) return;
    const seen = {};
    fresh.forEach((l) => {
      const c = l.k === 'roll' ? 'dice' : l.cue;
      if (c && !seen[c]) { seen[c] = 1; SFX[c] && SFX[c](); }
    });
  };
  A.skipCues = function (log) { if (log.length) lastN = log[log.length - 1].n; };

  // Browsers only allow sound after the first tap or click.
  ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, function first() { A.start(); }, { once: true, capture: true }));
})();
