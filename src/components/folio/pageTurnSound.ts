// Synthesizes realistic physical paper-turn audio using the Web Audio API.
// Zero external asset dependencies; gracefully no-ops if audio is unavailable.

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.6);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // Subtle pink-tinted noise gives a warmer, more fibrous cotton-paper texture than pure white noise
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.950 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2 + white * 0.22) * 1.15;
  }
  noiseBuffer = buffer;
  return buffer;
}

export interface PageTurnSoundOptions {
  /** Heavier, deeper leather-board sound when opening or closing the hardcover. */
  isCover?: boolean;
  /** Direction alters slight pitch contour for natural feel. */
  direction?: 'next' | 'prev';
  /** Volume scale (0..1), defaults to 1. */
  volume?: number;
}

export function playPageTurnSound(options: PageTurnSoundOptions = {}): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const { isCover = false, direction = 'next', volume = 1 } = options;
  const now = ctx.currentTime;
  const buffer = getNoiseBuffer(ctx);

  try {
    const dur = isCover ? 0.42 : 0.30;
    const peakGain = (isCover ? 0.24 : 0.16) * volume;

    // Layer 1: Primary paper lift & air sweep
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(isCover ? 160 : 420, now);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(isCover ? 0.8 : 1.15, now);

    const startFreq = isCover ? 340 : direction === 'next' ? 880 : 760;
    const midFreq = isCover ? 780 : direction === 'next' ? 1950 : 1720;
    const endFreq = isCover ? 260 : 540;

    bandpass.frequency.setValueAtTime(startFreq, now);
    bandpass.frequency.exponentialRampToValueAtTime(midFreq, now + dur * 0.42);
    bandpass.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain * 0.72, now + dur * 0.18);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + dur * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);

    src.start(now, Math.random() * 0.12, dur + 0.04);

    // Layer 2: Soft crisp settle/pat as the page meets the opposing stack
    const settleTime = now + dur * (isCover ? 0.68 : 0.72);
    const settleDur = isCover ? 0.14 : 0.09;

    const settleSrc = ctx.createBufferSource();
    settleSrc.buffer = buffer;

    const settleFilter = ctx.createBiquadFilter();
    settleFilter.type = 'lowpass';
    settleFilter.frequency.setValueAtTime(isCover ? 460 : 950, settleTime);

    const settleGain = ctx.createGain();
    settleGain.gain.setValueAtTime(0.0001, settleTime);
    settleGain.gain.linearRampToValueAtTime(peakGain * (isCover ? 0.65 : 0.42), settleTime + 0.015);
    settleGain.gain.exponentialRampToValueAtTime(0.0001, settleTime + settleDur);

    settleSrc.connect(settleFilter);
    settleFilter.connect(settleGain);
    settleGain.connect(ctx.destination);

    settleSrc.start(settleTime, Math.random() * 0.2, settleDur + 0.03);
  } catch {
    // Ignore transient audio graph errors
  }
}
