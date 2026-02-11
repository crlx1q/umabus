import * as THREE from 'three';

export class TrafficSystem {
  constructor(scene, city, config) {
    this.scene = scene;
    this.city = city;
    this.cfg = config;
    this.vehicles = [];
    for (let i = 0; i < config.maxTrafficVehicles; i++) this.spawnVehicle();
  }

  spawnVehicle() {
    const car = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 4.2), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(Math.random(), 0.4, 0.45) }));
    const node = this.city.roadNodes[(Math.random() * this.city.roadNodes.length) | 0].clone();
    car.position.copy(node).setY(0.7);
    car.userData = {
      speed: 6 + Math.random() * 5,
      desired: 8 + Math.random() * 7,
      pathIndex: (Math.random() * this.city.roadNodes.length) | 0,
      laneOffset: Math.random() > 0.5 ? -1.4 : 1.4,
      braking: false,
    };
    car.castShadow = true;
    this.scene.add(car);
    this.vehicles.push(car);
  }

  update(dt, bus) {
    const maxDist = 420;
    for (const v of this.vehicles) {
      if (v.position.distanceTo(bus.group.position) > maxDist) {
        const target = this.city.roadNodes[(Math.random() * this.city.roadNodes.length) | 0];
        v.position.copy(target).setY(0.7);
      }
      const next = this.city.roadNodes[(v.userData.pathIndex + 1) % this.city.roadNodes.length];
      const dir = next.clone().sub(v.position).setY(0);
      const dist = dir.length();
      dir.normalize();
      v.rotation.y = Math.atan2(dir.x, dir.z);
      const nearBus = v.position.distanceTo(bus.group.position) < 11;
      v.userData.braking = nearBus;
      const targetSpeed = nearBus ? 0 : v.userData.desired;
      v.userData.speed += (targetSpeed - v.userData.speed) * dt * 1.8;
      v.position.addScaledVector(dir, v.userData.speed * dt);
      if (dist < 5) v.userData.pathIndex = (v.userData.pathIndex + 1) % this.city.roadNodes.length;

      const closeInt = this.city.intersections.find((i) => i.position.distanceTo(v.position) < 9);
      if (closeInt) {
        const isNs = Math.abs(dir.z) > Math.abs(dir.x);
        if ((isNs && !closeInt.nsGreen) || (!isNs && closeInt.nsGreen)) {
          v.userData.speed *= 0.7;
        }
      }
    }
  }
}
