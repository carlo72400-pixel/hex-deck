/* HEX DECK: Web Audio PS2 Occult RPG Sound Synthesizer (Sound On by default + 1-tap Mute) */

window.HexSFX = (() => {
  const MUTE_KEY = "hexdeck_muted";
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem(MUTE_KEY) === "1";
  } catch (_) {}

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = "triangle", gainPeak = 0.08, delay = 0, endFreq = null) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      try {
        localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
      } catch (_) {}
      if (!muted) this.click();
      return muted;
    },
    click() {
      // Crisp PS2 RPG menu tick
      tone(880, 0.045, "triangle", 0.055, 0, 1240);
    },
    slot() {
      // Card locking onto Hearthstone Fusion Mat
      tone(320, 0.08, "triangle", 0.09, 0, 520);
      tone(640, 0.09, "sine", 0.06, 0.03, 760);
    },
    remove() {
      tone(420, 0.07, "triangle", 0.06, 0, 210);
    },
    fusionCustom() {
      // Arcane chord for 2-3 card auto-fusion
      tone(293.66, 0.22, "triangle", 0.08, 0);
      tone(440.0, 0.25, "sine", 0.07, 0.05);
      tone(587.33, 0.32, "triangle", 0.08, 0.1);
    },
    fusionMythic() {
      // PS2 RPG "FUSION COMPLETE" mythic arpeggio
      tone(261.63, 0.22, "triangle", 0.09, 0);
      tone(392.0, 0.24, "triangle", 0.08, 0.06);
      tone(523.25, 0.28, "sine", 0.08, 0.12);
      tone(659.25, 0.36, "triangle", 0.09, 0.18);
      tone(783.99, 0.48, "sine", 0.08, 0.24);
    },
    conflict() {
      // Low dissonant buzz on rule conflict
      tone(145, 0.14, "sawtooth", 0.05, 0, 118);
      tone(156, 0.14, "sawtooth", 0.04, 0.05, 112);
    },
    cast() {
      // Confirm cast whoosh + chime
      tone(440, 0.14, "sine", 0.07, 0, 880);
      tone(880, 0.26, "triangle", 0.08, 0.08, 1318.5);
    }
  };
})();
