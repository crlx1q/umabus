import * as THREE from 'three';

export class CityBuilder {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config;
    this.roadNodes = [];
    this.stops = [];
    this.intersections = [];
    this.createGround();
    this.createRoadGrid();
    this.createCityProps();
  }

  createGround() {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(this.config.mapSize, this.config.mapSize), new THREE.MeshStandardMaterial({ color: 0x36553c }));
    g.rotation.x = -Math.PI / 2;
    g.receiveShadow = true;
    this.scene.add(g);
  }

  createRoadGrid() {
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x33353a, roughness: 0.95 });
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xf5ec96, emissive: 0x332f00 });
    for (let x = -500; x <= 500; x += 100) {
      const road = new THREE.Mesh(new THREE.BoxGeometry(18, 0.2, 1200), roadMat);
      road.position.set(x, 0.1, 0);
      road.receiveShadow = true;
      this.scene.add(road);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.24, 1200), lineMat);
      stripe.position.set(x, 0.24, 0);
      this.scene.add(stripe);
      this.roadNodes.push(new THREE.Vector3(x - 3, 0, -550), new THREE.Vector3(x - 3, 0, 550), new THREE.Vector3(x + 3, 0, -550), new THREE.Vector3(x + 3, 0, 550));
    }
    for (let z = -500; z <= 500; z += 100) {
      const road = new THREE.Mesh(new THREE.BoxGeometry(1200, 0.2, 18), roadMat);
      road.position.set(0, 0.11, z);
      road.receiveShadow = true;
      this.scene.add(road);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1200, 0.24, 0.25), lineMat);
      stripe.position.set(0, 0.24, z);
      this.scene.add(stripe);
      this.roadNodes.push(new THREE.Vector3(-550, 0, z - 3), new THREE.Vector3(550, 0, z - 3), new THREE.Vector3(-550, 0, z + 3), new THREE.Vector3(550, 0, z + 3));
    }

    let lightPhase = 0;
    for (let x = -400; x <= 400; x += 200) {
      for (let z = -400; z <= 400; z += 200) {
        this.intersections.push({ position: new THREE.Vector3(x, 0, z), timer: lightPhase++ * 2, nsGreen: true });
        const crosswalk = new THREE.Mesh(new THREE.BoxGeometry(14, 0.06, 1), new THREE.MeshStandardMaterial({ color: 0xffffff }));
        crosswalk.position.set(x, 0.2, z + 9);
        this.scene.add(crosswalk);
      }
    }

    for (let i = 0; i < 16; i++) {
      const stop = { id: `S${i + 1}`, position: new THREE.Vector3(-420 + (i % 8) * 120, 0, -240 + Math.floor(i / 8) * 420), limit: 40 };
      const sign = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 3), new THREE.MeshStandardMaterial({ color: 0xb0b9c7 }));
      sign.position.copy(stop.position).add(new THREE.Vector3(7, 1.6, 0));
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.08), new THREE.MeshStandardMaterial({ color: 0x2f8eff }));
      board.position.copy(stop.position).add(new THREE.Vector3(7, 3, 0));
      this.scene.add(sign, board);
      this.stops.push(stop);
    }
  }

  createCityProps() {
    const buildingGeo = new THREE.BoxGeometry(18, 1, 18);
    const mat = new THREE.MeshStandardMaterial({ color: 0x60738a });
    const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(3, 8, 8), new THREE.MeshStandardMaterial({ color: 0x2f6f3a }), 500);
    let t = 0;
    for (let x = -560; x <= 560; x += 30) {
      for (let z = -560; z <= 560; z += 30) {
        if (Math.abs(x % 100) < 15 || Math.abs(z % 100) < 15) continue;
        const h = 8 + ((Math.abs(x * z) % 35));
        const b = new THREE.Mesh(buildingGeo, mat);
        b.scale.y = h;
        b.position.set(x, h / 2, z);
        b.castShadow = b.receiveShadow = true;
        this.scene.add(b);
        if (t < 500 && Math.random() > 0.7) {
          const m = new THREE.Matrix4();
          m.setPosition(x + 8, 4, z + 8);
          trees.setMatrixAt(t++, m);
        }
      }
    }
    trees.count = t;
    this.scene.add(trees);
  }

  update(dt) {
    for (const is of this.intersections) {
      is.timer += dt;
      if (is.timer > 10) {
        is.timer = 0;
        is.nsGreen = !is.nsGreen;
      }
    }
  }
}
