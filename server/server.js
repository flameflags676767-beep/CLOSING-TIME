import express from "express";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { Server } from "socket.io";
import { RoomManager } from "./rooms.js";
import { GameState } from "./gameState.js";

export function createGameServer({
  corsOrigin = "*",
  tickMs = 250,
  respawnDelayMs = 10000,
  wipeDelayMs = 3200
} = {}) {
  const app = express();
  app.get("/health", (_, response) => response.json({
    ok: true,
    service: "closing-time",
    time: Date.now()
  }));

  const http = createServer(app);
  const io = new Server(http, { cors: { origin: corsOrigin } });
  const rooms = new RoomManager();
  const games = new Map();

  io.on("connection", socket => {
    socket.on("room:create", (data, callback = () => {}) => {
      if (rooms.bySocket(socket.id)) return callback({ ok: false, error: "이미 방에 참가했습니다." });
      const room = rooms.create(socket.id, data?.name);
      socket.join(room.code);
      const game = new GameState({ respawnDelayMs, wipeDelayMs });
      game.registerPlayer(socket.id, data?.name);
      games.set(room.code, game);
      callback({ ok: true, code: room.code });
      io.to(room.code).emit("room:update", room);
    });

    socket.on("room:join", (data, callback = () => {}) => {
      const result = rooms.join(socket.id, data?.code, data?.name);
      if (!result.ok) return callback(result);
      socket.join(result.room.code);
      games.get(result.room.code)?.registerPlayer(socket.id, data?.name);
      callback({ ok: true, code: result.room.code });
      io.to(result.room.code).emit("room:update", result.room);
      io.to(result.room.code).emit("game:life", games.get(result.room.code).snapshot());
    });

    socket.on("room:start", (_, callback = () => {}) => {
      const room = rooms.bySocket(socket.id);
      if (!room || room.players.length !== 2) {
        return callback({ ok: false, error: "두 명이 모두 참가해야 시작할 수 있습니다." });
      }
      if (room.host !== socket.id) return callback({ ok: false, error: "방장만 시작할 수 있습니다." });
      room.started = true;
      const game = games.get(room.code);
      game.started = true;
      io.to(room.code).emit("game:event", { type: "start" });
      io.to(room.code).emit("game:life", game.snapshot());
      callback({ ok: true });
    });

    socket.on("player:move", data => {
      const room = rooms.bySocket(socket.id);
      if (!room || !room.started) return;
      const game = games.get(room.code);
      const state = game?.updatePosition(socket.id, data || {});
      if (!state) return;
      io.to(room.code).emit("player:state", state);
      const scare = game.triggerScare(state.position);
      if (scare) io.to(room.code).emit("game:event", { type: "jumpscare", zone: scare });
    });

    socket.on("player:down", () => {
      const room = rooms.bySocket(socket.id);
      if (!room || !room.started) return;
      const game = games.get(room.code);
      io.to(room.code).emit("game:life", game.downPlayer(socket.id));
    });

    socket.on("monster:damage", data => {
      const room = rooms.bySocket(socket.id);
      if (!room || !room.started) return;
      const game = games.get(room.code);
      if (game?.damageMonster(data?.id, data?.damage)) {
        io.to(room.code).emit("game:event", {
          type: "monster:damage",
          id: data.id,
          hp: game.monsters.get(data.id)
        });
      }
    });

    socket.on("boss:activate", () => {
      const room = rooms.bySocket(socket.id);
      if (!room || !room.started) return;
      const state = games.get(room.code)?.activateBoss();
      if (state) io.to(room.code).emit("game:event", state);
    });

    socket.on("boss:damage", data => {
      const room = rooms.bySocket(socket.id);
      if (!room || !room.started) return;
      const state = games.get(room.code)?.damageBoss(Number(data?.damage));
      if (state) io.to(room.code).emit("game:event", state);
    });

    socket.on("checkpoint:activate", index => {
      const room = rooms.bySocket(socket.id);
      if (!room || !room.started) return;
      const game = games.get(room.code);
      const checkpoint = game.setCheckpoint(Number(index), socket.id);
      if (checkpoint >= 0) io.to(room.code).emit("game:checkpoint", checkpoint);
    });

    socket.on("elevator:call", data => {
      const room = rooms.bySocket(socket.id);
      if (!room || !room.started) return;
      const game = games.get(room.code);
      const player = game?.players.get(socket.id);
      const floor = Number(data?.floor);
      if (!player?.alive || ![0, 1].includes(floor)) return;
      const nearElevator = Math.hypot(player.position[0] - 23.5, player.position[2]) < 5.5;
      const sourceFloor = 1 - floor;
      const floorMatches = Math.abs(player.position[1] - (sourceFloor * 5.2)) < 1.8;
      if (!nearElevator || !floorMatches) return;
      io.to(room.code).emit("game:event", {
        type: "elevator:state",
        floor,
        by: socket.id
      });
    });

    socket.on("disconnect", () => {
      const previousRoom = rooms.bySocket(socket.id);
      const code = previousRoom?.code;
      const room = rooms.leave(socket.id);
      const game = code ? games.get(code) : null;
      game?.removePlayer(socket.id);
      if (room) {
        io.to(room.code).emit("room:update", room);
        io.to(room.code).emit("game:life", game?.snapshot());
      } else if (code) {
        games.delete(code);
      }
    });
  });

  const ticker = setInterval(() => {
    for (const [code, game] of games) {
      if (!game.started) continue;
      const event = game.tick();
      if (!event) continue;
      io.to(code).emit("game:life", event.state);
      io.to(code).emit("game:event", {
        type: event.type === "wipe" ? "wipe" : "revived",
        checkpoint: event.state.checkpoint
      });
    }
  }, tickMs);
  ticker.unref?.();

  return {
    app, http, io, rooms, games,
    listen(port = 0) {
      return new Promise(resolve => http.listen(port, () => resolve(http.address().port)));
    },
    close() {
      clearInterval(ticker);
      return new Promise(resolve => io.close(() => resolve()));
    }
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createGameServer({ corsOrigin: process.env.CLIENT_ORIGIN?.split(",") || "*" });
  const port = Number(process.env.PORT || 3001);
  server.http.listen(port, () => console.log("CLOSING TIME server on " + port));
}
