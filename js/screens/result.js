function renderResultScreen(options = {}) {
  const game = getState().currentGame;
  if (!game) return;

  const sorted = getSortedPlayers(game.players);
  const medals = ["🥇", "🥈", "🥉", ""];
  const rankList = document.getElementById("result-rank-list");
  rankList.innerHTML = "";

  sorted.forEach((p, i) => {
    const li = document.createElement("li");
    li.className = "result-rank-item";
    li.innerHTML = `
      <span class="result-medal">${medals[i] || (i + 1) + "位"}</span>
      <span class="result-name">${p.name}</span>
      <span class="result-chips">${p.chips} pt</span>
    `;
    rankList.appendChild(li);
  });

  // Round summary
  const roundList = document.getElementById("result-round-list");
  roundList.innerHTML = "";
  game.roundHistory.forEach(r => {
    const li = document.createElement("li");
    if (r.winType === "draw_round") {
      li.textContent = `${r.roundNumber}R: 流局`;
    } else {
      const winner = game.players[r.winnerId];
      const yaku = YAKU_LIST.find(y => y.id === r.yakuId);
      li.textContent = `${r.roundNumber}R: ${winner.name} — ${yaku?.name || ""} +${r.totalPoints}pt`;
    }
    roundList.appendChild(li);
  });
}

function initResultScreen() {
  document.getElementById("btn-home").addEventListener("click", () => {
    setState({ currentGame: null });
    navigateTo("start");
  });

  document.getElementById("btn-play-again").addEventListener("click", () => {
    const game = getState().currentGame;
    const names = game ? game.players.map(p => p.name) : [];
    navigateTo("playerSetup", { prefillNames: names });

    // Pre-fill player names
    if (names.length > 0) {
      setTimeout(() => {
        names.forEach((name, i) => {
          const input = document.getElementById(`player-name-${i}`);
          if (input) input.value = name;
        });
        setupPlayerCount = names.length;
        highlightPlayerCount();
        updatePlayerInputs();
        updateDealerOptions();
      }, 50);
    }
  });
}
