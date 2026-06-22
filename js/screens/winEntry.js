function openWinEntryModal() {
  const game = getState().currentGame;
  if (!game) return;

  const modal = document.getElementById("modal-win-entry");
  modal.classList.add("active");

  renderWinnerOptions(game);
  renderYakuList(game);
  renderPayerOptions(game);
  updatePreview();

  document.getElementById("modal-cancel").onclick = closeWinEntryModal;
  document.getElementById("modal-confirm").onclick = confirmWinEntry;

  document.querySelectorAll("input[name='winner'], input[name='yaku'], input[name='win-type']").forEach(el => {
    el.addEventListener("change", () => {
      updatePayerVisibility();
      updatePreview();
    });
  });

  document.querySelectorAll(".bonus-check").forEach(el => {
    el.addEventListener("change", updatePreview);
  });

  document.getElementById("select-payer").addEventListener("change", updatePreview);
}

function closeWinEntryModal() {
  document.getElementById("modal-win-entry").classList.remove("active");
}

function renderWinnerOptions(game) {
  const container = document.getElementById("winner-options");
  container.innerHTML = "";
  game.players.forEach((p, i) => {
    const label = document.createElement("label");
    label.className = "radio-option";
    label.innerHTML = `
      <input type="radio" name="winner" value="${p.id}" ${i === 0 ? "checked" : ""}>
      <span>${p.name}${p.isDealer ? "（親）" : ""}</span>
    `;
    container.appendChild(label);
  });
}

function renderYakuList(game) {
  const container = document.getElementById("yaku-list");
  container.innerHTML = "";
  YAKU_LIST.forEach((yaku, i) => {
    const label = document.createElement("label");
    label.className = "yaku-option";
    label.innerHTML = `
      <input type="radio" name="yaku" value="${yaku.id}" ${i === 0 ? "checked" : ""}>
      <span class="yaku-name">${yaku.name}</span>
      <span class="yaku-pts">${yaku.dealerPoints}/${yaku.childPoints}pt</span>
    `;
    container.appendChild(label);
  });
  container.querySelectorAll("input").forEach(el => {
    el.addEventListener("change", updatePreview);
  });
}

function renderPayerOptions(game) {
  const select = document.getElementById("select-payer");
  select.innerHTML = "";
  game.players.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.name;
    select.appendChild(opt);
  });
}

function updatePayerVisibility() {
  const winType = document.querySelector("input[name='win-type']:checked")?.value;
  const payerRow = document.getElementById("payer-row");
  if (payerRow) payerRow.style.display = winType === "discard" ? "flex" : "none";
}

function getWinEntryValues() {
  const game = getState().currentGame;
  const winnerId = parseInt(document.querySelector("input[name='winner']:checked")?.value ?? 0);
  const yakuId = document.querySelector("input[name='yaku']:checked")?.value;
  const winType = document.querySelector("input[name='win-type']:checked")?.value ?? "draw";
  const payerId = winType === "discard"
    ? parseInt(document.getElementById("select-payer").value)
    : null;
  const bonuses = [];
  if (document.getElementById("bonus-bikkuri")?.checked) bonuses.push("bikkuri_reach");
  if (document.getElementById("bonus-ippatsu")?.checked) bonuses.push("reach_ippatsu");
  return { game, winnerId, yakuId, winType, payerId, bonuses };
}

function updatePreview() {
  const { game, winnerId, yakuId, winType, payerId, bonuses } = getWinEntryValues();
  if (!yakuId) return;

  const effectivePayerId = winType === "discard" ? payerId : null;
  // Validate payer is not winner for discard
  if (winType === "discard" && payerId === winnerId) {
    document.getElementById("preview-content").innerHTML =
      '<div class="preview-error">あがった人と捨てた人が同じです</div>';
    document.getElementById("modal-confirm").disabled = true;
    return;
  }
  document.getElementById("modal-confirm").disabled = false;

  const { deltas, totalPoints } = calcSettlement(game, winnerId, yakuId, bonuses, winType, effectivePayerId);

  const html = game.players.map((p, i) => {
    const delta = deltas[i];
    const after = p.chips + delta;
    const sign = delta > 0 ? "+" : "";
    const cls = delta > 0 ? "plus" : delta < 0 ? "minus" : "zero";
    return `<div class="preview-row">
      <span class="preview-name">${p.name}${p.isDealer ? " 👑" : ""}</span>
      <span class="preview-delta ${cls}">${sign}${delta}pt</span>
      <span class="preview-chips">${p.chips} → ${after}pt</span>
    </div>`;
  }).join("");

  document.getElementById("preview-content").innerHTML = html;
}

function confirmWinEntry() {
  const { game, winnerId, yakuId, winType, payerId, bonuses } = getWinEntryValues();
  if (!yakuId) return;
  if (winType === "discard" && payerId === winnerId) return;

  const effectivePayerId = winType === "discard" ? payerId : null;
  let updatedGame = applyRound(game, winnerId, yakuId, bonuses, winType, effectivePayerId);

  if (checkGameEnd(updatedGame)) {
    updatedGame.status = "finished";
    saveCurrentGame(updatedGame);
    saveToHistory(updatedGame);
    clearCurrentGame();
    setState({ currentGame: updatedGame });
    closeWinEntryModal();
    navigateTo("result");
    return;
  }

  setState({ currentGame: updatedGame });
  saveCurrentGame(updatedGame);
  closeWinEntryModal();

  // Show chip animation then re-render
  const lastRound = updatedGame.roundHistory[updatedGame.roundHistory.length - 1];
  renderGameScreen(lastRound);
}
