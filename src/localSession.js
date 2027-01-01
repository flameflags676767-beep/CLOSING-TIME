const SCARE_ZONES = [
  { id: "west-store", x: -22, z: -20, r: 3.8 },
  { id: "clothing", x: -11, z: -20, r: 4.1 },
  { id: "atrium", x: 0, z: -12, r: 3.2 },
  { id: "toy-store", x: 0, z: -20, r: 3.8 },
  { id: "foodcourt", x: 11, z: -20, r: 4.1 },
  { id: "cinema", x: 22, z: -20, r: 4.1 }
];

export class LocalSession {
  constructor({ respawnDelayMs = 2600 } = {}) {
    this.id = "LOCAL_PLAYER";
    this.isLocal = true;
    this.respawnDelayMs = respawnDelayMs;
    this.scared = new Set();
    this.handlers = { checkpoint: null, life: null, event: [], remote: null };
    this.game = null;
    this.checkpoint = 0;
    this.respawnTimer = null;
  }

  attach(game) { this.game = game; }
  onCheckpoint(callback) { this.handlers.checkpoint = callback; }
  onLife(callback) { this.handlers.life = callback; }
  onEvent(callback) { this.handlers.event.push(callback); }
  onRemote(callback) { this.handlers.remote = callback; }

  sendPosition(position) {
    for (const zone of SCARE_ZONES) {
      if (this.scared.has(zone.id)) continue;
      if (Math.hypot(position[0] - zone.x, position[2] - zone.z) < zone.r) {
        this.scared.add(zone.id);
        this.handlers.event.forEach(callback => callback({ type: "jumpscare", zone: zone.id }));
        break;
      }
    }
  }

  damageMonster(id, damage) { this.game?.monsters?.damage(id, damage); }
  activateBoss() { this.game?.boss?.applyState({ active: true, hp: 1000, defeated: false }); }
  damageBoss(damage) { this.game?.boss?.applyDamageLocal(damage); }
  callElevator() { return true; }

  playerDown() {
    if (this.respawnTimer) return;
    this.respawnTimer = setTimeout(() => {
      this.respawnTimer = null;
      const point = this.game?.mall?.checkpoints?.[this.checkpoint] || [0, 8];
      const [x, y, z] = point.length === 3 ? point : [point[0], 0, point[1]];
      this.handlers.life?.({
        checkpoint: this.checkpoint,
        players: [{ id: this.id, alive: true, hp: 100, position: [x, y, z] }]
      });
    }, this.respawnDelayMs);
  }

  activateCheckpoint(index) {
    if (Number.isInteger(index) && index >= this.checkpoint && index < (this.game?.mall?.checkpoints?.length || 5)) {
      this.checkpoint = index;
      this.handlers.checkpoint?.(index);
    }
  }

  disconnect() {
    if (this.respawnTimer) clearTimeout(this.respawnTimer);
    this.respawnTimer = null;
  }
}
