# CLOSING TIME: AFTER HOURS

Three.js / Vite browser game client with a Node.js / Socket.IO two-player cooperative server.

## Requirements
- Node.js 20+
- npm 10+

## Run locally
Terminal 1:
```bash
npm install
npm run server
```
Terminal 2:
```bash
npm run dev
```
Open `http://localhost:5173` in two browser windows. Create a room in the first window, share its six-character code, join from the second window, and let the host start the session.

## Build and tests
```bash
npm test
npm run build
```
A GitHub Actions workflow runs tests and a production Vite build on pushes and pull requests to `main`.

## Multiplayer life cycle
- The server tracks each player's last position and alive/downed state.
- A downed player spectates the living teammate from a third-person follow camera.
- When a teammate is still alive, the downed player automatically respawns after 10 seconds, offset a short distance from that teammate.
- If both players are downed, the server waits 3.2 seconds and respawns both at the latest shared checkpoint.
- Checkpoint progress and room-wide jumpscare triggers are managed by the Socket.IO server.

## Rendering
- Three.js ACES tone mapping and PCF soft shadows.
- Physical materials for glass and wet surfaces.
- A planar-reflection Water shader with a generated normal map for puddle water.
- Store-zone jumpscares are triggered once per zone per game session and synchronized to both clients.

## Controls
WASD move · mouse look · Shift sprint · E interact · F flashlight · left mouse fire · R reload.

## Current status and limitations
This is an actively developed playable foundation, not a finished commercial game. The build/test workflow provides a reproducible browser bundle check, but a successful CI build and two-machine latency test must be observed on GitHub Actions and a deployed server before claiming full verification. The remote player is rendered as a procedural humanoid proxy. Monster AI and damage remain only partially server-authoritative; full hit validation, complete animation sets, advanced account persistence, mobile controls, all eight finished mall zones, and polished boss/endings remain future work. The Water shader provides a real planar reflection pass for its water surface; it is not a general-purpose screen-space reflection solution for every floor and window.

## Public multiplayer deployment
Deploy the Node server and set `VITE_SERVER_URL` to its public Socket.IO URL before running the client build. Configure `CLIENT_ORIGIN` and `PORT` on the server. HTTPS hosting should be used for public play.