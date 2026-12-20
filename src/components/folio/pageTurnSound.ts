// Synthesizes realistic, subtle cotton-paper page-turn audio using the Web Audio API.
// Initializes lazily on the first user gesture, prevents overlapping sounds, and supports muting.

let audioCtx: AudioContext | null = null;
let paperNoiseBuffer: AudioBuffer | null = null;
let activeSources: AudioBufferSourceNode[] = [];
let activeGainNodes: GainNode[] = [];
let muted = false;
let lastPlayedAt = 0;

export function isPageTurnMuted(): boolean {
  return muted;
}

export function setPageTurnMuted(next: boolean): void {
  muted = next;
  if (muted) {
    stopActivePageTurnSounds();
  }
}

export function togglePageTurnMute(): boolean {
  setPageTurnMuted(!muted);
  return muted;
}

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

function getPaperNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (paperNoiseBuffer && paperNoiseBuffer.sampleRate === ctx.sampleRate) {
    return paperNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 1.1);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // Pink-tinted noise blended with gentle micro-transients mimics fine cotton-rag fibers
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    const fiberCrackle = Math.random() > 0.992 ? (Math.random() * 2 - 1) * 0.45 : 0;
    data[i] = (b0 + b1 + b2 + b3 + white * 0.16 + fiberCrackle) * 0.28;
  }
  paperNoiseBuffer = buffer;
  return buffer;
}

function stopActivePageTurnSounds(): void {
  const ctx = audioCtx;
  if (ctx) {
    const now = ctx.currentTime;
    for (const g of activeGainNodes) {
      try {
        g.gain.cancelScheduledValues(now);
        g.gain.setTargetAtTime(0.0001, now, 0.018);
      } catch {
        // Ignore already-stopped nodes
      }
    }
  }
  for (const s of activeSources) {
    try {
      s.stop(ctx ? ctx.currentTime + 0.06 : undefined);
    } catch {
      // Ignore already-stopped nodes
    }
  }
  activeSources = [];
  activeGainNodes = [];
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
  if (muted) return;

  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  // Prevent rapid overlapping triggers
  if (nowMs - lastPlayedAt < 140) return;
  lastPlayedAt = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;

  // Gracefully fade out any previous still-ringing paper rustle
  stopActivePageTurnSounds();

  const { isCover = false, direction = 'next', volume = 1 } = options;
  const now = ctx.currentTime;
  const buffer = getPaperNoiseBuffer(ctx);
  const clampedVolume = Math.max(0, Math.min(1, volume));

  try {
    const dur = isCover ? 0.56 : 0.46;
    const peakGain = (isCover ? 0.26 : 0.20) * clampedVolume;

    const track = (src: AudioBufferSourceNode, gain: GainNode) => {
      activeSources.push(src);
      activeGainNodes.push(gain);
      src.onended = () => {
        activeSources = activeSources.filter((item) => item !== src);
        activeGainNodes = activeGainNodes.filter((item) => item !== gain);
      };
    };

    // Layer 1: Subtle thumb lift / crisp leading-edge detach
    const liftSrc = ctx.createBufferSource();
    liftSrc.buffer = buffer;
    const liftFilter = ctx.createBiquadFilter();
    liftFilter.type = 'bandpass';
    liftFilter.Q.setValueAtTime(1.8, now);
    liftFilter.frequency.setValueAtTime(isCover ? 620 : 2100, now);
    const liftGain = ctx.createGain();
    liftGain.gain.setValueAtTime(0.0001, now);
    liftGain.gain.linearRampToValueAtTime(peakGain * 0.48, now + 0.022);
    liftGain.gain.exponentialRampToValueAtTime(0.0001, now + (isCover ? 0.14 : 0.085));
    liftSrc.connect(liftFilter);
    liftFilter.connect(liftGain);
    liftGain.connect(ctx.destination);
    track(liftSrc, liftGain);
    liftSrc.start(now, Math.random() * 0.25, 0.18);

    // Layer 2: Main cotton-rag paper sweep curling across the spine
    const sweepSrc = ctx.createBufferSource();
    sweepSrc.buffer = buffer;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(isCover ? 150 : 380, now);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(isCover ? 0.75 : 0.95, now);

    const startFreq = isCover ? 320 : direction === 'next' ? 840 : 760;
    const midFreq = isCover ? 680 : direction === 'next' ? 1680 : 1540;
    const endFreq = isCover ? 220 : 480;

    bandpass.frequency.setValueAtTime(startFreq, now);
    bandpass.frequency.exponentialRampToValueAtTime(midFreq, now + dur * 0.46);
    bandpass.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

    const sweepGain = ctx.createGain();
    sweepGain.gain.setValueAtTime(0.0001, now);
    sweepGain.gain.linearRampToValueAtTime(peakGain * 0.65, now + dur * 0.16);
    sweepGain.gain.exponentialRampToValueAtTime(peakGain, now + dur * 0.46);
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    sweepSrc.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    track(sweepSrc, sweepGain);
    sweepSrc.start(now, Math.random() * 0.2, dur + 0.05);

    // Layer 3: Soft damped settle as the leaf lands onto the opposing paper stack
    const settleTime = now + dur * (isCover ? 0.72 : 0.76);
    const settleDur = isCover ? 0.18 : 0.12;

    const settleSrc = ctx.createBufferSource();
    settleSrc.buffer = buffer;

    const settleFilter = ctx.createBiquadFilter();
    settleFilter.type = 'lowpass';
    settleFilter.frequency.setValueAtTime(isCover ? 390 : 880, settleTime);

    const settleGain = ctx.createGain();
    settleGain.gain.setValueAtTime(0.0001, settleTime);
    settleGain.gain.linearRampToValueAtTime(peakGain * (isCover ? 0.62 : 0.36), settleTime + 0.018);
    settleGain.gain.exponentialRampToValueAtTime(0.0001, settleTime + settleDur);

    settleSrc.connect(settleFilter);
    settleFilter.connect(settleGain);
    settleGain.connect(ctx.destination);
    track(settleSrc, settleGain);
    settleSrc.start(settleTime, Math.random() * 0.3, settleDur + 0.04);
  } catch {
    // Ignore transient audio graph errors
  }
}
