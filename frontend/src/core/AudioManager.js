export class AudioManager {
  constructor(settings = {}) {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.ambienceNodes = null;
    this.hasUserGesture = false;
    this.ambienceRequested = false;
    this.settings = {
      masterVolume: 0.75,
      sfxVolume: 0.85,
      musicVolume: 0.45,
      muted: false,
      ...settings,
    };
  }

  markUserGesture() {
    this.hasUserGesture = true;
    this.unlock();
    if (this.ambienceRequested && !this.ambienceNodes) {
      this.startAmbience();
    }
  }

  unlock() {
    if (typeof window === 'undefined' || !this.hasUserGesture) return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applySettings(this.settings);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx.state === 'running';
  }

  applySettings(nextSettings) {
    this.settings = { ...this.settings, ...nextSettings };
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const master = this.settings.muted ? 0 : this.settings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.04);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume, now, 0.04);
    this.musicGain.gain.setTargetAtTime(this.settings.musicVolume, now, 0.04);
  }

  startAmbience() {
    this.ambienceRequested = true;
    if (!this.hasUserGesture || !this.unlock() || this.ambienceNodes || !this.ctx) return;

    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    oscA.type = 'sawtooth';
    oscA.frequency.value = 55;
    oscB.type = 'triangle';
    oscB.frequency.value = 82.41;

    filter.type = 'lowpass';
    filter.frequency.value = 180;
    gain.gain.value = 0.08;

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    oscA.start();
    oscB.start();
    this.ambienceNodes = { oscA, oscB, gain };
  }

  stopAmbience() {
    this.ambienceRequested = false;
    if (!this.ambienceNodes) return;
    try {
      this.ambienceNodes.oscA.stop();
      this.ambienceNodes.oscB.stop();
    } catch {
      // Ignore
    }
    this.ambienceNodes = null;
  }

  _tone({ freq = 440, endFreq = null, type = 'sine', duration = 0.12, gainVal = 0.18, delay = 0 }) {
    if (!this.hasUserGesture || !this.unlock() || !this.ctx || this.settings.muted) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(gainVal, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playClick() {
    this._tone({ freq: 680, endFreq: 420, type: 'triangle', duration: 0.06, gainVal: 0.12 });
  }

  playSlide() {
    this._tone({ freq: 240, endFreq: 380, type: 'sine', duration: 0.08, gainVal: 0.09 });
  }

  playSnap() {
    this._tone({ freq: 520, endFreq: 760, type: 'triangle', duration: 0.09, gainVal: 0.14 });
    this._tone({ freq: 1040, endFreq: 1320, type: 'sine', duration: 0.06, gainVal: 0.06, delay: 0.015 });
  }

  playSurgeCooldown() {
    this._tone({ freq: 320, endFreq: 480, type: 'sine', duration: 0.12, gainVal: 0.08 });
  }

  playBridgeFormed() {
    this._tone({ freq: 440, endFreq: 660, type: 'sine', duration: 0.16, gainVal: 0.18, delay: 0 });
    this._tone({ freq: 660, endFreq: 880, type: 'triangle', duration: 0.2, gainVal: 0.16, delay: 0.06 });
  }

  playObjectiveComplete() {
    this._tone({ freq: 587.33, endFreq: 880, type: 'sine', duration: 0.14, gainVal: 0.14 });
  }

  playSurgeWarning() {
    this._tone({ freq: 480, endFreq: 360, type: 'sawtooth', duration: 0.14, gainVal: 0.09, delay: 0 });
    this._tone({ freq: 480, endFreq: 360, type: 'sawtooth', duration: 0.14, gainVal: 0.09, delay: 0.18 });
  }

  playSurgeActivate() {
    this._tone({ freq: 180, endFreq: 68, type: 'sawtooth', duration: 0.24, gainVal: 0.2 });
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._tone({ freq: n, type: 'triangle', duration: 0.24, gainVal: 0.18, delay: idx * 0.09 });
    });
  }

  playFailure() {
    this._tone({ freq: 300, endFreq: 110, type: 'sawtooth', duration: 0.35, gainVal: 0.2 });
    this._tone({ freq: 220, endFreq: 75, type: 'sawtooth', duration: 0.42, gainVal: 0.18, delay: 0.14 });
  }

  playReactorIgnite() {
    this._tone({ freq: 92, endFreq: 184, type: 'sawtooth', duration: 0.28, gainVal: 0.16, delay: 0 });
    this._tone({ freq: 368, endFreq: 740, type: 'triangle', duration: 0.26, gainVal: 0.14, delay: 0.08 });
  }
}
