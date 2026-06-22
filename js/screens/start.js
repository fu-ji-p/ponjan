function renderStartScreen() {
  const saved = loadCurrentGame();
  const hasActiveGame = saved && saved.status === "playing";

  const resumeBtn = document.getElementById("btn-resume");
  if (resumeBtn) {
    resumeBtn.style.display = hasActiveGame ? "block" : "none";
  }
}

function initStartScreen() {
  document.getElementById("btn-new-game").addEventListener("click", () => {
    const saved = loadCurrentGame();
    if (saved && saved.status === "playing") {
      showConfirm(
        "進行中のゲームがあります。新しいゲームを始めますか？",
        () => navigateTo("playerSetup")
      );
    } else {
      navigateTo("playerSetup");
    }
  });

  document.getElementById("btn-resume").addEventListener("click", () => {
    const saved = loadCurrentGame();
    if (saved) {
      setState({ currentGame: saved });
      navigateTo("game");
    }
  });

  document.getElementById("btn-history").addEventListener("click", () => {
    navigateTo("history");
  });
}
