// Gobble Dash — every sound is synthesised with Web Audio.
//
// No audio files: a gobble is three quick descending square-wave blips,
// a corn pickup is a bright sine ping, a hit is a low buzz, and escaping
// is a little rising arpeggio. The context is created lazily on the
// first user gesture (browsers demand that), and screenshot scenes run
// silent because they never create one. M mutes everything.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
    return context;
  }

  function tone(freq, startAt, dur, type, gain) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + startAt);
    amp.gain.setValueAtTime(gain, ctx.currentTime + startAt);
    amp.gain.exponentialRampToValueAtTime(
      0.001, ctx.currentTime + startAt + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + startAt);
    osc.stop(ctx.currentTime + startAt + dur);
  }

  return {
    // Called from a real gesture so the browser lets sound start.
    unlock() {
      const ctx = ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    gobble() {
      tone(520, 0, 0.09, 'square', 0.05);
      tone(420, 0.09, 0.09, 'square', 0.05);
      tone(330, 0.18, 0.14, 'square', 0.05);
    },
    pickup() {
      tone(880, 0, 0.1, 'sine', 0.08);
      tone(1318, 0.07, 0.14, 'sine', 0.06);
    },
    hit() {
      tone(140, 0, 0.25, 'sawtooth', 0.09);
      tone(90, 0.05, 0.3, 'sawtooth', 0.07);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.18, 'sine', 0.07));
    },
  };
}
