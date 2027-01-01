export class TouchControls {
  constructor(game) {
    this.g = game;
    this.root = document.querySelector("#touchControls");
    this.pad = document.querySelector("#movePad");
    this.knob = document.querySelector("#moveKnob");
    this.look = document.querySelector("#lookZone");
    if (!this.root || !this.pad) return;
    this.root.hidden = false;
    this.bindMove();
    this.bindLook();
    this.bindButton("#touchFire", () => game.player.shoot());
    this.bindButton("#touchReload", () => game.player.reload());
    this.bindButton("#touchLight", () => game.player.toggleLight());
    this.bindButton("#touchUse", () => game.interaction.use());
    this.bindHold("#touchRun", "ShiftLeft");
  }

  bindMove() {
    let pointerId = null;
    this.pad.addEventListener("pointerdown", event => {
      pointerId = event.pointerId;
      this.pad.setPointerCapture(pointerId);
      this.move(event);
    });
    this.pad.addEventListener("pointermove", event => {
      if (event.pointerId === pointerId) this.move(event);
    });
    const end = event => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      for (const key of ["KeyW", "KeyA", "KeyS", "KeyD"]) this.g.keys[key] = false;
      this.knob.style.transform = "translate(-50%,-50%)";
    };
    this.pad.addEventListener("pointerup", end);
    this.pad.addEventListener("pointercancel", end);
  }

  move(event) {
    const rect = this.pad.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const limit = rect.width * 0.34;
    const length = Math.hypot(dx, dy) || 1;
    const x = dx / length * Math.min(limit, length);
    const y = dy / length * Math.min(limit, length);
    const nx = x / limit;
    const ny = y / limit;
    this.knob.style.transform = "translate(calc(-50% + " + x + "px),calc(-50% + " + y + "px))";
    this.g.keys.KeyW = ny < -0.22;
    this.g.keys.KeyS = ny > 0.22;
    this.g.keys.KeyA = nx < -0.22;
    this.g.keys.KeyD = nx > 0.22;
  }

  bindLook() {
    let pointerId = null;
    let x = 0;
    let y = 0;
    this.look?.addEventListener("pointerdown", event => {
      if (event.target.closest("button") || event.target.closest("#movePad")) return;
      pointerId = event.pointerId;
      x = event.clientX;
      y = event.clientY;
      this.look.setPointerCapture(pointerId);
    });
    this.look?.addEventListener("pointermove", event => {
      if (event.pointerId !== pointerId) return;
      this.g.player.yaw -= (event.clientX - x) * 0.006;
      this.g.player.pitch = Math.max(-1.35, Math.min(1.35,
        this.g.player.pitch - (event.clientY - y) * 0.006));
      x = event.clientX;
      y = event.clientY;
    });
    const end = event => { if (event.pointerId === pointerId) pointerId = null; };
    this.look?.addEventListener("pointerup", end);
    this.look?.addEventListener("pointercancel", end);
  }

  bindButton(selector, callback) {
    document.querySelector(selector)?.addEventListener("pointerdown", event => {
      event.preventDefault();
      event.stopPropagation();
      callback();
    });
  }

  bindHold(selector, key) {
    const button = document.querySelector(selector);
    if (!button) return;
    const on = event => {
      event.preventDefault();
      this.g.keys[key] = true;
    };
    const off = () => { this.g.keys[key] = false; };
    button.addEventListener("pointerdown", on);
    button.addEventListener("pointerup", off);
    button.addEventListener("pointercancel", off);
    button.addEventListener("pointerleave", off);
  }
}
