// Peaceful contemporary Thai pentatonic Web Audio engine
// Inspired by gentle Ranat/Khim plucked wooden harmonics (no chanting, pure instrumental calm)

const THAI_PENTATONIC_HZ = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.00, // G4
  440.00, // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.00, // A5
];

const AMBIENT_MELODY = [
  0, 2, 3, 4, 3, 2,
  5, 4, 3, 2, 0, -1,
  1, 2, 4, 5, 4, 2,
  3, 2, 1, 0, -1, -1,
];

class ThaiAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private melodyIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startAmbientLoop();
    } else {
      this.stopAmbientLoop();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'triangle',
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle soft chime overtone
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 4, 2400), now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const hGain = ctx.createGain();
    hGain.gain.setValueAtTime(0.22, now);

    osc.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.02);
    harmonic.stop(now + duration + 0.02);
  }

  public playSelect() {
    if (!this.sfxEnabled) return;
    this.playTone(392, 0.09, 0.045, 'sine');
  }

  public playSwap() {
    if (!this.sfxEnabled) return;
    this.playTone(329.63, 0.11, 0.04, 'triangle');
    this.playTone(440, 0.11, 0.035, 'sine', 0.04);
  }

  public playInvalid() {
    if (!this.sfxEnabled) return;
    this.playTone(220, 0.14, 0.04, 'sine');
    this.playTone(196, 0.18, 0.035, 'sine', 0.06);
  }

  public playMatch(combo: number) {
    if (!this.sfxEnabled) return;
    const baseIdx = Math.min(combo - 1, THAI_PENTATONIC_HZ.length - 3);
    const f1 = THAI_PENTATONIC_HZ[baseIdx];
    const f2 = THAI_PENTATONIC_HZ[Math.min(baseIdx + 2, THAI_PENTATONIC_HZ.length - 1)];
    this.playTone(f1, 0.32, 0.065, 'triangle');
    this.playTone(f2, 0.42, 0.045, 'sine', 0.055);
  }

  public playSpecial() {
    if (!this.sfxEnabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this.playTone(freq, 0.48, 0.055, 'sine', i * 0.045);
    });
  }

  public playBoosterBell() {
    if (!this.sfxEnabled) return;
    this.playTone(587.33, 0.85, 0.08, 'sine');
    this.playTone(880, 0.65, 0.04, 'triangle', 0.02);
  }

  public playWin() {
    if (!this.sfxEnabled) return;
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((f, idx) => {
      this.playTone(f, 0.72, 0.065, 'triangle', idx * 0.085);
    });
  }

  public playFail() {
    if (!this.sfxEnabled) return;
    [392.0, 329.63, 293.66].forEach((f, idx) => {
      this.playTone(f, 0.45, 0.05, 'sine', idx * 0.14);
    });
  }

  private startAmbientLoop() {
    if (this.musicTimer !== null) return;
    const playStep = () => {
      if (!this.musicEnabled) return;
      const noteIdx = AMBIENT_MELODY[this.melodyIndex % AMBIENT_MELODY.length];
      this.melodyIndex++;
      if (noteIdx >= 0) {
        const freq = THAI_PENTATONIC_HZ[noteIdx] * 0.5; // Warm soothing lower octave
        this.playTone(freq, 1.35, 0.026, 'sine');
        if (this.melodyIndex % 4 === 1) {
          this.playTone(THAI_PENTATONIC_HZ[noteIdx], 1.1, 0.018, 'triangle', 0.25);
        }
      }
      this.musicTimer = window.setTimeout(playStep, 920);
    };
    playStep();
  }

  private stopAmbientLoop() {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const thaiAudio = new ThaiAudioEngine();
