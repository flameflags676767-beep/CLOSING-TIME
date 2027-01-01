import * as THREE from "three";
import { Water } from "three/addons/objects/Water.js";
import { Stores } from "./stores.js";
import { Parking } from "./parking.js";
import { Laboratory } from "./laboratory.js";
import { Atrium } from "./atrium.js";

export class Mall {
  constructor(scene) {
    this.scene = scene;
    this.interactables = [];
    this.checkpoints = [
      [0, 8], [0, -14], [18, -12], [-18, -20], [0, -27], [-23.5, 5.2, -12]
    ];
    this.build();
    this.atrium = new Atrium(this);
    new Stores(this);
    new Parking(this);
    new Laboratory(this);
  }

  box(width, height, depth, x, y, z, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    return mesh;
  }

  makeNormalMap() {
    const size = 128;
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = (y * size + x) * 4;
        const ripple = Math.sin(x * 0.18 + y * 0.07) * 16;
        data[index] = 128 + ripple;
        data[index + 1] = 128 + Math.cos(y * 0.16 - x * 0.05) * 16;
        data[index + 2] = 255;
        data[index + 3] = 255;
      }
    }
    const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(5, 5);
    texture.needsUpdate = true;
    return texture;
  }

  build() {
    const normal = this.makeNormalMap();
    const floor = new THREE.MeshStandardMaterial({
      color: 0x555d62, metalness: 0.28, roughness: 0.2,
      normalMap: normal, normalScale: new THREE.Vector2(0.2, 0.2)
    });
    const wall = new THREE.MeshStandardMaterial({ color: 0x252c31, roughness: 0.82 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x9bb8c2, roughness: 0.075, metalness: 0.12,
      transmission: 0.58, thickness: 0.35, transparent: true, opacity: 0.5,
      clearcoat: 1, clearcoatRoughness: 0.08
    });
    const floorTrim = new THREE.MeshStandardMaterial({ color: 0x151d21, metalness: 0.8, roughness: 0.26 });

    this.box(60, 0.5, 60, 0, -0.3, 0, floor);
    for (const x of [-30, 30]) this.box(0.5, 10, 60, x, 5, 0, wall);
    for (const z of [-30, 30]) this.box(60, 10, 0.5, 0, 5, z, wall);
    this.box(60, 0.25, 60, 0, 10, 0, wall);

    for (let x = -24; x <= 24; x += 12) {
      this.box(0.18, 4, 0.18, x, 2, -8, glass);
      this.box(0.18, 4, 0.18, x, 2, 8, glass);
    }
    for (let x = -29; x <= 29; x += 5.8) {
      this.box(5.1, 0.06, 0.08, x, 0.015, -28.8, floorTrim);
    }

    const water = new Water(new THREE.PlaneGeometry(12, 7), {
      textureWidth: 1024,
      textureHeight: 1024,
      waterNormals: normal,
      sunDirection: new THREE.Vector3(-0.8, 0.35, -0.4),
      sunColor: 0xc5e2eb,
      waterColor: 0x203943,
      distortionScale: 3.2,
      fog: true,
      alpha: 0.92,
      size: 1.1
    });
    water.rotation.x = -Math.PI / 2;
    water.position.set(-8, 0.025, 3);
    this.scene.add(water);
    this.water = water;

    // A thin clear-coated wet floor catches the mall lights and the scene environment.
    const wet = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 9),
      new THREE.MeshPhysicalMaterial({
        color: 0x647984, metalness: 0.72, roughness: 0.075,
        clearcoat: 1, clearcoatRoughness: 0.035,
        transparent: true, opacity: 0.34
      })
    );
    wet.rotation.x = -Math.PI / 2;
    wet.position.set(7, 0.008, -10);
    this.scene.add(wet);

    const shop = this.box(2, 2.4, 1, 23, 1.2, 24,
      new THREE.MeshStandardMaterial({ color: 0x9b3939, emissive: 0x250707, roughness: 0.55 }));
    shop.userData.action = "shop";
    this.interactables.push(shop);

    this.checkpoints.forEach((point, index) => {
      const x = point[0];
      const y = point.length === 3 ? point[1] : 0;
      const z = point.length === 3 ? point[2] : point[1];
      const beacon = this.box(0.65, 1.4, 0.65, x, y + 0.7, z,
        new THREE.MeshStandardMaterial({
          color: 0x35c8bd, emissive: 0x075b56, emissiveIntensity: 0.65,
          metalness: 0.35, roughness: 0.3
        }));
      beacon.userData = { action: "checkpoint", index };
      this.interactables.push(beacon);
    });

    const marker = (action, index, x, y, z, color) => {
      const object = this.box(0.8, 1.45, 0.8, x, y + 0.72, z,
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.18 }));
      object.userData = { action, index };
      this.interactables.push(object);
      return object;
    };
    [[-22, -20], [-11, -24], [0, -8], [12, -20], [22, -8]].forEach((p, i) =>
      marker("record", i, p[0], 0, p[1], 0xd5a84c));
    marker("facility", 0, 0, 0, -26, 0x58a9bf);

    const exit = marker("exit", 0, -23, 0, 25, 0x3a8a70);
    exit.geometry = new THREE.BoxGeometry(2, 2.2, 0.5);
    const boss = marker("boss", 0, 0, 0, -24, 0x8e2029);
    boss.geometry = new THREE.BoxGeometry(1, 2, 1);
  }

  update(dt) {
    this.atrium?.update(dt);
  }

  updatePlayer(player, dt) {
    const grounded = this.atrium?.updatePlayer(player, dt) || player.position.y <= 0.001;
    if (grounded) {
      player.position.y = Math.max(0, player.position.y);
      player.verticalVelocity = 0;
      return true;
    }
    return false;
  }

  callElevator(player, callingFloor) {
    return this.atrium?.callElevator(player, callingFloor) || false;
  }

  syncElevator(floor) {
    this.atrium?.syncElevator(floor);
  }
}
