// =====================================================================
//  THE ISLAND : 8-bit sound effects, made live with Web Audio (no audio files).
//  SFX.play("tab" | "coin" | "hammer" | "wood" | "close" | "door" | "xp")
//  The sound button in the HUD turns it on or off (saved in this browser).
// =====================================================================
window.SFX = (() => {
  let ctx = null, on = localStorage.getItem("island-sound") !== "off";
  const ac = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === "suspended") ctx.resume(); return ctx; };

  // one square / triangle note
  function tone(f, t0, dur, { type = "square", vol = 0.06, slide = 0 } = {}) {
    const a = ctx, o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  // short noise burst (hammer, wood)
  function noise(t0, dur, { vol = 0.12, freq = 1800, q = 1.2 } = {}) {
    const a = ctx, n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + t0;
    s.buffer = b; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination); s.start(t);
  }

  const SOUNDS = {
    tab:    () => tone(880, 0, 0.05, { vol: 0.04 }),
    close:  () => { tone(660, 0, 0.05, { vol: 0.04 }); tone(440, 0.05, 0.07, { vol: 0.04 }); },
    coin:   () => { tone(988, 0, 0.07); tone(1319, 0.07, 0.28); },                       // live business
    hammer: () => { noise(0, 0.07, { freq: 2600 }); tone(180, 0, 0.06, { type: "triangle", vol: 0.12 });
                    noise(0.16, 0.07, { freq: 2600 }); tone(170, 0.16, 0.06, { type: "triangle", vol: 0.12 }); }, // building
    wood:   () => { tone(220, 0, 0.08, { type: "triangle", vol: 0.14, slide: -80 }); noise(0, 0.05, { freq: 700, vol: 0.08 }); }, // not started
    door:   () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.09, { vol: 0.045 })),             // entering the HQ
    xp:     () => [0, 1, 2, 3, 4, 5].forEach(i => tone(440 * 2 ** (i / 6), 0.12 + i * 0.04, 0.04, { vol: 0.025 })), // XP bar filling
  };

  return {
    get on() { return on; },
    play(name) { if (!on || !SOUNDS[name] || !ac()) return; SOUNDS[name](); },
    toggle() { on = !on; localStorage.setItem("island-sound", on ? "on" : "off"); if (on && ac()) SOUNDS.tab(); return on; },
  };
})();
