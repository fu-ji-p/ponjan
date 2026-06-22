function renderHistoryScreen() {
  const history = loadGameHistory();
  const container = document.getElementById("history-list");
  container.innerHTML = "";

  if (history.length === 0) {
    container.innerHTML = '<p class="empty-msg">まだゲーム履歴がありません</p>';
    return;
  }

  history.forEach((game, idx) => {
    const sorted = getSortedPlayers(game.players);
    const date = new Date(game.updatedAt).toLocaleDateString("ja-JP", {
      month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit"
    });
    const div = document.createElement("div");
    div.className = "history-card";
    div.innerHTML = `
      <div class="history-card-header">${date} — ${game.roundHistory.length}ラウンド</div>
      <ol class="history-card-ranks">
        ${sorted.map((p, i) => `<li>🥇🥈🥉🏅`.split("")[i] + " " + p.name + " " + p.chips + "pt").join("")}
      </ol>
    `;
    container.appendChild(div);
  });
}

function initHistoryScreen() {
  document.getElementById("btn-history-back").addEventListener("click", () => {
    navigateTo("start");
  });
}
