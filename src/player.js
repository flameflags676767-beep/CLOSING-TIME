import * as THREE from "three";

export class Player {
  constructor(game) {
    this.g = game;
    this.camera = game.camera;
    this.position = new THREE.Vector3(0, 0, 8);
    this.yaw = 0;
    this.pitch = 0;
    this.hp = 100;
    this.stamina = 100;
    this.battery = 100;
    this.ammo = 30;
    this.reserve = 150;
    this.reloading = false;
    this.downed = false;
    this.reportedDown = false;
    this.respawnAt = 0;
    this.flashlight = true;
    this.lastSend = 0;
    this.verticalVelocity = 0;
    this.inElevator = false;
    this.mouseSensitivity = 0.002;
    this.ray = new THREE.Raycaster();
    this.makeRifle();
    this.makeFlashlight();

    addEventListener("mousemove", event => {
      if (document.pointerLockElement === document.body && !this.downed && !this.isTouchDevice()) {
        this.yaw -= event.movementX * this.mouseSensitivity;
        this.pitch = THREE.MathUtils.clamp(this.pitch - event.movementY * this.mouseSensitivity, -1.4, 1.4);
      }
    });
    addEventListener("mousedown", event => {
      if (event.button === 0 && !this.isTouchDevice() && document.pointerLockElement === document.body) this.shoot();
    });
    addEventListener("keydown", event => {
      if (event.code === "KeyR") this.reload();
      if (event.code === "KeyF" && !this.downed) this.toggleLight();
    });
  }

  isTouchDevice() {
    return (navigator.maxTouchPoints || 0) > 0 || matchMedia("(pointer: coarse)").matches;
  }

  makeRifle() {
    const group = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: 0x171b1d, metalness: 0.88, roughness: 0.25 });
    const polymer = new THREE.MeshStandardMaterial({ color: 0x756448, roughness: 0.52 });
    const rubber = new THREE.MeshStandardMaterial({ color: 0x090b0d, roughness: 0.9 });
    const add = (geometry, material, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      group.add(mesh);
    };
    add(new THREE.BoxGeometry(0.13, 0.16, 0.55), metal, 0, 0, 0);
    add(new THREE.CylinderGeometry(0.024, 0.024, 0.68, 16), metal, 0, 0.02, -0.49);
    add(new THREE.BoxGeometry(0.09, 0.24, 0.14), polymer, 0, -0.18, -0.03);
    add(new THREE.BoxGeometry(0.1, 0.28, 0.12), rubber, 0, -0.18, 0.19);
    add(new THREE.BoxGeometry(0.08, 0.08, 0.16), polymer, 0, 0.12, -0.1);
    add(new THREE.BoxGeometry(0.18, 0.035, 0.09), metal, 0, 0.13, -0.12);
    for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.012, 0.022, 0.012), rubber, -0.045 + i * 0.03, 0.19, -0.12);
    group.position.set(0.28, -0.28, -0.56);
    this.camera.add(group);
    this.rifle = group;
  }

  makeFlashlight() {
    this.beam = new THREE.SpotLight(0xd9edff, 42, 24, Math.PI / 7, 0.42, 1.4);
    this.beam.position.set(0, 0, 0);
    this.beam.target.position.set(0, 0, -1);
    this.camera.add(this.beam, this.beam.target);
  }

  lock() {
    if (!this.isTouchDevice()) document.body.requestPointerLock?.();
  }

  update(dt, keys) {
    if (this.downed) return;

    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const direction = new THREE.Vector3();
    if (!this.inElevator) {
      if (keys.KeyW) direction.add(forward);
      if (keys.KeyS) direction.sub(forward);
      if (keys.KeyD) direction.add(right);
      if (keys.KeyA) direction.sub(right);
      if (direction.lengthSq()) direction.normalize();

      const running = (keys.ShiftLeft || keys.ShiftRight) && this.stamina > 0 && direction.lengthSq() > 0;
      this.position.addScaledVector(direction, (running ? 6 : 3.5) * dt);
      this.position.x = THREE.MathUtils.clamp(this.position.x, -28, 28);
      this.position.z = THREE.MathUtils.clamp(this.position.z, -28, 28);
      this.stamina = THREE.MathUtils.clamp(this.stamina + (running ? -24 : 12) * dt, 0, 100);
    }

    const grounded = this.g.mall.updatePlayer(this, dt);
    if (!grounded && !this.inElevator) {
      this.verticalVelocity = Math.max(-14, this.verticalVelocity - 18 * dt);
      this.position.y = Math.max(0, this.position.y + this.verticalVelocity * dt);
      if (this.position.y === 0) this.verticalVelocity = 0;
    }

    this.battery = Math.max(0, this.battery - (this.flashlight ? 0.025 : 0) * dt);
    this.beam.visible = this.flashlight && this.battery > 0;
    this.beam.intensity = this.beam.visible ? 42 : 0;
    this.camera.position.set(this.position.x, this.position.y + 1.65, this.position.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0);
    this.rifle.visible = !this.downed;
    this.rifle.position.y = -0.28 + Math.sin(performance.now() * 0.009) * 0.006 * direction.length();

    this.lastSend += dt;
    if (this.lastSend > 0.075) {
      this.g.net.sendPosition(this.position.toArray(), this.yaw, this.pitch);
      this.lastSend = 0;
    }
    if (this.hp <= 0 && !this.reportedDown) this.goDown();
  }

  shoot() {
    if (this.downed || this.inElevator || this.ammo <= 0 || this.reloading) return;
    this.ammo--;
    this.ray.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const hit = this.ray.intersectObjects([...this.g.monsters.targets, ...this.g.mall.interactables], true)[0];
    if (hit) {
      let object = hit.object;
      while (object && !object.userData.monsterId && !object.userData.action) object = object.parent;
      if (object?.userData.monsterId) this.g.net.damageMonster(object.userData.monsterId, 18);
      else if (object?.userData.action === "boss" && this.g.boss.active) this.g.boss.damage(42);
    }
    this.g.audio.playShot();
  }

  reload() {
    if (this.downed || this.reloading || this.ammo === 30 || !this.reserve) return;
    this.reloading = true;
    setTimeout(() => {
      const amount = Math.min(30 - this.ammo, this.reserve);
      this.ammo += amount;
      this.reserve -= amount;
      this.reloading = false;
    }, 1400);
  }

  toggleLight() {
    this.flashlight = !this.flashlight;
    this.g.notify(this.flashlight ? "손전등 켜짐" : "손전등 꺼짐");
  }

  goDown() {
    if (this.reportedDown) return;
    this.reportedDown = true;
    this.downed = true;
    this.hp = 0;
    this.inElevator = false;
    this.rifle.visible = false;
    this.beam.visible = false;
    this.g.net.playerDown();
    this.g.notify("쓰러졌습니다. 생존 중인 팀원을 관전합니다.");
  }

  applyLife(info) {
    if (!info) return;
    if (info.alive) {
      const position = info.position || [this.position.x, this.position.y, this.position.z];
      this.position.set(position[0], position[1] || 0, position[2]);
      this.hp = 100;
      this.stamina = 100;
      this.downed = false;
      this.reportedDown = false;
      this.respawnAt = 0;
      this.inElevator = false;
      this.verticalVelocity = 0;
      this.rifle.visible = true;
      this.beam.visible = this.flashlight && this.battery > 0;
    } else {
      this.downed = true;
      this.reportedDown = true;
      this.hp = 0;
      this.inElevator = false;
      this.respawnAt = info.respawnAt || 0;
      this.rifle.visible = false;
      this.beam.visible = false;
    }
  }

  respawn(index) {
    const point = this.g.mall.checkpoints[Math.min(index, this.g.mall.checkpoints.length - 1)];
    const [x, y, z] = point.length === 3 ? point : [point[0], 0, point[1]];
    this.position.set(x, y, z);
    this.hp = 100;
    this.stamina = 100;
    this.downed = false;
    this.reportedDown = false;
    this.respawnAt = 0;
    this.inElevator = false;
    this.verticalVelocity = 0;
    this.rifle.visible = true;
  }
}
