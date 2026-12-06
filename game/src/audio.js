// Tiny WebAudio synth: no audio files, no network. Created lazily on first user gesture.
let ctx = null;

function ac() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null; // no WebAudio here: stay silent, never break the game
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + when + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + when);
  o.stop(a.currentTime + when + dur + 0.02);
}

export function playSound(name) {
  if (!name || typeof window === 'undefined') return;
  try {
    if (name === 'click') blip(660, 0.07, 'triangle', 0.08);
    else if (name === 'page') { blip(420, 0.08, 'triangle', 0.07); blip(560, 0.08, 'triangle', 0.06, 0.06); }
    else if (name === 'glug') { blip(300, 0.12, 'sine', 0.14); blip(220, 0.14, 'sine', 0.14, 0.12); blip(160, 0.18, 'sine', 0.12, 0.26); }
    else if (name === 'clink') { blip(1180, 0.1, 'square', 0.05); blip(1560, 0.14, 'square', 0.04, 0.07); }
    else if (name === 'flare') { blip(523, 0.5, 'sine', 0.1); blip(659, 0.5, 'sine', 0.1, 0.08); blip(784, 0.7, 'sine', 0.1, 0.16); }
  } catch {
    // Audio is decoration; a blocked context must never break the game.
  }
}
