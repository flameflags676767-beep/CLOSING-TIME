import * as THREE from "three";

export class Atrium {
  constructor(mall) {
    this.mall = mall;
    this.scene = mall.scene;
    this.floorHeight = 5.2;
    this.elevatorY = 0;
    this.elevatorTargetY = 0;
    this.ride = null;
    this.elapsed = 0;
    this.steps = [];
    this.buildGallery();
    this.buildEscalators();
    this.buildElevator();
  }

  add(geometry, material, position, parent = this.scene) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  beamBetween(a, b, radius, material, parent = this.scene) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const direction = new THREE.Vector3().subVectors(end, start);
    const mesh = this.add(new THREE.CylinderGeometry(radius, radius, direction.length(), 12), material,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], parent);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return mesh;
  }

  buildGallery() {
    const concrete = new THREE.MeshStandardMaterial({ color: 0x424b50, metalness: 0.28, roughness: 0.72 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x182329, metalness: 0.76, roughness: 0.32 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x9ac4cc, metalness: 0.08, roughness: 0.09,
      transmission: 0.36, thickness: 0.22, transparent: true, opacity: 0.48,
      clearcoat: 1, clearcoatRoughness: 0.08
    });
    const lightStrip = new THREE.MeshStandardMaterial({
      color: 0x9fd7d8, emissive: 0x28686a, emissiveIntensity: 1.15,
      metalness: 0.2, roughness: 0.26
    });

    // A rear bridge connects both upper galleries while leaving the central atrium open.
    this.add(new THREE.BoxGeometry(44, 0.48, 7.5), concrete, [0, this.floorHeight - 0.24, -10.7]);
    this.add(new THREE.BoxGeometry(11, 0.48, 25), concrete, [-23.5, this.floorHeight - 0.24, -6.5]);
    this.add(new THREE.BoxGeometry(11, 0.48, 25), concrete, [23.5, this.floorHeight - 0.24, -6.5]);
    this.add(new THREE.BoxGeometry(44, 0.48, 4), concrete, [0, this.floorHeight - 0.24, -22.2]);

    // Exposed steel edge trim and continuous glass balustrades.
    for (const x of [-29, 29]) {
      this.add(new THREE.BoxGeometry(0.16, 0.34, 24), darkMetal, [x, this.floorHeight + 0.16, -6.5]);
      for (let z = -17; z <= 4; z += 3) {
        this.add(new THREE.BoxGeometry(0.055, 1.05, 2.86), glass, [x * 0.985, this.floorHeight + 0.68, z]);
      }
    }
    for (const x of [-15.8, 15.8]) {
      for (let z = -17; z <= -7; z += 2.5) {
        this.add(new THREE.BoxGeometry(0.055, 1.05, 2.38), glass, [x, this.floorHeight + 0.68, z]);
      }
      this.add(new THREE.BoxGeometry(0.12, 0.12, 12), darkMetal, [x, this.floorHeight + 1.23, -12]);
    }
    for (let x = -20; x <= 20; x += 2.5) {
      this.add(new THREE.BoxGeometry(2.35, 0.05, 0.055), glass, [x, this.floorHeight + 0.68, -6.95]);
    }
    this.add(new THREE.BoxGeometry(42, 0.12, 0.12), darkMetal, [0, this.floorHeight + 1.22, -6.95]);

    // Ceiling beams, signs and warm practical lighting make the two levels readable.
    for (let x = -27; x <= 27; x += 9) {
      this.add(new THREE.BoxGeometry(0.24, 4.8, 0.24), darkMetal, [x, 7.6, -10]);
      const strip = this.add(new THREE.BoxGeometry(5.2, 0.045, 0.12), lightStrip, [x, 7.85, -10]);
      strip.castShadow = false;
      const lamp = new THREE.PointLight(0xb7d7d9, 4.2, 13, 2);
      lamp.position.set(x, 7.5, -9);
      this.scene.add(lamp);
    }
    const signMat = new THREE.MeshStandardMaterial({ color: 0x9fc8c8, emissive: 0x1c4547, emissiveIntensity: 1.4 });
    const sign = this.add(new THREE.BoxGeometry(5.2, 0.46, 0.12), signMat, [0, 7.4, -6.45]);
    sign.castShadow = false;
  }

  buildEscalators() {
    const belt = new THREE.MeshStandardMaterial({ color: 0x222a2d, metalness: 0.78, roughness: 0.46 });
    const tread = new THREE.MeshStandardMaterial({ color: 0x687579, metalness: 0.82, roughness: 0.38 });
    const rail = new THREE.MeshPhysicalMaterial({
      color: 0x8bb2b8, metalness: 0.55, roughness: 0.18,
      clearcoat: 1, clearcoatRoughness: 0.12
    });
    const rubber = new THREE.MeshStandardMaterial({ color: 0x111719, metalness: 0.18, roughness: 0.86 });

    const lanes = [
      { x: -4.35, direction: 1, name: "UP" },
      { x: 4.35, direction: -1, name: "DOWN" }
    ];
    this.escalatorLanes = lanes;

    for (const lane of lanes) {
      const ramp = this.add(new THREE.BoxGeometry(2.7, 0.22, 11.5), belt, [lane.x, 2.62, -2.15]);
      ramp.rotation.x = 0.47;
      this.beamBetween([lane.x - 1.45, 0.45, 3.15], [lane.x - 1.45, 5.65, -7.45], 0.11, rubber);
      this.beamBetween([lane.x + 1.45, 0.45, 3.15], [lane.x + 1.45, 5.65, -7.45], 0.11, rubber);
      this.beamBetween([lane.x - 1.43, 1.05, 2.95], [lane.x - 1.43, 5.9, -7.6], 0.055, rail);
      this.beamBetween([lane.x + 1.43, 1.05, 2.95], [lane.x + 1.43, 5.9, -7.6], 0.055, rail);

      for (let i = 0; i < 13; i++) {
        const step = this.add(new THREE.BoxGeometry(2.12, 0.12, 0.46), tread, [lane.x, 0.2, 0]);
        step.rotation.x = 0.47;
        this.steps.push({ mesh: step, lane, phase: i / 13 });
      }
      for (const z of [3.2, -7.5]) {
        this.add(new THREE.BoxGeometry(3.1, 0.2, 1.1), darkMetal, [lane.x, z > 0 ? 0.18 : 5.35, z]);
      }
      const directionPlate = this.add(new THREE.BoxGeometry(0.42, 0.08, 0.42), signMaterial(lane.direction), [lane.x, 0.4, 3.7]);
      directionPlate.castShadow = false;
    }
  }

  buildElevator() {
    const frame = new THREE.MeshStandardMaterial({ color: 0x596b70, metalness: 0.82, roughness: 0.27 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x9bc6cd, metalness: 0.22, roughness: 0.12, transparent: true,
      opacity: 0.28, transmission: 0.48, thickness: 0.35
    });
    const floor = new THREE.MeshStandardMaterial({ color: 0x333e42, metalness: 0.72, roughness: 0.32 });
    const buttonMat = new THREE.MeshStandardMaterial({ color: 0x3eb7b4, emissive: 0x165a5b, emissiveIntensity: 0.9 });

    const x = 23.5;
    const z = 0;
    for (const sx of [-1, 1]) {
      this.add(new THREE.BoxGeometry(0.2, 6.2, 0.2), frame, [x + sx * 1.75, 3.1, z]);
      this.add(new THREE.BoxGeometry(0.08, 5.8, 0.08), frame, [x + sx * 1.55, 3.1, z - 1.55]);
      this.add(new THREE.BoxGeometry(0.08, 5.8, 0.08), frame, [x + sx * 1.55, 3.1, z + 1.55]);
    }
    this.add(new THREE.BoxGeometry(3.5, 0.18, 3.5), frame, [x, 6.25, z]);
    this.add(new THREE.BoxGeometry(3.15, 5.6, 0.08), glass, [x, 3.1, z - 1.55]);
    this.add(new THREE.BoxGeometry(3.15, 5.6, 0.08), glass, [x, 3.1, z + 1.55]);
    this.add(new THREE.BoxGeometry(0.08, 5.6, 3.05), glass, [x - 1.55, 3.1, z]);
    this.add(new THREE.BoxGeometry(0.08, 5.6, 3.05), glass, [x + 1.55, 3.1, z]);

    this.cabin = new THREE.Group();
    this.cabin.position.set(x, 0, z);
    this.scene.add(this.cabin);
    this.add(new THREE.BoxGeometry(2.9, 0.18, 2.9), floor, [0, 0.12, 0], this.cabin);
    this.add(new THREE.BoxGeometry(2.9, 2.6, 0.09), glass, [0, 1.42, -1.42], this.cabin);
    this.add(new THREE.BoxGeometry(0.09, 2.6, 2.75), glass, [-1.42, 1.42, 0], this.cabin);
    this.add(new THREE.BoxGeometry(0.09, 2.6, 2.75), glass, [1.42, 1.42, 0], this.cabin);
    this.add(new THREE.BoxGeometry(1.2, 0.035, 0.035), buttonMat, [0, 2.2, 1.38], this.cabin);

    for (const level of [0, 1]) {
      const y = level * this.floorHeight;
      const panel = this.add(new THREE.BoxGeometry(0.34, 0.58, 0.12), frame, [26, y + 1.25, 1.7]);
      const button = this.add(new THREE.SphereGeometry(0.075, 14, 10), buttonMat, [26, y + 1.25, 1.58]);
      panel.userData.action = "elevator";
      panel.userData.floor = level;
      button.userData.action = "elevator";
      button.userData.floor = level;
      this.mall.interactables.push(panel, button);
      const lamp = new THREE.PointLight(0x76d7d1, 0.8, 2.5, 2);
      lamp.position.set(26, y + 1.25, 1.4);
      this.scene.add(lamp);
    }
    this.elevatorX = x;
    this.elevatorZ = z;
  }

  update(dt) {
    this.elapsed += dt;
    for (const step of this.steps) {
      const lane = step.lane;
      const t = ((step.phase + this.elapsed * 0.16 * lane.direction) % 1 + 1) % 1;
      step.mesh.position.set(lane.x, 0.2 + t * this.floorHeight, 3.0 - t * 10.2);
    }

    if (Math.abs(this.elevatorY - this.elevatorTargetY) > 0.008) {
      const direction = Math.sign(this.elevatorTargetY - this.elevatorY);
      this.elevatorY += direction * Math.min(Math.abs(this.elevatorTargetY - this.elevatorY), dt * 2.8);
      this.cabin.position.y = this.elevatorY;
    }

    if (this.ride?.player?.downed) {
      this.ride.player.inElevator = false;
      this.ride = null;
    }

    if (this.ride) {
      const ride = this.ride;
      if (ride.phase === "call" && Math.abs(this.elevatorY - ride.originY) < 0.04) {
        ride.phase = "ride";
        ride.player.position.set(this.elevatorX, this.elevatorY, this.elevatorZ);
        ride.player.inElevator = true;
        this.elevatorTargetY = ride.destinationY;
      }
      if (ride.phase === "ride") {
        ride.player.position.set(this.elevatorX, this.elevatorY, this.elevatorZ);
        if (Math.abs(this.elevatorY - ride.destinationY) < 0.04) {
          ride.player.position.y = ride.destinationY;
          ride.player.inElevator = false;
          ride.player.verticalVelocity = 0;
          this.mall.game?.notify(ride.destinationY > 0 ? "2층에 도착했습니다." : "1층에 도착했습니다.");
          this.ride = null;
        }
      }
    }
  }

  callElevator(player, callingFloor) {
    if (this.ride || player.inElevator) {
      this.mall.game?.notify("엘리베이터가 이미 운행 중입니다.");
      return false;
    }
    const floor = Number(callingFloor) === 1 ? 1 : 0;
    const originY = floor * this.floorHeight;
    const destinationY = (1 - floor) * this.floorHeight;
    this.ride = { player, originY, destinationY, phase: "call" };
    player.inElevator = true;
    this.elevatorTargetY = originY;
    if (Math.abs(this.elevatorY - originY) < 0.04) {
      this.ride.phase = "ride";
      player.position.set(this.elevatorX, this.elevatorY, this.elevatorZ);
      this.elevatorTargetY = destinationY;
    }
    this.mall.game?.net?.callElevator?.(1 - floor);
    this.mall.game?.notify("엘리베이터가 호출되었습니다.");
    return true;
  }

  syncElevator(destinationFloor) {
    if (this.ride) return;
    const floor = Number(destinationFloor) === 1 ? 1 : 0;
    this.elevatorTargetY = floor * this.floorHeight;
  }

  updatePlayer(player, dt) {
    if (player.inElevator && this.ride?.player === player) {
      player.position.set(this.elevatorX, this.elevatorY, this.elevatorZ);
      return true;
    }
    for (const lane of this.escalatorLanes) {
      if (Math.abs(player.position.x - lane.x) > 1.35 || player.position.z < -7.5 || player.position.z > 3.2) continue;
      const isCorrectEntry = lane.direction > 0 ? player.position.y < this.floorHeight * 0.55 : player.position.y > this.floorHeight * 0.45;
      if (!isCorrectEntry) continue;
      const t = THREE.MathUtils.clamp((3.2 - player.position.z) / 10.7, 0, 1);
      player.position.y = t * this.floorHeight;
      player.verticalVelocity = 0;
      return true;
    }

    if (this.isUpperFloor(player.position.x, player.position.z)) {
      player.position.y = this.floorHeight;
      player.verticalVelocity = 0;
      return true;
    }
    return player.position.y <= 0.001;
  }

  isUpperFloor(x, z) {
    const rearBridge = Math.abs(z + 10.7) <= 3.9 && Math.abs(x) <= 22;
    const rearBalcony = Math.abs(z + 22.2) <= 2.05 && Math.abs(x) <= 22;
    const leftGallery = x >= -29.2 && x <= -17.8 && z >= -19.2 && z <= 5.7;
    const rightGallery = x >= 17.8 && x <= 29.2 && z >= -19.2 && z <= 5.7;
    return rearBridge || rearBalcony || leftGallery || rightGallery;
  }
}

function signMaterial(direction) {
  return new THREE.MeshStandardMaterial({
    color: direction > 0 ? 0x51c4ad : 0xd2a35b,
    emissive: direction > 0 ? 0x16483d : 0x54300e,
    emissiveIntensity: 0.75,
    metalness: 0.2,
    roughness: 0.35
  });
}
