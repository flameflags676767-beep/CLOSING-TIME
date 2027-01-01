function getStatusElement() {
  return typeof document !== "undefined" ? document.querySelector("#lobbyStatus") : null;
}

export function renderLobby(code, count, players = []) {
  const element = getStatusElement();
  const safeCode = String(code || "------").toUpperCase();
  const safeCount = Math.max(0, Math.min(2, Number(count) || 0));
  if (element) {
    const names = players.map(player => String(player?.name || "SURVIVOR")).slice(0, 2);
    element.textContent = "방 번호 " + safeCode + " · " + safeCount + "/2명" +
      (names.length ? " · " + names.join(" / ") : "");
    element.dataset.state = safeCount === 2 ? "ready" : "waiting";
  }
  return { code: safeCode, count: safeCount, ready: safeCount === 2 };
}

export function setLobbyMessage(message, state = "info") {
  const element = getStatusElement();
  if (!element) return;
  element.textContent = String(message ?? "");
  element.dataset.state = state;
}

export function clearLobby() {
  setLobbyMessage("싱글 플레이 · 서버 연결 없이 바로 시작할 수 있습니다.", "idle");
}
