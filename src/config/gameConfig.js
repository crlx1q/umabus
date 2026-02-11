export const GAME_CONFIG = {
  mapSize: 1600,
  laneWidth: 6,
  maxTrafficVehicles: 44,
  maxPedestrians: 72,
  chunkSize: 200,
  bus: {
    maxSpeedKmh: 62,
    acceleration: 6,
    braking: 10,
    steeringRate: 1.2,
    drag: 0.16,
  },
  rules: {
    speedTolerance: 4,
    redLightFine: 120,
    speedingFine: 60,
    collisionFine: 180,
    missedStopFine: 100,
    pedestrianFine: 250,
  },
};
