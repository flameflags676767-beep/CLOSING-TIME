const CHECKPOINTS = [
  [0, 0, 8],
  [0, 0, -14],
  [18, 0, -12],
  [-18, 0, -20],
  [0, 0, -27],
  [-23.5, 5.2, -12]
];

const SCARE_ZONES = [
  { id: "west-store", x: -22, z: -20, r: 3.8 },
  { id: "clothing", x: -11, z: -20, r: 4.1 },
  { id: "atrium", x: 0, z: -12, r: 3.2 },
  { id: "toy-store", x: 0, z: -20, r: 3.8 },
  { id: "foodcourt", x: 11, z: -20, r: 4.1 },
  { id: "cinema", x: 22, z: -20, r: 4.1 }
];

const safeNum = (value, fallback = 0) =>
  Number.isFinite(Number(value)) ? Number(value) : fallback;

export class GameState {
  constructor({ respawnDelayMs = 10000, wipeDelayMs = 3200 } = {}) {
    this.respawnDelayMs = respawnDelayMs;
    this.wipeDelayMs = wipeDelayMs;
    this.checkpoint = 0;
    this.players = new Map();
    this.monsters = new Map([
      ["THE MANNEQUIN", 100],
      ["THE CRAWLER", 140],
      ["THE SECURITY", 220],
      ["THE CUSTOMER", 1800],
      ["THE MANAGER", 3200]
    ]);
    this.scared = new Set();
    this.bossHp = 1000;
    this.bossActive = false;
    this.bossDefeated = false;
    this.wipeAt = 0;
    this.started = false;
  }

  registerPlayer(id, name) {
    const slot = this.players.size;
    this.players.set(id, {
      id,
      name: String(name || "SURVIVOR").slice(0, 16),
      position: [slot ? 1.8 : 0, 0, 8],
      yaw: 0,
      pitch: 0,
      alive: true,
      hp: 100,
      moving: false,
      respawnAt: 0
    });
    return this.snapshot();
  }

  removePlayer(id) {
    this.players.delete(id);
    return this.snapshot();
  }

  updatePosition(id, data) {
    const player = this.players.get(id);
    if (!player || !player.alive || !Array.isArray(data.position) || data.position.length < 3) return null;

    const next = data.position.slice(0, 3).map(value => safeNum(value, NaN));
    if (!next.every(Number.isFinite)) return null;

    const previous = player.position;
    const position = [
      Math.max(-28, Math.min(28, next[0])),
      Math.max(0, Math.min(5.25, next[1])),
      Math.max(-28, Math.min(28, next[2]))
    ];
    player.moving = Math.hypot(position[0] - previous[0], position[1] - previous[1], position[2] - previous[2]) > 0.01;
    player.position = position;
    player.yaw = safeNum(data.yaw);
    player.pitch = Math.max(-1.5, Math.min(1.5, safeNum(data.pitch)));
    return { ...player, position: [...player.position] };
  }

  downPlayer(id, now = Date.now()) {
    const player = this.players.get(id);
    if (!player || !player.alive) return this.snapshot();

    player.alive = false;
    player.hp = 0;
    player.moving = false;
    const hasLivingTeammate = [...this.players.values()].some(item => item.alive);

    if (hasLivingTeammate) {
      player.respawnAt = now + this.respawnDelayMs;
      this.wipeAt = 0;
    } else {
      this.wipeAt = now + this.wipeDelayMs;
      for (const item of this.players.values()) item.respawnAt = this.wipeAt;
    }
    return this.snapshot();
  }

  setCheckpoint(index, playerId = null) {
    if (!Number.isInteger(index) || index < 0 || index >= CHECKPOINTS.length) return this.checkpoint;
    if (playerId) {
      const player = this.players.get(playerId);
      const point = CHECKPOINTS[index];
      if (!player || !player.alive) return this.checkpoint;
      const distance = Math.hypot(
        player.position[0] - point[0],
        player.position[1] - point[1],
        player.position[2] - point[2]
      );
      if (distance > 4.6) return this.checkpoint;
    }
    this.checkpoint = Math.max(this.checkpoint, index);
    return this.checkpoint;
  }

  damageMonster(id, damage) {
    if (!this.monsters.has(id) || !Number.isFinite(damage)) return false;
    this.monsters.set(id, Math.max(0, this.monsters.get(id) - Math.max(0, Math.min(100, damage))));
    return true;
  }

  activateBoss() {
    if (this.bossDefeated) return this.bossSnapshot();
    this.bossActive = true;
    return this.bossSnapshot();
  }

  damageBoss(damage) {
    if (!this.bossActive || this.bossDefeated || !Number.isFinite(damage)) return null;
    this.bossHp = Math.max(0, this.bossHp - Math.max(0, Math.min(100, damage)));
    if (this.bossHp === 0) {
      this.bossDefeated = true;
      this.bossActive = false;
    }
    return this.bossSnapshot();
  }

  bossSnapshot() {
    return { type: "boss:state", hp: this.bossHp, active: this.bossActive, defeated: this.bossDefeated };
  }

  snapshot() {
    return {
      checkpoint: this.checkpoint,
      players: [...this.players.values()].map(player => ({
        ...player,
        position: [...player.position]
      }))
    };
  }

  tick(now = Date.now()) {
    const players = [...this.players.values()];
    if (players.length !== 2) return null;
    const living = players.filter(player => player.alive);

    if (living.length === 0) {
      if (!this.wipeAt) this.wipeAt = now + this.wipeDelayMs;
      if (now < this.wipeAt) return null;
      const checkpoint = CHECKPOINTS[this.checkpoint];
      players.forEach((player, index) => {
        player.alive = true;
        player.hp = 100;
        player.respawnAt = 0;
        player.moving = false;
        player.position = [
          checkpoint[0] + (index ? 1.8 : -1.8),
          checkpoint[1],
          checkpoint[2]
        ];
      });
      this.wipeAt = 0;
      return { type: "wipe", state: this.snapshot() };
    }

    this.wipeAt = 0;
    let changed = false;
    for (const player of players) {
      if (player.alive || !player.respawnAt || now < player.respawnAt) continue;
      const teammate = players.find(item => item.alive);
      if (!teammate) continue;
      const angle = teammate.yaw + Math.PI / 2;
      player.position = [
        teammate.position[0] + Math.cos(angle) * 2.4,
        teammate.position[1],
        teammate.position[2] - Math.sin(angle) * 2.4
      ];
      player.yaw = teammate.yaw;
      player.hp = 100;
      player.alive = true;
      player.moving = false;
      player.respawnAt = 0;
      changed = true;
    }
    return changed ? { type: "respawn", state: this.snapshot() } : null;
  }

  triggerScare(position) {
    if (!this.started || !Array.isArray(position)) return null;
    for (const zone of SCARE_ZONES) {
      if (this.scared.has(zone.id)) continue;
      if (Math.hypot(position[0] - zone.x, position[2] - zone.z) < zone.r) {
        this.scared.add(zone.id);
        return zone.id;
      }
    }
    return null;
  }
}
