export const CRAWLER = Object.freeze({
  id: "THE CRAWLER",
  displayName: "천장 기어다니는 것",
  health: 140,
  speed: 2.7,
  damagePerSecond: 16,
  aggroRange: 13,
  attackRange: 1.2,
  states: Object.freeze(["CEILING", "LISTEN", "DROP", "CHASE", "HIDE"]),
  traits: Object.freeze({ hearsRunning: true, zone: "foodcourt", avoidsBrightLight: true }),
  model: Object.freeze({ height: 0.82, build: "low-quadruped", material: "wet-charcoal", limbCount: 6 }),
  reward: 25
});
