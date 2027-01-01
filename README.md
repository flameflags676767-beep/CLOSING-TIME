# CLOSING TIME: AFTER HOURS

A Three.js / Vite survival-horror game with offline solo play and optional two-player Socket.IO co-op.

## Run locally

Node.js 20+ is recommended.

\`\`\`bash
npm install
npm run dev
\`\`\`

For online co-op, start the multiplayer server in a second terminal:

\`\`\`bash
npm run server
\`\`\`

Open \`http://localhost:5173\`.

## Game modes

- **Solo:** starts immediately without a Socket.IO connection. Local checkpoints, jumpscares, monster damage and downed recovery work offline.
- **2-player co-op:** choose Co-op, create a room and share its six-character code. Your friend enters the code; when both players are in the room, the host starts the session.
- **Shared survival:** the server synchronizes player positions, the shared boss health, checkpoint progress, downed states and revive events.
- **Revive rules:** when one player is down, that player spectates the living teammate and returns near them after the revive timer. If both players are down, both restart together at the latest activated checkpoint.

For public co-op, deploy the Node server and set \`VITE_SERVER_URL\` to its public Socket.IO URL before building. Set \`CLIENT_ORIGIN\` on the server to the deployed client origin.

## Controls

Desktop: WASD move · Mouse look · Shift sprint · E interact · F flashlight · Left mouse fire · R reload.

Mobile: left virtual joystick move · drag the right side to look · on-screen run, flashlight, reload, fire and interact buttons.

## Mall exploration

- Two-level atrium with an upper gallery and glass guardrails.
- Two visible escalators with animated treads. The left lane carries survivors upward; the right lane carries them down.
- A rideable elevator connects floor 1 and floor 2. Elevator motion is reflected to the other co-op client.
- The indoor pool uses Three.js Water with animated normal distortion and a reflection pass. Wet tile, glass, brushed metal and rail materials use roughness, clearcoat, transmission and a neutral room environment for more convincing highlights.
- Storefront scare zones trigger a short creature reveal, lighting flash and audio sting as players explore.

## Gameplay loop

- Collect five incident records around the mall; each record grants 25 credits.
- Activate the research facility control after collecting at least three records.
- Enter the manager area, defeat THE MANAGER, then use the marked exit. Collecting all five records before disabling the facility unlocks TRUE END; escaping with fewer records gives NORMAL END.
- Defeating each basic monster grants credits. Use the survivor shop to purchase supplies.
- Checkpoints are shared in co-op. One downed player can watch the remaining survivor; the server revives them nearby. A team wipe returns both players to the selected checkpoint.

## Tests and build

\`\`\`bash
npm test
npm run build
\`\`\`

GitHub Actions runs automated game-state, multiplayer integration, solo-session and production-build checks.

## Current implementation status

This is a playable development build, not a finished commercial release. The mall and monsters use procedural Three.js geometry and materials; the game has desktop and mobile controls, a two-floor traversal loop, room-code co-op, remote player animation, synchronized boss health, downed spectating and checkpoint recovery. Final scanned character/architecture assets, fully server-authoritative monster AI and combat, additional floor content, accessibility options and real-world two-device latency verification remain future work.
