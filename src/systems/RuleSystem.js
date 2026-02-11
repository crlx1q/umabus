export class RuleSystem {
  constructor(config, notifier) {
    this.cfg = config.rules;
    this.notifier = notifier;
    this.lastWarn = new Map();
    this.totalFines = 0;
  }
  warn(text) { this.notifier(`⚠ ${text}`); }
  warnCooldown(key, text, sec) {
    const now = performance.now() / 1000;
    if ((this.lastWarn.get(key) || 0) + sec < now) {
      this.warn(text);
      this.lastWarn.set(key, now);
    }
  }
  addFine(code, amount, reason) {
    this.totalFines += amount;
    this.notifier(`Штраф (${code}): -${amount} ₽ • ${reason}`);
  }

  evaluate(bus, route, city, speedKmh) {
    const next = route.getNextStop();
    if (!next) return;
    const limit = next.limit || 40;
    if (speedKmh > limit + this.cfg.speedTolerance) this.addFine('speed', this.cfg.speedingFine, `Превышение ${Math.round(speedKmh)} / ${limit}`);
    for (const i of city.intersections) {
      const d = i.position.distanceTo(bus.group.position);
      if (d < 8 && bus.speed > 2) {
        const movingNS = Math.abs(Math.cos(bus.heading)) > Math.abs(Math.sin(bus.heading));
        if ((movingNS && !i.nsGreen) || (!movingNS && i.nsGreen)) this.addFine('red', this.cfg.redLightFine, 'Проезд на красный');
      }
    }
  }
}
