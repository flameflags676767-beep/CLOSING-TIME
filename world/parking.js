import * as THREE from "three";

export class Parking {
  constructor(mall) {
    this.mall = mall;
    this.scene = mall.scene;
    this.materials = {
      asphalt: new THREE.MeshStandardMaterial({ color: 0x171e23, roughness: 0.94 }),
      line: new THREE.MeshStandardMaterial({ color: 0xd8d5c8, roughness: 0.8 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x090c0f, roughness: 0.92 }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0x172b34, roughness: 0.16, metalness: 0.25, transparent: true, opacity: 0.78 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0x77848a, metalness: 0.82, roughness: 0.25 })
    };
    this.build();
  }

  add(geometry, material, position, parent = this.scene) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  build() {
    const apron = this.add(new THREE.PlaneGeometry(36, 18), this.materials.asphalt, [0, 0.012, 18]);
    apron.rotation.x = -Math.PI / 2;
    for (let i = -2; i <= 2; i++) {
      this.add(new THREE.BoxGeometry(0.09, 0.018, 7.2), this.materials.line, [i * 5.4, 0.035, 18]);
    }
    const colors = [0x46535a, 0x77716a, 0x263d48, 0x6d3936, 0x8a8c80];
    [-10.8, -5.4, 0, 5.4, 10.8].forEach((x, i) => this.buildCar(x, 17.2, colors[i], i));

    for (let i = -1; i <= 1; i++) {
      this.add(new THREE.BoxGeometry(0.42, 3.8, 0.42), new THREE.MeshStandardMaterial({ color: 0x343d42, roughness: 0.85 }), [i * 16, 1.9, 25]);
      this.add(new THREE.BoxGeometry(0.44, 0.25, 0.44), new THREE.MeshStandardMaterial({ color: 0xc18a3b, emissive: 0x3d1c04 }), [i * 16, 2.2, 25]);
    }
    const lamp = new THREE.PointLight(0xd5e2e7, 18, 24, 2);
    lamp.position.set(0, 5.2, 18);
    this.scene.add(lamp);
  }

  buildCar(x, z, color, index) {
    const car = new THREE.Group();
    const paint = new THREE.MeshStandardMaterial({ color, metalness: 0.62, roughness: 0.31 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x11171a, metalness: 0.35, roughness: 0.55 });
    const lamp = new THREE.MeshStandardMaterial({ color: 0xe2d7b9, emissive: 0x3b3020, roughness: 0.24 });
    const rearLamp = new THREE.MeshStandardMaterial({ color: 0x8d2925, emissive: 0x340706 });
    this.add(new THREE.BoxGeometry(2.05, 0.58, 4.05), paint, [0, 0.66, 0], car);
    this.add(new THREE.BoxGeometry(1.72, 0.72, 1.9), this.materials.glass, [0, 1.22, -0.18], car);
    this.add(new THREE.BoxGeometry(2.08, 0.2, 0.78), paint, [0, 0.82, -1.62], car);
    this.add(new THREE.BoxGeometry(2.08, 0.2, 0.62), paint, [0, 0.82, 1.7], car);
    this.add(new THREE.BoxGeometry(1.65, 0.12, 0.08), trim, [0, 0.48, -2.04], car);
    for (const side of [-1, 1]) {
      for (const axle of [-1.28, 1.28]) {
        const wheel = this.add(new THREE.CylinderGeometry(0.38, 0.38, 0.2, 20), this.materials.rubber, [side * 1.02, 0.42, axle], car);
        wheel.rotation.z = Math.PI / 2;
        const hub = this.add(new THREE.CylinderGeometry(0.16, 0.16, 0.215, 16), this.materials.chrome, [side * 1.02, 0.42, axle], car);
        hub.rotation.z = Math.PI / 2;
      }
      this.add(new THREE.BoxGeometry(0.34, 0.16, 0.08), lamp, [side * 0.72, 0.78, -2.04], car);
      this.add(new THREE.BoxGeometry(0.34, 0.16, 0.08), rearLamp, [side * 0.72, 0.78, 2.04], car);
      this.add(new THREE.BoxGeometry(0.07, 0.22, 0.1), trim, [side * 1.04, 1.14, -0.1], car);
    }
    car.position.set(x, 0, z + (index % 2) * 0.7);
    car.rotation.y = index % 2 ? 0.035 : -0.025;
    this.scene.add(car);
    return car;
  }
}
