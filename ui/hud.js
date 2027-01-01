const find = selector => typeof document !== "undefined" ? document.querySelector(selector) : null;

export function setObjective(text) {
  const element = find("#objective");
  if (element) element.textContent = String(text ?? "");
}

export function setVitals({ hp, stamina, ammo, reserve, battery } = {}) {
  const values = {
    "#hp": hp == null ? null : "체력 " + Math.ceil(hp),
    "#stamina": stamina == null ? null : "스태미나 " + Math.ceil(stamina),
    "#ammo": ammo == null ? null : ammo + " / " + (reserve ?? 0),
    "#battery": battery == null ? null : "배터리 " + Math.ceil(battery) + "%"
  };
  for (const [selector, value] of Object.entries(values)) {
    const element = find(selector);
    if (element && value !== null) element.textContent = value;
  }
}

export function showBoss(visible, name = "THE MANAGER") {
  const panel = find("#boss");
  if (panel) {
    panel.hidden = !visible;
    if (panel.firstChild?.nodeType === 3) panel.firstChild.textContent = name + " ";
  }
}

export function setPrompt(text) {
  const element = find("#prompt");
  if (element) element.textContent = String(text ?? "");
}

export function showToast(message, duration = 2400) {
  const element = find("#toast");
  if (!element) return;
  element.textContent = String(message ?? "");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { element.textContent = ""; }, Math.max(250, duration));
}
