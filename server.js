import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });
const rooms = new Map([['default', new Map()]]);
let nextId = 1;

function broadcastState(room) {
  const payload = JSON.stringify({ type: 'state', players: [...room.values()].map((c) => ({ id: c.id, name: c.name, bus: c.bus })) });
  for (const c of room.values()) if (c.ws.readyState === 1) c.ws.send(payload);
}

wss.on('connection', (ws) => {
  const id = `P${nextId++}`;
  const client = { id, ws, name: id, bus: { x: -420, z: -240, h: 0, speed: 0, signal: 'off', doors: [0, 0], lights: 0 }, lastTs: Date.now() };
  const room = rooms.get('default');
  if (room.size >= 4) return ws.close(1013, 'Room full');
  room.set(id, client);

  ws.send(JSON.stringify({ type: 'hello', id }));
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === 'state' && msg.bus) {
      const now = Date.now();
      const dt = Math.max(16, now - client.lastTs) / 1000;
      const dx = msg.bus.x - client.bus.x;
      const dz = msg.bus.z - client.bus.z;
      const speed = Math.hypot(dx, dz) / dt;
      if (speed > 32) return; // anti-teleport / anti-cheat
      client.bus = {
        x: Number(msg.bus.x) || 0,
        z: Number(msg.bus.z) || 0,
        h: Number(msg.bus.h) || 0,
        speed: Math.min(30, Math.max(0, Number(msg.bus.speed) || 0)),
        signal: ['left', 'right', 'off'].includes(msg.bus.signal) ? msg.bus.signal : 'off',
        doors: Array.isArray(msg.bus.doors) ? msg.bus.doors.slice(0, 2).map((v) => (v ? 1 : 0)) : [0, 0],
        lights: [0, 1, 2, 3].includes(msg.bus.lights) ? msg.bus.lights : 0,
      };
      client.lastTs = now;
      broadcastState(room);
    }
    if (msg.type === 'chat' && typeof msg.text === 'string') {
      const text = msg.text.slice(0, 120);
      for (const c of room.values()) if (c.ws.readyState === 1) c.ws.send(JSON.stringify({ type: 'chat', name: client.name, text }));
    }
  });

  ws.on('close', () => {
    room.delete(id);
    broadcastState(room);
  });
});

console.log('City Bus Simulator co-op server running on ws://localhost:8080');
