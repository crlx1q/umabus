export class InputManager {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();
    window.addEventListener('keydown', (e) => {
      if (!this.keys.has(e.code)) this.justPressed.add(e.code);
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }

  pressed(code) { return this.keys.has(code); }
  tapped(code) {
    const v = this.justPressed.has(code);
    if (v) this.justPressed.delete(code);
    return v;
  }
  endFrame() { this.justPressed.clear(); }
}
