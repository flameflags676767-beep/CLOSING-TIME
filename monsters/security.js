export const SECURITY = Object.freeze({
  id: "THE SECURITY",
  displayName: "보안 요원",
  health: 220,
  speed: 1.55,
  damagePerSecond: 18,
  aggroRange: 18,
  attackRange: 1.6,
  states: Object.freeze(["PATROL", "INVESTIGATE", "CHASE", "SEARCH", "RETURN"]),
  traits: Object.freeze({ usesCCTV: true, zone: "parking", hearsDoors: true }),
  model: Object.freeze({ height: 2.05, build: "armored-humanoid", material: "worn-security-uniform", visorGlow: 0xb52e2e }),
  reward: 35
});
