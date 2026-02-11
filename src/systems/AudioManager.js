export class AudioManager {
  constructor(bus) {
    this.bus = bus;
    this.ctx = null;
    this.gain = null;
    this.engineOsc = null;
    window.addEventListener('click', () => this.ensure(), { once: true });
  }

  ensure() {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    this.gain = this.ctx.createGain();
    this.gain.gain.value = 0.04;
    this.gain.connect(this.ctx.destination);
    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 90;
    this.engineOsc.connect(this.gain);
    this.engineOsc.start();
  }

  beep() {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.value = 1100; g.gain.value = 0.05;
    o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(this.ctx.currentTime + 0.08);
  }

  update() {
    if (!this.engineOsc) return;
    this.engineOsc.frequency.value = 80 + this.bus.speed * 26;
  }
}
