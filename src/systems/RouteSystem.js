export class RouteSystem {
  constructor(city, notifier) {
    this.city = city;
    this.notifier = notifier;
    this.currentRoute = null;
    this.currentStopIndex = 0;
    this.mode = 'career';
    this.generateRoute();
  }

  setMode(mode) {
    this.mode = mode;
    this.generateRoute();
  }

  generateRoute() {
    const stops = [...this.city.stops].sort(() => Math.random() - 0.5).slice(0, 7);
    const ordered = [stops[0]];
    while (ordered.length < stops.length) {
      const last = ordered[ordered.length - 1];
      const next = stops.filter((s) => !ordered.includes(s)).sort((a, b) => a.position.distanceTo(last.position) - b.position.distanceTo(last.position))[0];
      ordered.push(next);
    }
    this.currentRoute = { id: `R-${Math.floor(Math.random() * 999)}`, stops: ordered, earnings: 0, startedAt: performance.now() };
    this.currentStopIndex = 0;
    this.notifier(`Новый маршрут ${this.currentRoute.id}: ${ordered[0].id} → ${ordered[ordered.length - 1].id}`);
  }

  update(bus, rules, pedestrians) {
    if (!this.currentRoute) return;
    const target = this.currentRoute.stops[this.currentStopIndex];
    const dist = bus.group.position.distanceTo(target.position);
    if (dist < 11 && bus.speed < 0.8) {
      if (bus.doorFront || bus.doorRear) {
        pedestrians.unloadPassengers(target.id);
        this.currentStopIndex++;
        this.currentRoute.earnings += 140;
        this.notifier(`Остановка ${target.id} обслужена`);
      }
    } else if (dist < 11 && bus.speed > 2.2) {
      rules.addFine('missed-stop', rules.cfg.missedStopFine, 'Пропуск остановки');
    }

    if (this.currentStopIndex >= this.currentRoute.stops.length) {
      bus.money += this.currentRoute.earnings;
      bus.rating = Math.min(100, bus.rating + 4);
      this.notifier(`Маршрут завершён! Доход +${this.currentRoute.earnings} ₽`);
      this.generateRoute();
    }
  }

  getNextStop() {
    return this.currentRoute?.stops[this.currentStopIndex];
  }
}
