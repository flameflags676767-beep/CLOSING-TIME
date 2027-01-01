const DEFAULTS = {
  quality: "high",
  sensitivity: 0.002,
  masterVolume: 0.8,
  subtitles: true,
  cameraShake: true,
  invertY: false
};

function readSaved() {
  try {
    if (typeof localStorage === "undefined") return {};
    return JSON.parse(localStorage.getItem("closing-time-settings") || "{}");
  } catch {
    return {};
  }
}

export const SETTINGS = { ...DEFAULTS, ...readSaved() };
export const QUALITY_PRESETS = Object.freeze({
  low: Object.freeze({ pixelRatio: 1, shadows: false, shadowMapSize: 512 }),
  medium: Object.freeze({ pixelRatio: 1.35, shadows: true, shadowMapSize: 1024 }),
  high: Object.freeze({ pixelRatio: 1.7, shadows: true, shadowMapSize: 2048 })
});

function save() {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem("closing-time-settings", JSON.stringify(SETTINGS));
  } catch {
    // Current-session settings remain available when storage is blocked.
  }
}

export function setQuality(value) {
  SETTINGS.quality = Object.hasOwn(QUALITY_PRESETS, value) ? value : DEFAULTS.quality;
  save();
  return SETTINGS.quality;
}

export function setSetting(key, value) {
  if (!Object.hasOwn(DEFAULTS, key) || key === "quality") return false;
  if (key === "sensitivity") SETTINGS[key] = Math.min(0.01, Math.max(0.0002, Number(value) || DEFAULTS[key]));
  else if (key === "masterVolume") SETTINGS[key] = Math.min(1, Math.max(0, Number(value) || 0));
  else SETTINGS[key] = Boolean(value);
  save();
  return true;
}

export function applySettings(game) {
  if (!game?.renderer) return false;
  const preset = QUALITY_PRESETS[SETTINGS.quality] || QUALITY_PRESETS.high;
  game.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.pixelRatio));
  game.renderer.shadowMap.enabled = preset.shadows;
  game.renderer.shadowMap.type = 2;
  if (game.player) game.player.mouseSensitivity = SETTINGS.sensitivity;
  if (game.audio && typeof game.audio.setVolume === "function") game.audio.setVolume(SETTINGS.masterVolume);
  return true;
}

export function bindSettings(root = typeof document !== "undefined" ? document : null) {
  if (!root?.querySelectorAll) return () => {};
  const onChange = event => {
    const control = event.target.closest?.("[data-setting]");
    if (!control) return;
    const value = control.type === "checkbox" ? control.checked : control.value;
    if (control.dataset.setting === "quality") setQuality(value);
    else setSetting(control.dataset.setting, value);
  };
  root.addEventListener("change", onChange);
  return () => root.removeEventListener("change", onChange);
}
