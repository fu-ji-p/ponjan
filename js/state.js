const AppState = {
  currentGame: null,
  currentScreen: "start"
};

function setState(updates) {
  Object.assign(AppState, updates);
}

function getState() {
  return AppState;
}
