export class NetworkClient {
  constructor(bus, notifier) {
    this.bus = bus;
    this.notifier = notifier;
    this.socket = null;
    this.remotePlayers = new Map();
  }

  connect(url = 'ws://localhost:8080') {
    try {
      this.socket = new WebSocket(url);
      this.socket.onopen = () => this.notifier('Кооп подключён');
      this.socket.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === 'state') this.remotePlayers = new Map(msg.players.map((p) => [p.id, p]));
        if (msg.type === 'chat') this.notifier(`[${msg.name}] ${msg.text}`);
      };
      this.socket.onclose = () => this.notifier('Кооп отключён');
    } catch {
      this.notifier('Кооп недоступен (сервер не запущен)');
    }
  }

  sendState() {
    if (!this.socket || this.socket.readyState !== 1) return;
    this.socket.send(JSON.stringify({
      type: 'state',
      bus: {
        x: this.bus.group.position.x,
        z: this.bus.group.position.z,
        h: this.bus.heading,
        speed: this.bus.speed,
        signal: this.bus.turnSignal,
        doors: [this.bus.doorFront, this.bus.doorRear],
        lights: this.bus.lightMode,
      },
    }));
  }
}
