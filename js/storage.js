const STORAGE_KEYS = {
  CURRENT_GAME: "ponjan_current_game",
  GAME_HISTORY: "ponjan_game_history",
  SETTINGS: "ponjan_settings"
};

function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("Storage save failed:", e);
    showToast("データの保存に失敗しました。ストレージを確認してください。");
  }
}

function loadFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error("Storage load failed:", e);
    return null;
  }
}

function removeFromStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.error("Storage remove failed:", e);
  }
}

function saveCurrentGame(gameData) {
  saveToStorage(STORAGE_KEYS.CURRENT_GAME, gameData);
}

function loadCurrentGame() {
  return loadFromStorage(STORAGE_KEYS.CURRENT_GAME);
}

function clearCurrentGame() {
  removeFromStorage(STORAGE_KEYS.CURRENT_GAME);
}

function saveToHistory(gameData) {
  let history = loadFromStorage(STORAGE_KEYS.GAME_HISTORY) || [];
  history.unshift(gameData);
  if (history.length > 20) history = history.slice(0, 20);
  saveToStorage(STORAGE_KEYS.GAME_HISTORY, history);
}

function loadGameHistory() {
  return loadFromStorage(STORAGE_KEYS.GAME_HISTORY) || [];
}
