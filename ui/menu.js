const byId = id => typeof document !== "undefined" ? document.getElementById(id) : null;

export function showMenu() {
  const menu = byId("menu");
  const hud = byId("hud");
  if (menu) menu.hidden = false;
  if (hud) hud.hidden = true;
  const controls = byId("touchControls");
  if (controls) controls.hidden = true;
  if (typeof document !== "undefined" && document.pointerLockElement) document.exitPointerLock?.();
}

export function hideMenu() {
  const menu = byId("menu");
  const hud = byId("hud");
  if (menu) menu.hidden = true;
  if (hud) hud.hidden = false;
}

export function setMenuStatus(message, isError = false) {
  const status = byId("lobbyStatus");
  if (!status) return;
  status.textContent = String(message ?? "");
  status.dataset.state = isError ? "error" : "normal";
}
