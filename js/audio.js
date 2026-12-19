class AudioEngine {
  constructor() {
    this.ctx = null;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._createDrone();
      this._createReverb();
      this.initialized = true;
    } catch (e) {
      console.warn("Audio not available");
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  _createDrone() {
    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.value = 0.06;
    master.connect(ctx.destination);

    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 55;
    const g1 = ctx.createGain();
    g1.gain.value = 0.5;
    osc1.connect(g1);
    g1.connect(master);
    osc1.start();

    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = 36.7;
    const g2 = ctx.createGain();
    g2.gain.value = 0.3;
    osc2.connect(g2);
    g2.connect(master);
    osc2.start();

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.02;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 2;
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfo.start();

    this.master = master;
  }

  _createReverb() {
    const ctx = this.ctx;
    const duration = 3;
    const rate = ctx.sampleRate;
    const length = rate * duration;
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
      }
    }
    this.convolver = ctx.createConvolver();
    this.convolver.buffer = impulse;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.25;
    this.convolver.connect(wetGain);
    wetGain.connect(ctx.destination);
    this.wetGain = wetGain;
  }

  playChime(intensity = 1) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const freq = 800 + Math.random() * 600;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.05 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2);

    const panner = ctx.createStereoPanner();
    panner.pan.value = (Math.random() - 0.5) * 0.6;

    osc.connect(gain);
    gain.connect(panner);
    panner.connect(ctx.destination);
    panner.connect(this.convolver);

    osc.start(now);
    osc.stop(now + 2.5);
  }

  playTypingReverb() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = 1200 + Math.random() * 400;
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.15);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.015, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.convolver);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playDissolveChime() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.frequency.exponentialRampToValueAtTime(freq * 0.7, now + 3 + i * 0.3);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.2 + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 3 + i * 0.3);

      const panner = ctx.createStereoPanner();
      panner.pan.value = (i / 3 - 0.5) * 0.8;

      osc.connect(gain);
      gain.connect(panner);
      panner.connect(ctx.destination);
      panner.connect(this.convolver);

      osc.start(now + i * 0.15);
      osc.stop(now + 4 + i * 0.3);
    });
  }
}
