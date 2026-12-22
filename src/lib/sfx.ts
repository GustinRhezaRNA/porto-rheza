// Tiny synthesized Web Audio micro-SFX engine (zero external audio files).
// Defaults to muted so we never surprise visitors or violate autoplay rules;
// AudioContext is lazily created only after the user enables sound.

type SfxKind = "hover" | "click" | "select" | "whoosh";

const SFX_STORAGE_KEY = "gr-sfx-enabled";

let enabled = false;
let audioCtx: AudioContext | null = null;
const listeners = new Set<(next: boolean) => void>();

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function getSfxEnabled(): boolean {
  return enabled;
}

export function initSfxFromStorage(): boolean {
  if (typeof window === "undefined") return false;
  try {
    enabled = sessionStorage.getItem(SFX_STORAGE_KEY) === "1";
  } catch {
    enabled = false;
  }
  return enabled;
}

export function setSfxEnabled(next: boolean): void {
  enabled = next;
  try {
    sessionStorage.setItem(SFX_STORAGE_KEY, next ? "1" : "0");
  } catch {
    // Ignore locked-down storage contexts.
  }
  if (next) {
    ensureContext();
    playSfx("click");
  }
  listeners.forEach((fn) => fn(enabled));
}

export function subscribeSfx(fn: (next: boolean) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function playSfx(kind: SfxKind): void {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (kind === "hover") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.035);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.start(now);
    osc.stop(now + 0.05);
  } else if (kind === "select") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.055);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.start(now);
    osc.stop(now + 0.09);
  } else if (kind === "whoosh") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.start(now);
    osc.stop(now + 0.15);
  } else {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.05);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}
