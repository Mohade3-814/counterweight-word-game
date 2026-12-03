// Small synthesized sounds (Web Audio, no files): a tick per letter, a clunk for a miss and a
// bright two-note chime when the pans level. Starts silent until the first key or click.

let context = null;

function audio() {
  if (context === null) {
    const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Ctx) return null;
    context = new Ctx();
  }
  return context;
}

function tone(frequency, duration, type = 'sine', volume = 0.08, delay = 0) {
  const ctx = audio();
  if (ctx === null) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

/** A letter dropped on the pan: heavier letters sound lower. */
export function playLetter(weight) {
  tone(880 - weight * 18, 0.08, 'triangle', 0.06);
}

export function playMiss() {
  tone(140, 0.22, 'square', 0.05);
}

export function playBalance() {
  tone(660, 0.25, 'sine', 0.1);
  tone(990, 0.4, 'sine', 0.1, 0.12);
}

export function playLose() {
  tone(300, 0.25, 'sawtooth', 0.05);
  tone(200, 0.35, 'sawtooth', 0.05, 0.18);
}
