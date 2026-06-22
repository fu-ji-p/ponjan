let setupPlayerCount = 4;

function renderPlayerSetupScreen(options = {}) {
  updatePlayerInputs();
  updateDealerOptions();
  highlightPlayerCount();
}

function highlightPlayerCount() {
  document.querySelectorAll(".btn-player-count").forEach(btn => {
    btn.classList.toggle("selected", parseInt(btn.dataset.count) === setupPlayerCount);
  });
}

function updatePlayerInputs() {
  for (let i = 0; i < 4; i++) {
    const row = document.getElementById(`player-row-${i}`);
    if (row) row.style.display = i < setupPlayerCount ? "flex" : "none";
  }
}

function updateDealerOptions() {
  const container = document.getElementById("dealer-options");
  if (!container) return;
  container.innerHTML = "";
  for (let i = 0; i < setupPlayerCount; i++) {
    const nameInput = document.getElementById(`player-name-${i}`);
    const name = nameInput?.value.trim() || `プレイヤー${i + 1}`;
    const label = document.createElement("label");
    label.className = "dealer-option";
    label.innerHTML = `
      <input type="radio" name="first-dealer" value="${i}" ${i === 0 ? "checked" : ""}>
      <span>座席${["①","②","③","④"][i]} ${name}</span>
    `;
    container.appendChild(label);
  }
}

function initPlayerSetupScreen() {
  document.querySelectorAll(".btn-player-count").forEach(btn => {
    btn.addEventListener("click", () => {
      setupPlayerCount = parseInt(btn.dataset.count);
      highlightPlayerCount();
      updatePlayerInputs();
      updateDealerOptions();
    });
  });

  for (let i = 0; i < 4; i++) {
    const input = document.getElementById(`player-name-${i}`);
    if (input) input.addEventListener("input", updateDealerOptions);
  }

  document.getElementById("btn-start-game").addEventListener("click", () => {
    const names = [];
    const seen = new Set();
    let hasDupe = false;

    for (let i = 0; i < setupPlayerCount; i++) {
      const raw = document.getElementById(`player-name-${i}`)?.value.trim() || "";
      const name = raw.length > 0 ? raw.slice(0, 8) : `プレイヤー${i + 1}`;
      if (seen.has(name)) hasDupe = true;
      seen.add(name);
      names.push(name);
    }

    if (hasDupe) {
      const proceed = confirm("同じ名前のプレイヤーがいます。このまま始めますか？");
      if (!proceed) return;
    }

    const firstDealerRadio = document.querySelector("input[name='first-dealer']:checked");
    const firstDealerIndex = firstDealerRadio ? parseInt(firstDealerRadio.value) : 0;

    const game = createNewGame(names, firstDealerIndex);
    game._firstDealerIndex = firstDealerIndex;
    setState({ currentGame: game });
    saveCurrentGame(game);
    navigateTo("game");
  });

  document.getElementById("btn-back-to-start").addEventListener("click", () => {
    navigateTo("start");
  });
}
