import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Player } from "./player.js";
import { Mall } from "../world/mall.js";
import { MonsterAI } from "./monsterAI.js";
import { Inventory } from "./inventory.js";
import { AudioSystem } from "./audio.js";
import { Interaction } from "./interaction.js";
import { BossSystem } from "./bossSystem.js";
import { Jumpscare } from "./jumpscare.js";
import { GameFlow } from "./gameFlow.js";
import { TouchControls } from "./touchControls.js";

export class Game {
  constructor(net) {
    this.net = net;
    this.net.attach?.(this);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090f16);
    this.scene.fog = new THREE.FogExp2(0x101820, 0.018);
    this.camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 220);
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    document.body.append(this.renderer.domElement);

    // A neutral probe gives glass, wet tile and brushed metal a believable environment reflection.
    this.environmentGenerator = new THREE.PMREMGenerator(this.renderer);
    const interior = new RoomEnvironment();
    this.scene.environment = this.environmentGenerator.fromScene(interior, 0.04).texture;
    interior.clear?.();
    this.clock = new THREE.Clock();

    this.player = new Player(this);
    this.mall = new Mall(this.scene);
    this.mall.game = this;
    this.monsters = new MonsterAI(this);
    this.inventory = new Inventory();
    this.audio = new AudioSystem();
    this.boss = new BossSystem(this);
    this.flow = new GameFlow(this);
    this.interaction = new Interaction(this);
    this.jumpscare = new Jumpscare(this);
    this.checkpoint = 0;
    this.keys = {};
    this.touchControls = new TouchControls(this);
    this.remotePlayers = new Map();

    addEventListener("keydown", event => { this.keys[event.code] = true; });
    addEventListener("keyup", event => { this.keys[event.code] = false; });
    addEventListener("resize", () => {
      this.camera.aspect = innerWidth / innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(innerWidth, innerHeight);
    });

    this.scene.add(new THREE.HemisphereLight(0xb9c8d2, 0x171b20, 1.3));
    const keyLight = new THREE.DirectionalLight(0xcbd9e5, 1.7);
    keyLight.position.set(-12, 25, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 90;
    this.scene.add(keyLight);

    this.net.onCheckpoint(index => {
      this.checkpoint = index;
      this.notify("체크포인트 저장");
    });
    this.net.onEvent(event => this.handleEvent(event));
    this.net.onRemote(state => this.updateRemote(state));
    this.net.onLife(state => this.applyLife(state));
  }

  start() {
    this.player.lock();
    this.loop();
  }

  loop = () => {
    requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.04);
    this.mall.update(dt);
    this.player.update(dt, this.keys);
    this.monsters.update(dt);
    this.interaction.update();
    this.boss.update(dt);
    this.jumpscare.update(dt);
    if (this.mall.water?.material?.uniforms?.time) {
      this.mall.water.material.uniforms.time.value += dt;
    }
    this.updateRemotePlayers(dt);
    this.renderer.render(this.scene, this.camera);
    this.updateHUD();
  };

  updateHUD() {
    const player = this.player;
    for (const [id, value] of [
      ["hp", "체력 " + Math.ceil(player.hp)],
      ["stamina", "스태미나 " + Math.ceil(player.stamina)],
      ["ammo", player.ammo + " / " + player.reserve],
      ["battery", "배터리 " + Math.ceil(player.battery) + "%"]
    ]) {
      const element = document.querySelector("#" + id);
      if (element) element.textContent = value;
    }
    const banner = document.querySelector("#spectateBanner");
    if (banner) {
      banner.hidden = !player.downed;
      if (player.downed) {
        const left = player.respawnAt ? Math.max(0, Math.ceil((player.respawnAt - Date.now()) / 1000)) : 0;
        banner.textContent = left
          ? "관전 중 · " + left + "초 후 생존자 근처에서 자동 부활"
          : "관전 중 · 팀원이 쓰러졌습니다. 마지막 체크포인트 재시작 대기 중";
      }
    }
  }

  notify(message) {
    const element = document.querySelector("#toast");
    if (!element) return;
    element.textContent = message;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { element.textContent = ""; }, 2600);
  }

  makeRemote(id) {
    const root = new THREE.Group();
    const uniform = new THREE.MeshStandardMaterial({ color: 0x46565b, roughness: 0.86 });
    const armor = new THREE.MeshStandardMaterial({ color: 0x1b2429, metalness: 0.35, roughness: 0.56 });
    const skin = new THREE.MeshStandardMaterial({ color: 0x8b9189, roughness: 0.78 });
    const add = (geometry, material, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
      return mesh;
    };
    const torso = add(new THREE.CapsuleGeometry(0.28, 0.66, 5, 10), uniform, 0, 1.08, 0);
    torso.scale.set(1.1, 1, 0.78);
    add(new THREE.SphereGeometry(0.19, 16, 12), skin, 0, 1.68, 0);
    add(new THREE.BoxGeometry(0.44, 0.12, 0.33), armor, 0, 1.24, -0.15);
    const arms = [];
    const legs = [];
    for (const side of [-1, 1]) {
      const arm = add(new THREE.CapsuleGeometry(0.08, 0.5, 4, 8), uniform, side * 0.36, 1.08, 0);
      arms.push(arm);
      add(new THREE.BoxGeometry(0.16, 0.2, 0.18), armor, side * 0.36, 0.78, 0);
      const leg = add(new THREE.CapsuleGeometry(0.105, 0.62, 4, 8), armor, side * 0.14, 0.38, 0);
      legs.push(leg);
      add(new THREE.BoxGeometry(0.18, 0.12, 0.3), armor, side * 0.14, 0.08, -0.04);
    }
    this.scene.add(root);
    return {
      id, root, target: new THREE.Vector3(), yaw: 0, alive: true,
      legs, arms, previous: new THREE.Vector3(), gait: 0, moving: false
    };
  }

  updateRemote(state) {
    if (!state || state.id === this.net.id) return;
    let remote = this.remotePlayers.get(state.id);
    if (!remote) {
      remote = this.makeRemote(state.id);
      this.remotePlayers.set(state.id, remote);
    }
    if (Array.isArray(state.position)) remote.target.set(
      Number(state.position[0]) || 0,
      Number(state.position[1]) || 0,
      Number(state.position[2]) || 0
    );
    remote.yaw = Number(state.yaw) || 0;
    remote.alive = state.alive !== false;
    remote.root.visible = remote.alive;
  }

  updateRemotePlayers(dt) {
    for (const remote of this.remotePlayers.values()) {
      const before = remote.root.position.clone();
      remote.root.position.lerp(remote.target, Math.min(1, dt * 12));
      const distance = before.distanceTo(remote.root.position);
      remote.moving = distance > 0.0015;
      if (remote.moving) remote.gait += dt * 10;
      remote.root.rotation.y = remote.yaw;
      remote.legs.forEach((limb, index) => {
        limb.rotation.x = remote.moving ? Math.sin(remote.gait + index * Math.PI) * 0.52 : 0;
      });
      remote.arms.forEach((limb, index) => {
        limb.rotation.x = remote.moving ? Math.sin(remote.gait + index * Math.PI + Math.PI) * 0.32 : 0;
      });
    }

    if (this.player.downed) {
      const teammate = [...this.remotePlayers.values()].find(remote => remote.alive);
      if (teammate) {
        const offset = new THREE.Vector3(0, 2.35, 4.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), teammate.yaw);
        const cameraPosition = teammate.root.position.clone().add(offset);
        this.camera.position.lerp(cameraPosition, Math.min(1, dt * 5));
        this.camera.lookAt(teammate.root.position.clone().add(new THREE.Vector3(0, 1.2, 0)));
      }
    }
  }

  applyLife(state) {
    if (!state?.players) return;
    this.checkpoint = state.checkpoint ?? this.checkpoint;
    const mine = state.players.find(player => player.id === this.net.id);
    if (mine) {
      const wasDown = this.player.downed;
      this.player.applyLife(mine);
      if (wasDown && mine.alive) this.notify("팀원 근처에서 부활했습니다.");
    }
    for (const player of state.players) {
      if (player.id !== this.net.id) this.updateRemote(player);
    }
  }

  handleEvent(event) {
    if (event.type === "wipe") this.notify("두 생존자가 마지막 체크포인트에서 재시작했습니다.");
    if (event.type === "jumpscare") this.jumpscare.trigger(event.zone);
    if (event.type === "revived") this.notify("팀원이 생존자 근처에서 부활했습니다.");
    if (event.type === "start") this.notify("문이 잠겼습니다. 쇼핑몰을 탐색하세요.");
    if (event.type === "boss:state") this.boss.applyState(event);
    if (event.type === "elevator:state" && event.by !== this.net.id) this.mall.syncElevator(event.floor);
    if (event.type === "monster:damage") {
      const monster = this.monsters.list.find(item => item.name === event.id);
      if (monster && !monster.dead) {
        monster.hp = Math.max(0, Number(event.hp) || 0);
        if (monster.hp === 0) {
          monster.dead = true;
          monster.root.visible = false;
          this.flow.monsterDefeated(event.id);
        }
      }
    }
  }
}
