export class VehicleController {
  constructor(bus, input, config, rules) {
    this.bus = bus;
    this.input = input;
    this.cfg = config.bus;
    this.rules = rules;
    this.exitMode = false;
    this.playerPos = bus.group.position.clone();
  }

  update(dt, weatherGrip = 1) {
    if (this.input.tapped('KeyK')) this.bus.inCabinView = !this.bus.inCabinView;
    if (this.input.tapped('KeyV')) this.bus.thirdPerson = !this.bus.thirdPerson;
    if (this.input.tapped('KeyQ')) this.bus.turnSignal = this.bus.turnSignal === 'left' ? 'off' : 'left';
    if (this.input.tapped('KeyE')) this.bus.turnSignal = this.bus.turnSignal === 'right' ? 'off' : 'right';
    if (this.input.tapped('KeyF')) this.bus.hazards = !this.bus.hazards;
    if (this.input.tapped('KeyP')) this.bus.wiperMode = (this.bus.wiperMode + 1) % 4;
    if (this.input.tapped('KeyL')) this.bus.lightMode = (this.bus.lightMode + 1) % 4;
    if (this.input.tapped('Digit1')) this.bus.toggleDoor(1) || this.rules.warn('Нельзя открыть переднюю дверь на скорости');
    if (this.input.tapped('Digit2')) this.bus.toggleDoor(2) || this.rules.warn('Нельзя открыть заднюю дверь на скорости');
    if (this.input.tapped('KeyX')) this.exitMode = !this.exitMode;

    if (this.exitMode) {
      const walk = 4 * dt;
      if (this.input.pressed('KeyW')) this.playerPos.z -= walk;
      if (this.input.pressed('KeyS')) this.playerPos.z += walk;
      if (this.input.pressed('KeyA')) this.playerPos.x -= walk;
      if (this.input.pressed('KeyD')) this.playerPos.x += walk;
      return;
    }

    if (this.bus.doorFront || this.bus.doorRear) {
      this.rules.warnCooldown('doors-open', 'Двери открыты: движение запрещено', 3);
      if (this.input.pressed('KeyW')) this.rules.addFine('doors', 10, 'Езда с открытыми дверями');
    }

    const accel = this.input.pressed('KeyW') ? this.cfg.acceleration : 0;
    const brake = this.input.pressed('KeyS') ? this.cfg.braking : 0;
    const steerInput = (this.input.pressed('KeyA') ? 1 : 0) - (this.input.pressed('KeyD') ? 1 : 0);
    this.bus.steering += steerInput * this.cfg.steeringRate * dt;
    this.bus.steering *= 0.85;
    this.bus.speed += (accel - brake - this.cfg.drag * this.bus.speed) * dt * weatherGrip;
    this.bus.speed = Math.max(0, Math.min(this.bus.speed, this.cfg.maxSpeedKmh / 3.6));
    this.bus.heading += this.bus.steering * dt * (this.bus.speed / 12);
    this.bus.group.position.x += Math.sin(this.bus.heading) * this.bus.speed * dt;
    this.bus.group.position.z += Math.cos(this.bus.heading) * this.bus.speed * dt;
  }

  getSpeedKmh() {
    return this.bus.speed * 3.6;
  }
}
