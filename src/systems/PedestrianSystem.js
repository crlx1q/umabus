import * as THREE from 'three';

export class PedestrianSystem {
  constructor(scene, city, bus, notifier) {
    this.scene = scene;
    this.city = city;
    this.bus = bus;
    this.notifier = notifier;
    this.people = [];
    this.waitingByStop = new Map();
    this.spawnInitial();
  }

  spawnInitial() {
    for (const stop of this.city.stops) {
      const count = 2 + ((Math.random() * 5) | 0);
      this.waitingByStop.set(stop.id, []);
      for (let i = 0; i < count; i++) this.spawnPerson(stop, true);
    }
  }

  spawnPerson(stop, waiting = false) {
    const person = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 1.2, 2, 6), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.08 + Math.random() * 0.8, 0.4, 0.58) }));
    person.position.copy(stop.position).add(new THREE.Vector3(3 + Math.random() * 2, 1, (Math.random() - 0.5) * 4));
    person.userData = { state: waiting ? 'waiting' : 'walking', stopId: stop.id, patience: 12 + Math.random() * 20, targetIndex: 0, payTimer: 0, seat: null, destination: null };
    this.scene.add(person);
    this.people.push(person);
    if (waiting) this.waitingByStop.get(stop.id)?.push(person);
  }

  update(dt, route, currentStop, busStopped) {
    const activeStop = route?.stops[currentStop];
    const busPos = this.bus.group.position;
    for (const p of this.people) {
      if (p.userData.state === 'waiting' && activeStop && p.userData.stopId === activeStop.id && busStopped && (this.bus.doorFront || this.bus.doorRear)) {
        p.userData.state = 'boarding';
        p.userData.destination = route.stops[1 + ((Math.random() * (route.stops.length - 1)) | 0)]?.id;
      }
      if (p.userData.state === 'boarding') {
        const target = busPos.clone().add(new THREE.Vector3(1.4, 0, 3.1 - p.userData.targetIndex * 0.5));
        const dir = target.sub(p.position).setY(0);
        if (dir.length() < 0.4) {
          p.userData.payTimer += dt;
          if (p.userData.payTimer > 0.9) {
            const fail = Math.random() < 0.06;
            if (fail) {
              this.notifier(`Оплата отклонена: пассажир вышел`);
              p.userData.state = 'leaving';
              p.userData.payTimer = 0;
            } else {
              this.notifier('Оплата успешна: +55 ₽');
              this.bus.money += 55;
              p.userData.state = 'onboard';
              p.userData.seat = this.bus.seatPoints.find((s) => !this.bus.passengers.some((ps) => ps.seat?.equals(s))) || this.bus.standingPoints[0];
              this.bus.passengers.push({ mesh: p, seat: p.userData.seat, destination: p.userData.destination });
            }
          }
        } else {
          p.position.addScaledVector(dir.normalize(), dt * 1.8);
        }
      }
      if (p.userData.state === 'onboard') {
        const target = this.bus.group.localToWorld(p.userData.seat.clone());
        const dir = target.sub(p.position);
        if (dir.length() > 0.1) p.position.addScaledVector(dir.normalize(), dt * 1.6);
      }
      if (p.userData.state === 'leaving') {
        const dir = p.position.clone().sub(busPos).setY(0).normalize();
        p.position.addScaledVector(dir, dt * 1.6);
      }
    }
  }

  unloadPassengers(stopId) {
    for (const passenger of this.bus.passengers) {
      if (passenger.destination === stopId && Math.random() > 0.3) {
        passenger.mesh.userData.state = 'leaving';
      }
    }
    this.bus.passengers = this.bus.passengers.filter((p) => p.mesh.userData.state !== 'leaving');
  }
}
