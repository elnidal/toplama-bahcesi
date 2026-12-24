/* Synthesized kid-friendly Web Audio sound effects (no external files needed) */
window.MathSound = (() => {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.12, type = 'sine', volume = 0.14, delay = 0) {
    if (!enabled) return;
    const c = getCtx();
    if (!c) return;

    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    tap() {
      playTone(520, 0.07, 'triangle', 0.1);
    },
    stepOk() {
      playTone(587.33, 0.12, 'triangle', 0.13, 0);     // D5
      playTone(783.99, 0.16, 'triangle', 0.13, 0.09);  // G5
    },
    carryWhoosh() {
      playTone(440, 0.12, 'sine', 0.12, 0);
      playTone(659.25, 0.14, 'sine', 0.13, 0.08);
      playTone(880, 0.22, 'triangle', 0.14, 0.16);
    },
    success() {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
      notes.forEach((n, i) => playTone(n, 0.22, 'triangle', 0.14, i * 0.09));
    },
    sticker() {
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.25, 'sine', 0.15, i * 0.08));
    },
    gentleTryAgain() {
      playTone(310, 0.14, 'sine', 0.1, 0);
      playTone(260, 0.18, 'sine', 0.09, 0.1);
    }
  };
})();
