export class UIManager {
  constructor(game) {
    this.game = game;
    this.notifications = [];
    this.menuOpen = false;
    this.el = {
      speed: document.getElementById('speed'),
      systems: document.getElementById('systems'),
      route: document.getElementById('route'),
      routeList: document.getElementById('route-list'),
      notifications: document.getElementById('notifications'),
      menu: document.getElementById('menu'),
      debug: document.getElementById('debug'),
      mini: document.getElementById('mini-map'),
    };
    this.ctx = this.el.mini.getContext('2d');

    document.getElementById('resume-btn').onclick = () => this.toggleMenu(false);
    document.getElementById('training-btn').onclick = () => game.routeSystem.setMode('training');
    document.getElementById('free-btn').onclick = () => game.routeSystem.setMode('free');
    document.getElementById('weather-select').onchange = (e) => e.target.value !== 'auto' && game.weatherSystem.setMode(e.target.value);

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') this.toggleMenu(!this.menuOpen);
      if (e.code === 'F3') {
        const show = this.el.debug.style.display !== 'block';
        this.el.debug.style.display = show ? 'block' : 'none';
      }
    });
  }

  notify = (msg) => {
    this.notifications.unshift({ msg, ttl: 4 });
    this.notifications = this.notifications.slice(0, 6);
  };

  toggleMenu(v) {
    this.menuOpen = v;
    this.el.menu.style.display = v ? 'flex' : 'none';
  }

  update(dt) {
    const { bus, routeSystem, vehicleController, weatherSystem, ruleSystem, city } = this.game;
    const speed = Math.round(vehicleController.getSpeedKmh());
    const nextStop = routeSystem.getNextStop();
    const dist = nextStop ? Math.round(nextStop.position.distanceTo(bus.group.position)) : 0;
    this.el.speed.innerHTML = `Скорость: <b>${speed} км/ч</b> • Лимит: ${nextStop?.limit || '-'} • Деньги: ${Math.round(bus.money - ruleSystem.totalFines)} ₽`;
    this.el.systems.innerHTML = `Поворотники: ${bus.hazards ? 'Аварийка' : bus.turnSignal} • Фары: ${bus.lightMode} • Двери: ${bus.doorFront ? 'F-Откр' : 'F-Закр'} / ${bus.doorRear ? 'R-Откр' : 'R-Закр'} • Дворники: ${bus.wiperMode} • Погода: ${weatherSystem.mode}`;
    this.el.route.innerHTML = `Маршрут ${routeSystem.currentRoute?.id || '-'} • Следующая: ${nextStop?.id || '-'} • До остановки: ${dist} м`;
    this.el.routeList.innerHTML = (routeSystem.currentRoute?.stops || []).map((s, i) => `${i === routeSystem.currentStopIndex ? '➡️' : '•'} ${s.id}`).join('<br>');

    this.notifications.forEach((n) => (n.ttl -= dt));
    this.notifications = this.notifications.filter((n) => n.ttl > 0);
    this.el.notifications.innerHTML = this.notifications.map((n) => `<div class="toast panel">${n.msg}</div>`).join('');

    this.el.debug.innerHTML = `FPS: ${Math.round(1 / dt)}<br>Traffic: ${this.game.trafficSystem.vehicles.length}<br>Pedestrians: ${this.game.pedestrianSystem.people.length}<br>Chunks: ${Math.ceil(city.mapSize / this.game.config.chunkSize)}²`;

    this.drawMinimap();
  }

  drawMinimap() {
    const { bus, routeSystem, city } = this.game;
    const c = this.ctx;
    const w = this.el.mini.width = this.el.mini.clientWidth;
    const h = this.el.mini.height = this.el.mini.clientHeight;
    c.fillStyle = '#0c1119'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2d435f';
    for (let i = 0; i < city.roadNodes.length; i += 2) {
      const a = city.roadNodes[i]; const b = city.roadNodes[i + 1];
      c.beginPath();
      c.moveTo((a.x / 1200 + 0.5) * w, (a.z / 1200 + 0.5) * h);
      c.lineTo((b.x / 1200 + 0.5) * w, (b.z / 1200 + 0.5) * h);
      c.stroke();
    }
    c.fillStyle = '#77d6ff';
    for (const stop of routeSystem.currentRoute?.stops || []) c.fillRect((stop.position.x / 1200 + 0.5) * w - 2, (stop.position.z / 1200 + 0.5) * h - 2, 4, 4);
    c.fillStyle = '#ffd93a';
    c.beginPath();
    c.arc((bus.group.position.x / 1200 + 0.5) * w, (bus.group.position.z / 1200 + 0.5) * h, 5, 0, Math.PI * 2);
    c.fill();
  }
}
