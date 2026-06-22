function renderGameScreen(lastRound) {
  const game = getState().currentGame;
  if (!game) return;

  const dealer = game.players[game.dealerIndex];
  document.getElementById("game-round-info").textContent =
    `ラウンド: ${game.roundHistory.length + 1} | 親: ${dealer.name}`;

  renderScoreBoard(game, lastRound);
  renderRoundHistory(game);
}

function renderScoreBoard(game, lastRound) {
  const sorted = getSortedPlayers(game.players);
  const tbody = document.getElementById("score-tbody");
  tbody.innerHTML = "";

  sorted.forEach((p, rank) => {
    const tr = document.createElement("tr");
    tr.className = p.isDealer ? "dealer-row" : "";

    let deltaHtml = "";
    if (lastRound && lastRound.winnerId !== null) {
      const deltas = computeLastDeltas(game, lastRound);
      const delta = deltas[p.id];
      if (delta !== 0) {
        const sign = delta > 0 ? "+" : "";
        const cls = delta > 0 ? "anim-plus" : "anim-minus";
        deltaHtml = `<span class="chip-delta ${cls}">${sign}${delta}</span>`;
      }
    }

    const medalMap = ["🥇", "🥈", "🥉", ""];
    tr.innerHTML = `
      <td>${medalMap[rank] || (rank + 1) + "位"}</td>
      <td>${p.isDealer ? "👑 " : ""}${p.name}</td>
      <td class="chip-cell">${p.chips} pt${deltaHtml}</td>
    `;
    tbody.appendChild(tr);
  });
}

function computeLastDeltas(game, lastRound) {
  const deltas = {};
  game.players.forEach(p => deltas[p.id] = 0);
  if (!lastRound || lastRound.winnerId === null) return deltas;

  const prevChips = {};
  // Reconstruct previous chips by reversing the last round's effect
  // We stored the round, so we recalculate what deltas were applied
  const { totalPoints, winType, winnerId, payerId } = lastRound;

  if (winType === "draw") {
    game.players.forEach(p => {
      if (p.id !== winnerId) deltas[p.id] = -totalPoints;
    });
    deltas[winnerId] = totalPoints * (game.playerCount - 1);
  } else {
    deltas[payerId] = -totalPoints;
    deltas[winnerId] = totalPoints;
  }

  return deltas;
}

function renderRoundHistory(game) {
  const list = document.getElementById("round-history-list");
  list.innerHTML = "";

  const rounds = [...game.roundHistory].reverse();
  rounds.forEach(r => {
    const li = document.createElement("li");
    if (r.winType === "draw_round") {
      li.textContent = `${r.roundNumber}R: 流局`;
    } else {
      const winner = game.players[r.winnerId];
      const yaku = YAKU_LIST.find(y => y.id === r.yakuId);
      const sign = r.totalPoints > 0 ? "+" : "";
      const bonusNote = r.bonuses && r.bonuses.length > 0
        ? ` (+ボーナス${r.bonuses.length * 50}pt)` : "";
      li.textContent = `${r.roundNumber}R: ${winner.name} ${yaku?.name || ""} ${sign}${r.totalPoints}pt${bonusNote}`;
    }
    li.className = "history-item fade-in";
    list.appendChild(li);
  });
}

function initGameScreen() {
  document.getElementById("btn-win-entry").addEventListener("click", openWinEntryModal);

  document.getElementById("btn-draw-round").addEventListener("click", () => {
    const game = getState().currentGame;
    if (!game) return;
    let updated = applyDraw(game);
    setState({ currentGame: updated });
    saveCurrentGame(updated);
    renderGameScreen(null);
  });

  document.getElementById("btn-undo").addEventListener("click", () => {
    showConfirm("一手前に戻しますか？", () => {
      const game = getState().currentGame;
      if (!game || game.roundHistory.length === 0) return;
      const updated = undoLastRound(game);
      setState({ currentGame: updated });
      saveCurrentGame(updated);
      renderGameScreen(null);
    });
  });

  document.getElementById("btn-end-game").addEventListener("click", () => {
    showConfirm("ゲームを終了しますか？", () => {
      const game = getState().currentGame;
      if (!game) return;
      const finished = { ...game, status: "finished" };
      saveCurrentGame(finished);
      saveToHistory(finished);
      clearCurrentGame();
      setState({ currentGame: finished });
      navigateTo("result");
    });
  });

  document.getElementById("btn-toggle-history").addEventListener("click", () => {
    const panel = document.getElementById("history-panel");
    panel.classList.toggle("collapsed");
    document.getElementById("btn-toggle-history").textContent =
      panel.classList.contains("collapsed") ? "ラウンド履歴 ▶" : "ラウンド履歴 ▼";
  });

  // Win entry modal win-type change
  document.querySelectorAll("input[name='win-type']").forEach(el => {
    el.addEventListener("change", updatePayerVisibility);
  });
}
