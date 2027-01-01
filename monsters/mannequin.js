export const MANNEQUIN = Object.freeze({
  id: "THE MANNEQUIN",
  displayName: "움직이는 마네킹",
  health: 100,
  speed: 2.15,
  damagePerSecond: 12,
  aggroRange: 11,
  attackRange: 1.35,
  states: Object.freeze(["IDLE", "WATCH", "CHASE", "SEARCH", "RETURN"]),
  traits: Object.freeze({ movesWhenUnseen: true, zone: "clothing", losesTargetInDark: true }),
  model: Object.freeze({ height: 1.9, build: "rigid-humanoid", material: "cracked-porcelain", eyeGlow: 0xb9d6cf }),
  reward: 20
});
