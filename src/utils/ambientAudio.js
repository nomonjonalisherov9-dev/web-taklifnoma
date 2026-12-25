// Gentle generative harp / soft felt-piano chords via Web Audio API, with optional MP3 override
class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.timer = null;
    this.audioEl = null;
    this.isPlaying = false;
    this.customUrl = '';
    this.step = 0;

    // Warm, serene major-9th / add9 arpeggio progression (Dmaj9 -> Bm9 -> Gmaj9 -> A6/9)
    this.chords = [
      [293.66, 369.99, 440.0, 554.37, 659.25],
      [246.94, 293.66, 369.99, 440.0, 554.37],
      [196.0, 293.66, 369.99, 440.0, 493.88],
      [220.0, 277.18, 329.63, 369.99, 493.88],
    ];
  }

  setCustomUrl(url) {
    const clean = (url || '').trim();
    if (clean !== this.customUrl) {
      const wasPlaying = this.isPlaying;
      this.stop();
      this.customUrl = clean;
      if (wasPlaying) {
        this.start();
      }
    }
  }

  start() {
    if (this.isPlaying) return true;
    this.isPlaying = true;

    if (this.customUrl) {
      try {
        this.audioEl = new Audio(this.customUrl);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.35;
        this.audioEl.onerror = () => {
          this.stopCustomAudio();
          if (this.isPlaying) this.startSynth();
        };
        const playPromise = this.audioEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            this.stopCustomAudio();
            if (this.isPlaying) this.startSynth();
          });
        }
        return true;
      } catch {
        this.stopCustomAudio();
      }
    }

    this.startSynth();
    return true;
  }

  startSynth() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.001;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.14, now, 0.8);

    this.playChordArpeggio();
    this.timer = window.setInterval(() => {
      if (this.isPlaying) this.playChordArpeggio();
    }, 4400);
  }

  playChordArpeggio() {
    if (!this.ctx || !this.masterGain) return;
    const chord = this.chords[this.step % this.chords.length];
    this.step += 1;
    const baseTime = this.ctx.currentTime + 0.05;

    chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, baseTime + idx * 0.24);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, baseTime + idx * 0.24);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, baseTime + idx * 0.24);

      const startAt = baseTime + idx * 0.24;
      noteGain.gain.setValueAtTime(0.0001, startAt);
      noteGain.gain.linearRampToValueAtTime(0.16 / (idx * 0.25 + 1), startAt + 0.14);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 3.8);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.value = 0.15;

      osc.connect(filter);
      overtone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc.start(startAt);
      overtone.start(startAt);
      osc.stop(startAt + 4.0);
      overtone.stop(startAt + 4.0);
    });
  }

  stopCustomAudio() {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
  }

  stop() {
    this.isPlaying = false;
    this.stopCustomAudio();
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }
}

export const ambientAudio = new AmbientAudioEngine();
