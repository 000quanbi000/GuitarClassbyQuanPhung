"use client";

export type GuitarTone = "clean" | "overdrive";

class ElectricGuitarAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private cleanCabFilter: BiquadFilterNode | null = null;
  private overdriveShaper: WaveShaperNode | null = null;
  private overdriveCabFilter: BiquadFilterNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0.65;
      master.connect(ctx.destination);
      this.masterGain = master;

      // Clean electric amp warmth (gentle lowpass cabinet curve)
      const cleanCab = ctx.createBiquadFilter();
      cleanCab.type = "lowpass";
      cleanCab.frequency.value = 4600;
      cleanCab.Q.value = 0.7;
      cleanCab.connect(master);
      this.cleanCabFilter = cleanCab;

      // Overdrive chain: soft-clip tube saturation -> guitar speaker cabinet filter
      const shaper = ctx.createWaveShaper();
      shaper.curve = this.makeSoftClipCurve(28);
      shaper.oversample = "2x";

      const odCab = ctx.createBiquadFilter();
      odCab.type = "lowpass";
      odCab.frequency.value = 3200;
      odCab.Q.value = 1.1;

      const odLevel = ctx.createGain();
      odLevel.gain.value = 0.52;

      shaper.connect(odCab);
      odCab.connect(odLevel);
      odLevel.connect(master);

      this.overdriveShaper = shaper;
      this.overdriveCabFilter = odCab;
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
      // Play a 1-sample silent buffer to reliably unlock iOS Safari Web Audio on first tap
      try {
        const silent = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silent;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch {
        // ignore
      }
    }
    return this.ctx;
  }

  private makeSoftClipCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * (amount / 10));
    }
    return curve;
  }

  /**
   * Karplus-Strong plucked electric guitar string synthesis.
   * Produces a realistic metallic attack and natural harmonic decay.
   */
  private createPluckBuffer(
    ctx: AudioContext,
    frequency: number,
    durationSec: number,
    tone: GuitarTone
  ): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
    const data = buffer.getChannelData(0);

    const period = Math.max(2, Math.round(sampleRate / frequency));
    const ring = new Float32Array(period);

    // Pick-position filtered noise burst for realistic plectrum excitation
    let prevNoise = 0;
    const brightness = tone === "overdrive" ? 0.82 : 0.68;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      prevNoise = brightness * white + (1 - brightness) * prevNoise;
      ring[i] = prevNoise;
    }

    // Damping factor tuned by pitch so low strings ring naturally and high strings don't die too fast
    const baseDecay = tone === "overdrive" ? 0.9978 : 0.9968;
    const pitchComp = Math.min(0.0022, (frequency - 82) / 500000);
    const decay = Math.min(0.9988, baseDecay + pitchComp);

    let ptr = 0;
    for (let i = 0; i < totalSamples; i++) {
      const current = ring[ptr];
      const next = ring[(ptr + 1) % period];
      // Simple two-point averaging filter simulates string stiffness & pickup warmth
      const filtered = 0.5 * (current + next) * decay;
      ring[ptr] = filtered;
      data[i] = current;
      ptr = (ptr + 1) % period;
    }

    // Smooth fade-out at the very end to avoid clicks
    const fadeSamples = Math.min(2000, Math.floor(totalSamples * 0.08));
    for (let i = 0; i < fadeSamples; i++) {
      const idx = totalSamples - 1 - i;
      data[idx] *= i / fadeSamples;
    }

    return buffer;
  }

  public playNote(
    frequency: number,
    tone: GuitarTone = "clean",
    durationSec = 2.4,
    startTimeOffset = 0,
    gainLevel = 0.7
  ): void {
    try {
      if (!Number.isFinite(frequency) || frequency < 20 || frequency > 10000) {
        return;
      }
      const ctx = this.ensureContext();
      if (!ctx || !this.cleanCabFilter || !this.overdriveShaper) return;

      const buffer = this.createPluckBuffer(ctx, frequency, durationSec, tone);
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const noteGain = ctx.createGain();
      const startAt = Math.max(ctx.currentTime, ctx.currentTime + startTimeOffset);
      const safeGain = Math.max(0.01, Math.min(1, gainLevel));

      noteGain.gain.setValueAtTime(0.0001, startAt);
      noteGain.gain.linearRampToValueAtTime(safeGain, startAt + 0.004);
      noteGain.gain.exponentialRampToValueAtTime(0.001, startAt + durationSec);

      source.connect(noteGain);
      if (tone === "overdrive") {
        noteGain.connect(this.overdriveShaper);
      } else {
        noteGain.connect(this.cleanCabFilter);
      }

      source.onended = () => {
        try {
          source.disconnect();
          noteGain.disconnect();
        } catch {
          // ignore cleanup errors
        }
      };

      source.start(startAt);
      source.stop(startAt + durationSec + 0.02);
    } catch {
      // Never crash UI if Web Audio is restricted or busy
    }
  }

  public playChord(
    frequencies: number[],
    tone: GuitarTone = "clean",
    mode: "strum-down" | "strum-up" | "arpeggio" = "strum-down"
  ): void {
    if (frequencies.length === 0) return;

    const ordered =
      mode === "strum-up" ? [...frequencies].reverse() : [...frequencies];

    const stepSec = mode === "arpeggio" ? 0.16 : 0.032;
    const perNoteGain = Math.min(0.55, 1.15 / Math.sqrt(ordered.length));

    ordered.forEach((freq, idx) => {
      this.playNote(freq, tone, 2.7, idx * stepSec, perNoteGain);
    });
  }
}

export const guitarAudio = new ElectricGuitarAudioEngine();
