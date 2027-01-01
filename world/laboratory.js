import * as THREE from "three";

export class Laboratory {
  constructor(mall) {
    this.mall = mall;
    this.scene = mall.scene;
    this.group = new THREE.Group();
    this.group.name = "RESTRICTED RESEARCH LAB";
    this.build();
    this.scene.add(this.group);
  }

  add(geometry, material, position, parent = this.group) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  build() {
    const floor = new THREE.MeshStandardMaterial({ color: 0x202a2e, metalness: 0.42, roughness: 0.5 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x65757a, metalness: 0.78, roughness: 0.3 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x11191d, metalness: 0.45, roughness: 0.72 });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x7dbac1, transmission: 0.72, roughness: 0.08, thickness: 0.55, transparent: true, opacity: 0.48 });
    const warning = new THREE.MeshStandardMaterial({ color: 0xb37a31, emissive: 0x4c2106, roughness: 0.6 });

    this.add(new THREE.BoxGeometry(24, 0.16, 12), floor, [0, 0.04, -25]);
    for (let x = -11; x <= 11; x += 2.2) {
      this.add(new THREE.BoxGeometry(1.2, 0.025, 0.16), warning, [x, 0.14, -19.35]);
      this.add(new THREE.BoxGeometry(1.2, 0.025, 0.16), warning, [x, 0.14, -30.65]);
    }

    for (let i = 0; i < 3; i++) {
      const pod = new THREE.Group();
      const x = -8 + i * 8;
      this.add(new THREE.CylinderGeometry(0.76, 0.76, 2.5, 24, 1, true), glass, [0, 1.52, 0], pod);
      this.add(new THREE.CylinderGeometry(0.82, 0.82, 0.12, 24), steel, [0, 0.28, 0], pod);
      this.add(new THREE.CylinderGeometry(0.82, 0.82, 0.12, 24), steel, [0, 2.76, 0], pod);
      this.add(new THREE.TorusGeometry(0.79, 0.055, 8, 32), warning, [0, 0.39, 0], pod);
      const specimen = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x42575b, roughness: 0.9 });
      this.add(new THREE.CapsuleGeometry(0.22, 0.72, 5, 10), bodyMat, [0, 1.38, 0], specimen);
      this.add(new THREE.SphereGeometry(0.19, 16, 12), bodyMat, [0, 1.98, 0], specimen);
      specimen.position.set(0, 0, 0);
      pod.add(specimen);
      pod.position.set(x, 0, -25);
      this.group.add(pod);
      const glow = new THREE.PointLight(i === 1 ? 0xb84b47 : 0x54aab4, 2.2, 5, 2);
      glow.position.set(x, 1.6, -24.2);
      this.group.add(glow);
    }

    for (let side = -1; side <= 1; side += 2) {
      this.add(new THREE.BoxGeometry(1.6, 3.2, 0.85), dark, [side * 10.5, 1.7, -25]);
      for (let shelf = 0; shelf < 4; shelf++) {
        this.add(new THREE.BoxGeometry(1.68, 0.06, 0.9), steel, [side * 10.5, 0.55 + shelf * 0.78, -25]);
        const status = new THREE.MeshStandardMaterial({ color: shelf % 2 ? 0x48afb2 : 0xc24c3f, emissive: shelf % 2 ? 0x123e40 : 0x48120d });
        this.add(new THREE.BoxGeometry(0.12, 0.12, 0.05), status, [side * 10.5, 0.75 + shelf * 0.78, -24.53]);
      }
    }

    for (let x = -8; x <= 8; x += 4) {
      const pipe = this.add(new THREE.CylinderGeometry(0.08, 0.08, 20, 12), steel, [x, 3.35, -25]);
      pipe.rotation.z = Math.PI / 2;
    }
    const red = new THREE.PointLight(0xff4b39, 2.6, 18, 2);
    red.position.set(0, 4.5, -25);
    this.group.add(red);
  }
}
