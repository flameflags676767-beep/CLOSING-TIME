# CLOSING TIME: AFTER HOURS

A Three.js / Vite survival-horror game with offline solo play and optional two-player Socket.IO co-op.

## Run locally
Node.js 20+ is recommended.

```bash
npm install
npm run dev
```

For online co-op, start the multiplayer server in a second terminal:

```bash
npm run server
```

Open `http://localhost:5173`.

## Game modes
- **Solo:** launches immediately without creating a Socket.IO connection. Solo checkpoints, local jumpscares, local monster damage and local downed recovery work without the multiplayer server.
- **2-player co-op:** choose Co-op, create a room and share its six-character code. Your friend enters the code; once both players are in the room, the host can start the session.

For public co-op, deploy the Node server and set `VITE_SERVER_URL` to its public Socket.IO URL before building. Set `CLIENT_ORIGIN` on the server to the deployed client origin.

## Controls
WASD move · Mouse look · Shift sprint · E interact · F flashlight · Left mouse fire · R reload.

## Visual menu update
The start screen now has a cinematic GRAND VANTOR incident-report layout, responsive mode cards, survivor callsign, distinct solo/co-op panels, lobby status and control legend. The mall/building atmosphere is drawn with CSS layers and does not require an external image asset.

## Tests and build
```bash
npm test
npm run build
```
GitHub Actions runs automated game-state, multiplayer integration, solo-session and production-build checks.

## Gameplay loop\n- Collect five incident records around the mall; each record grants 25 credits.\n- Activate the research facility control after collecting at least three records.\n- Enter the manager area, defeat THE MANAGER, then use the marked exit. Collecting all five records before disabling the facility unlocks TRUE END; escaping with fewer records gives NORMAL END.\n- Defeating each basic monster grants 20 credits. The survivor shop sells a medkit, flashlight battery pack and reserve ammunition. Press E near marked terminals and the shop; aim and fire at the manager during the boss encounter.\n\n## Current implementation status
This is a developing playable foundation, not a finished commercial release. The current game has procedural mall geometry, a first-person rifle, a basic monster AI loop, room-code co-op, remote humanoid proxies, checkpoint/revive flow, a synchronized jumpscare trigger, and a planar Water shader. Final high-detail scanned models, complete eight-zone level art, full character animation, fully server-authoritative AI/combat, full boss/endings, inventory/shop presentation, mobile touch controls, persistent accounts and real-world two-device latency verification remain further work.