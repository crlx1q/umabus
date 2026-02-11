import * as THREE from 'three';
import { GAME_CONFIG } from './config/gameConfig.js';
import { InputManager } from './utils/InputManager.js';
import { CityBuilder } from './systems/CityBuilder.js';
import { Bus } from './entities/Bus.js';
import { VehicleController } from './systems/VehicleController.js';
import { TrafficSystem } from './systems/TrafficSystem.js';
import { PedestrianSystem } from './systems/PedestrianSystem.js';
import { RouteSystem } from './systems/RouteSystem.js';
import { WeatherSystem } from './systems/WeatherSystem.js';
import { RuleSystem } from './systems/RuleSystem.js';
import { UIManager } from './ui/UIManager.js';
import { AudioManager } from './systems/AudioManager.js';
import { NetworkClient } from './network/NetworkClient.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.getElementById('app').append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 2000);
const input = new InputManager();

const city = new CityBuilder(scene, GAME_CONFIG);
const bus = new Bus(scene);
const routeSystem = new RouteSystem(city, () => {});
const ruleSystem = new RuleSystem(GAME_CONFIG, () => {});
const vehicleController = new VehicleController(bus, input, GAME_CONFIG, ruleSystem);
const weatherSystem = new WeatherSystem(scene, renderer);
const trafficSystem = new TrafficSystem(scene, city, GAME_CONFIG);
const pedestrianSystem = new PedestrianSystem(scene, city, bus, () => {});
const audioManager = new AudioManager(bus);

const game = { scene, camera, renderer, input, bus, city, routeSystem, ruleSystem, vehicleController, weatherSystem, trafficSystem, pedestrianSystem, audioManager, config: GAME_CONFIG };
const ui = new UIManager(game);
routeSystem.notifier = ui.notify;
ruleSystem.notifier = ui.notify;
pedestrianSystem.notifier = ui.notify;

const net = new NetworkClient(bus, ui.notify);
net.connect();

let last = performance.now();
let netTimer = 0;
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  city.update(dt);
  weatherSystem.update(dt);
  vehicleController.update(dt, weatherSystem.getGripMultiplier());
  bus.updateAnimations(dt);
  trafficSystem.update(dt, bus);
  routeSystem.update(bus, ruleSystem, pedestrianSystem);
  pedestrianSystem.update(dt, routeSystem.currentRoute, routeSystem.currentStopIndex, bus.speed < 0.8);
  ruleSystem.evaluate(bus, routeSystem, city, vehicleController.getSpeedKmh());
  audioManager.update();

  if (vehicleController.exitMode) {
    camera.position.set(vehicleController.playerPos.x, 1.7, vehicleController.playerPos.z);
    camera.lookAt(bus.group.position);
  } else if (bus.thirdPerson) {
    const back = new THREE.Vector3(Math.sin(bus.heading) * -11, 5, Math.cos(bus.heading) * -11);
    camera.position.copy(bus.group.position).add(back);
    camera.lookAt(bus.group.position.clone().add(new THREE.Vector3(0, 2, 0)));
  } else {
    const cabin = bus.group.position.clone().add(new THREE.Vector3(Math.sin(bus.heading) * 0.7, 1.4, Math.cos(bus.heading) * 2.2));
    camera.position.copy(cabin);
    camera.lookAt(bus.group.position.clone().add(new THREE.Vector3(Math.sin(bus.heading) * 12, 1.4, Math.cos(bus.heading) * 12)));
  }

  netTimer += dt;
  if (netTimer > 0.08) { netTimer = 0; net.sendState(); }

  ui.update(dt);
  input.endFrame();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
