// Web Audio API Retro Arcade Synthesizer (zero external audio files)
// Safely guarded against sandbox/autoplay restrictions so UI handlers never throw.

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume: number = 0.08,
    delay: number = 0
  ) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore Web Audio errors so gameplay and navigation never fail
    }
  }

  public playCoin() {
    this.playTone(987.77, 0.08, 'square', 0.06, 0);
    this.playTone(1318.51, 0.22, 'square', 0.06, 0.08);
  }

  public playSuccess() {
    this.playTone(523.25, 0.08, 'square', 0.06, 0);
    this.playTone(659.25, 0.08, 'square', 0.06, 0.08);
    this.playTone(783.99, 0.14, 'square', 0.07, 0.16);
    this.playTone(1046.5, 0.22, 'triangle', 0.08, 0.24);
  }

  public playError() {
    this.playTone(220, 0.14, 'sawtooth', 0.07, 0);
    this.playTone(165, 0.24, 'sawtooth', 0.07, 0.14);
  }

  public playPenalty() {
    this.playTone(196, 0.12, 'sawtooth', 0.08, 0);
    this.playTone(146.83, 0.12, 'sawtooth', 0.08, 0.13);
    this.playTone(110, 0.28, 'sawtooth', 0.08, 0.26);
  }

  public playTick() {
    this.playTone(880, 0.04, 'sine', 0.04, 0);
  }

  public playChipClick() {
    this.playTone(640, 0.04, 'triangle', 0.05, 0);
  }

  public playLevelStart() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.09, 'square', 0.05, idx * 0.07);
    });
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.1, 0.2, 0.32, 0.48, 0.6];
    const durations = [0.09, 0.09, 0.11, 0.15, 0.11, 0.35];
    notes.forEach((n, idx) => {
      this.playTone(n, durations[idx], 'square', 0.07, delays[idx]);
    });
  }
}

export const retroAudio = new RetroAudioEngine();
