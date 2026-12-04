"use client";

export type AmbientSoundId = "none" | "rain" | "brown_noise" | "forest_wind";

export const AMBIENT_SOUNDS: Array<{
  id: AmbientSoundId;
  label: string;
  subtitle: string;
}> = [
  { id: "none", label: "Hening", subtitle: "Fokus dalam suasana senyap" },
  { id: "rain", label: "Hujan Lembut", subtitle: "Rintik hujan halus menenangkan" },
  { id: "brown_noise", label: "Derau Hangat", subtitle: "Frekuensi rendah untuk fokus dalam" },
  { id: "forest_wind", label: "Angin Hutan", subtitle: "Semilir dedaunan pelan" },
];

/**
 * Synthesizer suara ambient murni berbasis Web Audio API (SER-6).
 * Menghasilkan lanskap suara organik secara real-time tanpa file audio eksternal.
 */
export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeOscillators: OscillatorNode[] = [];
  private currentSound: AmbientSoundId = "none";
  private volume = 0.35;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(
    ctx: AudioContext,
    kind: "pink" | "brown",
    durationSeconds = 4,
  ): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * durationSeconds;
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let channel = 0; channel < 2; channel += 1) {
      const output = buffer.getChannelData(channel);
      if (kind === "pink") {
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        let b3 = 0;
        let b4 = 0;
        let b5 = 0;
        let b6 = 0;
        for (let i = 0; i < length; i += 1) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          output[i] =
            (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
          b6 = white * 0.115926;
        }
      } else {
        let lastOut = 0;
        for (let i = 0; i < length; i += 1) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 0.85;
        }
      }
    }
    return buffer;
  }

  private clearNodes() {
    for (const osc of this.activeOscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // sudah berhenti
      }
    }
    for (const node of this.activeNodes) {
      try {
        if (
          "stop" in node &&
          typeof (node as AudioBufferSourceNode).stop === "function"
        ) {
          (node as AudioBufferSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // abaikan error pembersihan
      }
    }
    this.activeNodes = [];
    this.activeOscillators = [];
  }

  public setSound(sound: AmbientSoundId, volume = this.volume) {
    this.volume = Math.max(0, Math.min(1, volume));
    this.currentSound = sound;

    if (sound === "none") {
      this.stop();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.clearNodes();

    if (sound === "rain") {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, "pink", 5);
      source.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 1650;

      const highpass = ctx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = 260;

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.12;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 220;
      lfo.connect(lfoGain);
      lfoGain.connect(lowpass.frequency);

      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(this.masterGain);

      source.start();
      lfo.start();
      this.activeNodes.push(source, highpass, lowpass, lfoGain);
      this.activeOscillators.push(lfo);
    } else if (sound === "brown_noise") {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, "brown", 6);
      source.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 420;

      source.connect(lowpass);
      lowpass.connect(this.masterGain);
      source.start();
      this.activeNodes.push(source, lowpass);
    } else if (sound === "forest_wind") {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, "pink", 6);
      source.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.value = 520;
      bandpass.Q.value = 1.4;

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(bandpass.frequency);

      source.connect(bandpass);
      bandpass.connect(this.masterGain);

      source.start();
      lfo.start();
      this.activeNodes.push(source, bandpass, lfoGain);
      this.activeOscillators.push(lfo);
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume * 0.45, now + 0.8);
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.masterGain && this.currentSound !== "none") {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(
        this.volume * 0.45,
        now + 0.15,
      );
    }
  }

  public stop() {
    this.currentSound = "none";
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.35);
      setTimeout(() => {
        if (this.currentSound === "none") {
          this.clearNodes();
        }
      }, 400);
    } else {
      this.clearNodes();
    }
  }

  public dispose() {
    this.clearNodes();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
