import * as THREE from 'three';

export class Bus {
  constructor(scene) {
    this.group = new THREE.Group();
    this.speed = 0;
    this.heading = 0;
    this.throttle = 0;
    this.brake = 0;
    this.steering = 0;
    this.turnSignal = 'off';
    this.hazards = false;
    this.wiperMode = 0;
    this.lightMode = 0;
    this.doorFront = 0;
    this.doorRear = 0;
    this.inCabinView = true;
    this.thirdPerson = true;
    this.money = 0;
    this.rating = 100;
    this.passengers = [];

    const body = new THREE.Mesh(new THREE.BoxGeometry(3.1, 3.1, 11), new THREE.MeshStandardMaterial({ color: 0xf8d13d, metalness: 0.3, roughness: 0.7 }));
    body.castShadow = true;
    this.group.add(body);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x8db1ff, transparent: true, opacity: 0.35 });
    const glass = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.2, 10.8), glassMat);
    glass.position.y = 0.7;
    this.group.add(glass);
    this.frontDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 1.3), new THREE.MeshStandardMaterial({ color: 0x1f2630 }));
    this.frontDoorMesh.position.set(1.52, 0, 3.4);
    this.rearDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 1.3), new THREE.MeshStandardMaterial({ color: 0x1f2630 }));
    this.rearDoorMesh.position.set(1.52, 0, -2.2);
    this.group.add(this.frontDoorMesh, this.rearDoorMesh);
    this.seatPoints = Array.from({ length: 18 }).map((_, i) => new THREE.Vector3((i % 2 ? -0.9 : 0.9), -0.7, -4 + Math.floor(i / 2) * 0.9));
    this.standingPoints = Array.from({ length: 12 }).map((_, i) => new THREE.Vector3((i % 3 - 1) * 0.6, -0.7, -2 + Math.floor(i / 3) * 1.2));
    this.group.position.set(-420, 1.7, -240);
    scene.add(this.group);
  }

  toggleDoor(index) {
    if (Math.abs(this.speed) > 1.4) return false;
    if (index === 1) this.doorFront = this.doorFront ? 0 : 1;
    if (index === 2) this.doorRear = this.doorRear ? 0 : 1;
    return true;
  }

  updateAnimations(dt) {
    const targetFront = this.doorFront ? 0.9 : 0;
    const targetRear = this.doorRear ? 0.9 : 0;
    this.frontDoorMesh.position.x = 1.52 + targetFront;
    this.rearDoorMesh.position.x = 1.52 + targetRear;
    this.group.rotation.y = this.heading;
    this.group.position.y = 1.7 + Math.sin(performance.now() / 150) * Math.min(Math.abs(this.speed) * 0.003, 0.03);
  }
}
