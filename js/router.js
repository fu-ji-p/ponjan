const SCREENS = {
  start: "screen-start",
  playerSetup: "screen-player-setup",
  game: "screen-game",
  result: "screen-result",
  history: "screen-history"
};

function navigateTo(screenName, options = {}) {
  Object.values(SCREENS).forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove("active");
  });

  const target = document.getElementById(SCREENS[screenName]);
  if (target) target.classList.add("active");

  setState({ currentScreen: screenName });

  const handlers = {
    start: renderStartScreen,
    playerSetup: () => renderPlayerSetupScreen(options),
    game: renderGameScreen,
    result: () => renderResultScreen(options),
    history: renderHistoryScreen
  };

  if (handlers[screenName]) handlers[screenName]();
}
