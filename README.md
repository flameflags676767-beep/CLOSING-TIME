# CLOSING TIME: AFTER HOURS

Three.js / Vite browser client with a Node.js / Socket.IO two-player room server.

## Requirements
- Node.js 20+
- npm 10+

## Run locally
Terminal 1: `npm install` then `npm run server`
Terminal 2: `npm run dev`
Open `http://localhost:5173` in two browser windows. The server listens on port 3001. Share the six-character room code with the second player.

## Folder structure
- `src/`: game entry, player, multiplayer, monster AI, boss, inventory, shop, interaction, audio, endings
- `world/`: mall, stores, parking, laboratory
- `monsters/`: mannequin, crawler, security, customer, manager profiles
- `ui/`: menu, HUD, lobby, shop UI, settings
- `server/`: server, room manager, authoritative game state

## Controls
WASD move · mouse look · Shift sprint · E interact · F flashlight toggle · left mouse fire · R reload · Esc releases pointer lock.

## Honest implementation status
This repository is a playable development foundation, not a finished production game. The current client builds a procedural mall slice, first-person rifle, basic monster chase behavior, checkpoint props and two-player room-code flow. The server enforces two-player room capacity and handles basic movement relay, checkpoint and monster health events. Advanced remote-player rendering, authoritative AI simulation, shared wipe/revive flow, full boss combat, jump-scare event scheduling, high-end screen-space reflections, full inventory/shop screens, account persistence, anti-cheat, mobile controls and full integration tests remain unfinished. The water material is glossy/transmissive but does not yet provide true real-time planar reflections. Generated monster meshes are placeholders for later high-detail authored models.

For public multiplayer, deploy the Node server and set `VITE_SERVER_URL` to its public Socket.IO URL before building. Configure `CLIENT_ORIGIN` and `PORT` in production.