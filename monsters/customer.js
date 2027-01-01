export const CUSTOMER = Object.freeze({
  id: "THE CUSTOMER",
  displayName: "이상한 손님",
  health: 1800,
  speed: 1.35,
  damagePerSecond: 22,
  states: Object.freeze(["STALK", "OBSERVE", "RUSH", "BLACKOUT"]),
  phases: Object.freeze([
    Object.freeze({ threshold: 1, pattern: "stalk", cue: "distant-footsteps" }),
    Object.freeze({ threshold: 0.65, pattern: "rush", cue: "lights-flicker" }),
    Object.freeze({ threshold: 0.3, pattern: "blackout", cue: "power-failure" })
  ]),
  model: Object.freeze({ height: 2.2, build: "elongated-humanoid", material: "pale-fabric" }),
  reward: 150
});
