import * as THREE from "three";

export class Interaction {
  constructor(game) {
    this.g = game;
    this.ray = new THREE.Raycaster();
    addEventListener("keydown", event => {
      if (event.code === "KeyE" && !event.repeat) this.use();
    });
  }

  actionRoot(object) {
    while (object && !object.userData?.action) object = object.parent;
    return object || null;
  }

  update() {
    this.ray.setFromCamera(new THREE.Vector2(0, 0), this.g.camera);
    const hit = this.ray.intersectObjects(this.g.mall.interactables, true)[0];
    this.target = hit && hit.distance < 3.2 ? hit.object : null;
    const data = this.actionRoot(this.target)?.userData;
    const labels = {
      checkpoint: "체크포인트",
      shop: "생존자 상점",
      record: "사고 기록",
      facility: "시설 제어 장치",
      boss: "관리자 구역",
      exit: "탈출구",
      elevator: "엘리베이터"
    };
    const prompt = document.querySelector("#prompt");
    if (prompt) prompt.textContent = data?.action
      ? "[E] " + (data.action === "elevator" ? (data.floor === 1 ? "2층에서 1층으로 이동" : "1층에서 2층으로 이동") : labels[data.action])
      : "";
  }

  use() {
    const object = this.actionRoot(this.target);
    if (!object || this.g.player.downed) return false;
    const data = object.userData;
    if (data.action === "checkpoint") {
      this.g.net.activateCheckpoint(data.index);
      this.g.notify("체크포인트 저장");
      return true;
    }
    if (data.action === "shop") {
      this.g.flow.openShop();
      return true;
    }
    if (data.action === "record") return this.g.flow.collectRecord(data.index);
    if (data.action === "facility") return this.g.flow.disableFacility();
    if (data.action === "boss") return this.g.flow.canStartBoss();
    if (data.action === "exit") return this.g.flow.escape();
    if (data.action === "elevator") return this.g.mall.callElevator(this.g.player, data.floor);
    return false;
  }
}
