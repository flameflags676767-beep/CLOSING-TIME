import { io } from "socket.io-client";

export class Lobby {
  constructor() {
    this.socket = io(import.meta.env.VITE_SERVER_URL || "http://localhost:3001", {
      reconnection: true,
      reconnectionAttempts: 8
    });
    this.listeners = [];
    this.eventListeners = [];
    this.socket.on("room:update", room => this.emit({
      message: "방 " + room.code + " · " + room.players.length + "/2명",
      canStart: room.players.length === 2 && room.host === this.socket.id,
      code: room.code,
      players: room.players
    }));
    this.socket.on("game:event", event => this.eventListeners.forEach(callback => callback(event)));
    this.socket.on("game:checkpoint", index => this.checkpoint?.(index));
    this.socket.on("player:state", state => this.remote?.(state));
    this.socket.on("game:life", state => this.life?.(state));
    this.socket.on("connect_error", () => this.emit({
      message: "서버 연결 실패: npm run server 실행을 확인하세요.",
      canStart: false
    }));
  }

  get id() { return this.socket.id; }
  onUpdate(callback) { this.listeners.push(callback); }
  emit(state) { this.listeners.forEach(callback => callback(state)); }

  request(event, data = {}) {
    return new Promise((resolve, reject) => {
      this.socket.timeout(8000).emit(event, data, (error, response) => {
        if (error) return reject(new Error("서버 응답 시간 초과 · 연결 상태를 확인하세요."));
        if (!response?.ok) return reject(new Error(response?.error || "요청 실패"));
        resolve(response);
      });
    });
  }

  create(name) { return this.request("room:create", { name }); }
  join(code, name) {
    if (!code) return Promise.reject(new Error("방 번호를 입력하세요."));
    return this.request("room:join", { code, name });
  }
  start() { return this.request("room:start", {}); }

  sendPosition(position, yaw, pitch = 0) {
    this.socket.emit("player:move", { position, yaw, pitch });
  }
  damageMonster(id, damage) { this.socket.emit("monster:damage", { id, damage }); }
  activateBoss() { this.socket.emit("boss:activate"); }
  damageBoss(damage) { this.socket.emit("boss:damage", { damage }); }
  playerDown() { this.socket.emit("player:down"); }
  activateCheckpoint(index) { this.socket.emit("checkpoint:activate", index); }
  callElevator(floor) { this.socket.emit("elevator:call", { floor }); }

  onCheckpoint(callback) { this.checkpoint = callback; }
  onEvent(callback) { this.eventListeners.push(callback); }
  onRemote(callback) { this.remote = callback; }
  onLife(callback) { this.life = callback; }
  disconnect() { this.socket.disconnect(); }
}
