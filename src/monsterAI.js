import * as THREE from "three";

export class MonsterAI {
  constructor(game) {
    this.g = game;
    this.targets = [];
    this.list = [];
    this.spawn("THE MANNEQUIN", 3, -8, 0x777b78, 1.9, 100, 1.35);
    this.spawn("THE CRAWLER", -12, -16, 0x443b3b, 0.82, 140, 2.7);
    this.spawn("THE SECURITY", 13, 4, 0x252b32, 2.05, 220, 1.55);
  }

  material(color, roughness = 0.82, metalness = 0) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }

  addMesh(root, geometry, material, position, rotation = null) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }

  buildMannequin(root, base) {
    const porcelain = this.material(0xaaa99e, 0.42);
    const joint = this.material(0x34383a, 0.74, 0.12);
    const shadow = this.material(0x171a1b, 0.9);
    const legs = [];
    const arms = [];

    this.addMesh(root, new THREE.CapsuleGeometry(0.25, 0.72, 6, 12), porcelain, [0, 1.05, 0]);
    this.addMesh(root, new THREE.SphereGeometry(0.205, 18, 14), porcelain, [0, 1.68, 0]);
    this.addMesh(root, new THREE.CylinderGeometry(0.075, 0.085, 0.16, 12), joint, [0, 1.43, 0]);
    this.addMesh(root, new THREE.BoxGeometry(0.28, 0.055, 0.035), shadow, [0, 1.69, -0.184]);

    for (const side of [-1, 1]) {
      this.addMesh(root, new THREE.SphereGeometry(0.085, 12, 10), joint, [side * 0.16, 0.69, 0]);
      const leg = this.addMesh(root, new THREE.CapsuleGeometry(0.095, 0.62, 4, 8), porcelain, [side * 0.15, 0.36, 0]);
      legs.push(leg);
      this.addMesh(root, new THREE.BoxGeometry(0.18, 0.1, 0.3), joint, [side * 0.15, 0.08, -0.035]);

      this.addMesh(root, new THREE.SphereGeometry(0.105, 12, 10), joint, [side * 0.34, 1.31, 0]);
      const arm = this.addMesh(root, new THREE.CapsuleGeometry(0.075, 0.48, 4, 8), porcelain, [side * 0.39, 1.06, 0]);
      arms.push(arm);
      this.addMesh(root, new THREE.SphereGeometry(0.075, 12, 10), porcelain, [side * 0.42, 0.78, 0.02]);
    }
    return { legs, arms };
  }

  buildCrawler(root) {
    const hide = this.material(0x353331, 0.94);
    const plates = this.material(0x171b1c, 0.82, 0.08);
    const eyes = new THREE.MeshStandardMaterial({ color: 0x9d3e34, emissive: 0x55110d, roughness: 0.34 });
    const legs = [];

    const torso = this.addMesh(root, new THREE.CapsuleGeometry(0.31, 0.68, 5, 10), hide, [0, 0.58, 0]);
    torso.rotation.x = Math.PI / 2;
    torso.scale.set(1.05, 1.12, 0.82);
    this.addMesh(root, new THREE.SphereGeometry(0.27, 16, 12), hide, [0, 0.58, -0.56]);
    this.addMesh(root, new THREE.SphereGeometry(0.18, 14, 10), plates, [0, 0.58, 0.56]);
    this.addMesh(root, new THREE.BoxGeometry(0.25, 0.12, 0.16), plates, [0, 0.48, 0.68]);

    for (const side of [-1, 1]) {
      for (let pair = 0; pair < 3; pair++) {
        const z = -0.36 + pair * 0.37;
        const hip = this.addMesh(root, new THREE.SphereGeometry(0.105, 12, 10), plates, [side * 0.27, 0.57, z]);
        const upper = this.addMesh(root, new THREE.CapsuleGeometry(0.075, 0.38, 4, 7), hide, [side * 0.48, 0.43, z + side * 0.07]);
        upper.rotation.z = side * 0.78;
        upper.rotation.x = pair === 1 ? 0 : (pair - 1) * 0.26;
        const lower = this.addMesh(root, new THREE.CapsuleGeometry(0.05, 0.3, 4, 7), plates, [side * 0.67, 0.19, z + side * 0.13]);
        lower.rotation.z = -side * 0.28;
        legs.push(upper, lower, hip);
      }
    }
    for (const side of [-1, 1]) {
      this.addMesh(root, new THREE.SphereGeometry(0.045, 10, 8), eyes, [side * 0.105, 0.68, 0.68]);
    }
    return { legs, arms: [] };
  }

  buildSecurity(root) {
    const uniform = this.material(0x303b42, 0.74, 0.12);
    const armor = this.material(0x141b20, 0.5, 0.38);
    const visor = new THREE.MeshStandardMaterial({ color: 0x7e3430, emissive: 0x40100d, metalness: 0.25, roughness: 0.24 });
    const boots = this.material(0x0d1114, 0.92);
    const legs = [];
    const arms = [];

    this.addMesh(root, new THREE.BoxGeometry(0.62, 0.74, 0.34), uniform, [0, 1.13, 0]);
    this.addMesh(root, new THREE.BoxGeometry(0.4, 0.36, 0.17), armor, [0, 1.18, -0.22]);
    this.addMesh(root, new THREE.SphereGeometry(0.22, 16, 12), armor, [0, 1.72, 0]);
    this.addMesh(root, new THREE.BoxGeometry(0.34, 0.11, 0.055), visor, [0, 1.73, -0.205]);
    this.addMesh(root, new THREE.BoxGeometry(0.48, 0.1, 0.39), armor, [0, 1.89, 0.015]);

    for (const side of [-1, 1]) {
      this.addMesh(root, new THREE.SphereGeometry(0.17, 12, 10), armor, [side * 0.39, 1.39, 0]);
      const arm = this.addMesh(root, new THREE.CapsuleGeometry(0.095, 0.48, 4, 8), uniform, [side * 0.42, 1.12, 0]);
      arms.push(arm);
      this.addMesh(root, new THREE.BoxGeometry(0.16, 0.18, 0.17), armor, [side * 0.43, 0.83, -0.015]);
      const leg = this.addMesh(root, new THREE.CapsuleGeometry(0.115, 0.58, 4, 8), uniform, [side * 0.16, 0.4, 0]);
      legs.push(leg);
      this.addMesh(root, new THREE.BoxGeometry(0.2, 0.14, 0.32), boots, [side * 0.16, 0.08, -0.045]);
    }
    return { legs, arms };
  }

  spawn(name, x, z, color, height, hp, speed) {
    const root = new THREE.Group();
    root.name = name;
    let rig;

    if (name === "THE CRAWLER") {
      rig = this.buildCrawler(root);
    } else if (name === "THE SECURITY") {
      rig = this.buildSecurity(root);
    } else {
      rig = this.buildMannequin(root, color);
    }

    root.position.set(x, 0, z);
    root.traverse(object => {
      if (!object.isMesh) return;
      object.castShadow = true;
      object.receiveShadow = true;
      object.userData.monsterId = name;
    });
    this.g.scene.add(root);
    this.targets.push(root);
    this.list.push({
      name, root, hp, maxHp: hp, speed, phase: Math.random() * 5,
      dead: false, legs: rig.legs, arms: rig.arms
    });
  }

  damage(id, amount) {
    const monster = this.list.find(item => item.name === id);
    if (!monster || monster.dead) return false;
    monster.hp = Math.max(0, monster.hp - Math.max(0, Number(amount) || 0));
    if (monster.hp === 0) {
      monster.dead = true;
      monster.root.visible = false;
      this.g.flow?.monsterDefeated(id);
    }
    return true;
  }

  update(dt) {
    for (const monster of this.list) {
      if (monster.dead) continue;
      const time = performance.now() * 0.006 + monster.phase;
      monster.legs.forEach((limb, index) => {
        limb.rotation.x += Math.sin(time + index * Math.PI) * 0.002;
      });
      monster.arms.forEach((limb, index) => {
        limb.rotation.x = Math.sin(time + index * Math.PI + Math.PI) * 0.22;
      });

      const playerPosition = this.g.player.position;
      const distance = monster.root.position.distanceTo(playerPosition);
      if (distance < 11) {
        const direction = new THREE.Vector3(
          playerPosition.x - monster.root.position.x,
          0,
          playerPosition.z - monster.root.position.z
        ).normalize();
        monster.root.position.addScaledVector(direction, monster.speed * dt);
        monster.root.rotation.y = Math.atan2(direction.x, direction.z);
        if (distance < 1.35 && !this.g.player.downed) {
          this.g.player.hp = Math.max(0, this.g.player.hp - 12 * dt);
        }
      } else {
        monster.root.position.x += Math.sin(performance.now() * 0.0003 + monster.phase) * dt * 0.25;
      }
    }
  }
}
