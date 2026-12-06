// STARFALL SALVAGE — sounds. One clear job: tiny WebAudio beeps, no audio files.
// The audio context is created lazily on the first user gesture, so browsers
// never block it, and every call is a no-op while muted.

let ctx = null;

function audio(game) {
  if (game.muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function beep(game, freq, seconds, type = 'sine', when = 0) {
  const ac = audio(game);
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.12, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + seconds);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + seconds + 0.02);
}

export function collectSound(game) {
  beep(game, 523, 0.1, 'sine');
  beep(game, 784, 0.14, 'sine', 0.09);
}

export function hazardSound(game) {
  beep(game, 180, 0.25, 'sawtooth');
}

export function endSound(game, won) {
  if (won) {
    beep(game, 523, 0.15, 'sine');
    beep(game, 659, 0.15, 'sine', 0.12);
    beep(game, 784, 0.25, 'sine', 0.24);
  } else {
    beep(game, 330, 0.2, 'sine');
    beep(game, 220, 0.35, 'sine', 0.18);
  }
}
