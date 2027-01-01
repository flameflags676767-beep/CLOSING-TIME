export const MANAGER = Object.freeze({
  id: "THE MANAGER",
  displayName: "매니저",
  health: 3200,
  speed: 1.25,
  attackRange: 7,
  states: Object.freeze(["CONTAINMENT", "SPECIMEN", "ESCAPE_SEQUENCE"]),
  phases: Object.freeze([
    Object.freeze({ threshold: 1, pattern: "containment", attackCooldown: 5.2, damage: 7 }),
    Object.freeze({ threshold: 0.66, pattern: "specimen", attackCooldown: 3.8, damage: 11 }),
    Object.freeze({ threshold: 0.33, pattern: "escape-sequence", attackCooldown: 2.7, damage: 15 })
  ]),
  arena: Object.freeze({ name: "RESTRICTED LAB", radius: 18 }),
  reward: 300
});
