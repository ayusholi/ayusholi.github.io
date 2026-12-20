// Camera sounds, synthesised (no audio files): a dial's detent, the advance lever's ratchet,
// the shutter, a flash charging and firing. Browsers only allow sound after a gesture, so the
// context is made on the first click or key; until then, and while muted, every call is silent.
export type Sound = "detent" | "ratchet" | "shutter" | "flash" | "click";

const KEY = "photo-sound";
let ctx: AudioContext | null = null, noise: AudioBuffer | null = null, last = 0, waking = false;
export let soundOn = (() => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } })();

export function setSound(on: boolean) {
  soundOn = on;
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* private mode: this visit only */ }
}

/** Call from a user gesture: makes (or wakes) the audio context. */
export function armSound() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  // sounds queued while it wakes play once it's running, so the gesture's own click isn't lost
  if (ctx.state !== "running") { waking = true; ctx.resume().finally(() => { waking = false; }); }
}

/** A burst of filtered noise: the body of every mechanical click. */
function click(at: number, freq: number, q: number, gain: number, decay: number) {
  const src = ctx!.createBufferSource(), bp = ctx!.createBiquadFilter(), g = ctx!.createGain();
  src.buffer = noise;
  bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = q;
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  src.connect(bp).connect(g).connect(ctx!.destination);
  src.start(at, Math.random() * 0.2, decay + 0.01);
}

export function play(s: Sound) {
  if (!soundOn || !ctx || (ctx.state !== "running" && !waking)) return;
  const t = ctx.currentTime;
  if ((s === "detent" || s === "ratchet") && t - last < 0.035) return; // a fast scroll stays a purr, not a roar
  last = t;
  if (s === "detent") click(t, 3200, 6, 0.18, 0.018);
  else if (s === "click") click(t, 2200, 3, 0.22, 0.03);
  else if (s === "ratchet") { click(t, 1800, 4, 0.16, 0.025); click(t + 0.03, 2600, 5, 0.1, 0.02); }
  else if (s === "shutter") { click(t, 1400, 1.5, 0.45, 0.05); click(t + 0.07, 900, 1.2, 0.35, 0.07); }
  else {
    // the capacitor's rising whine, then the pop
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(7000, t + 0.32);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.04, t + 0.28); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.36);
    click(t + 0.34, 1200, 0.8, 0.5, 0.09);
  }
}
