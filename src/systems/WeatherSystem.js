import * as THREE from 'three';

export class WeatherSystem {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.mode = 'clear';
    this.dayTime = 0.3;
    this.randomTimer = 0;
    this.sun = new THREE.DirectionalLight(0xffffff, 1.3);
    this.sun.position.set(100, 130, 80);
    this.sun.castShadow = true;
    scene.add(this.sun, new THREE.AmbientLight(0x8394c4, 0.5));
    this.rainParticles = this.makeParticles(0x97b7ff);
    this.snowParticles = this.makeParticles(0xf7faff);
  }

  makeParticles(color) {
    const geo = new THREE.BufferGeometry();
    const arr = new Float32Array(3000);
    for (let i = 0; i < arr.length; i += 3) {
      arr[i] = (Math.random() - 0.5) * 500;
      arr[i + 1] = Math.random() * 120;
      arr[i + 2] = (Math.random() - 0.5) * 500;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.25, transparent: true, opacity: 0.7 }));
    p.visible = false;
    this.scene.add(p);
    return p;
  }

  setMode(mode) { this.mode = mode; }

  getGripMultiplier() {
    return this.mode === 'rain' ? 0.82 : this.mode === 'snow' ? 0.72 : 1;
  }

  update(dt) {
    this.dayTime = (this.dayTime + dt * 0.003) % 1;
    const intensity = Math.max(0.15, Math.sin(this.dayTime * Math.PI));
    this.sun.intensity = intensity * 1.4;
    this.renderer.setClearColor(new THREE.Color().setHSL(0.58, 0.28, 0.12 + intensity * 0.4));

    this.randomTimer += dt;
    if (this.randomTimer > 45 && Math.random() > 0.65) {
      this.randomTimer = 0;
      this.mode = ['clear', 'rain', 'snow', 'fog'][(Math.random() * 4) | 0];
    }

    this.rainParticles.visible = this.mode === 'rain';
    this.snowParticles.visible = this.mode === 'snow';
    this.scene.fog = this.mode === 'fog' ? new THREE.Fog(0x8893a0, 40, 260) : null;

    [this.rainParticles, this.snowParticles].forEach((p, index) => {
      if (!p.visible) return;
      const pos = p.geometry.attributes.position;
      for (let i = 1; i < pos.array.length; i += 3) {
        pos.array[i] -= (index === 0 ? 45 : 9) * dt;
        if (pos.array[i] < 0) pos.array[i] = 120;
      }
      pos.needsUpdate = true;
    });
  }
}
