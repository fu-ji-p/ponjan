const INITIAL_CHIPS = 360;

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function createNewGame(players, firstDealerIndex) {
  return {
    gameId: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    playerCount: players.length,
    players: players.map((name, i) => ({
      id: i,
      name: name || `プレイヤー${i + 1}`,
      seatOrder: i,
      chips: INITIAL_CHIPS,
      isDealer: i === firstDealerIndex
    })),
    dealerIndex: firstDealerIndex,
    dealerLapCount: 0,
    roundHistory: [],
    status: "playing"
  };
}

function calcSettlement(game, winnerId, yakuId, bonuses, winType, payerId) {
  const winner = game.players[winnerId];
  const yaku = YAKU_LIST.find(y => y.id === yakuId);
  const winnerIsDealer = winnerId === game.dealerIndex;
  const basePoints = winnerIsDealer ? yaku.dealerPoints : yaku.childPoints;

  let totalPoints = basePoints;
  if (bonuses.includes("bikkuri_reach")) totalPoints += SPECIAL_BONUS.bikkuri_reach.bonusPoints;
  if (bonuses.includes("reach_ippatsu")) totalPoints += SPECIAL_BONUS.reach_ippatsu.bonusPoints;

  const deltas = new Array(game.playerCount).fill(0);

  if (winType === "draw") {
    // ツモ: 全員から受け取る
    for (let i = 0; i < game.playerCount; i++) {
      if (i !== winnerId) deltas[i] = -totalPoints;
    }
    deltas[winnerId] = totalPoints * (game.playerCount - 1);
  } else {
    // 捨てパイ: 捨てた人1人から
    deltas[payerId] = -totalPoints;
    deltas[winnerId] = totalPoints;
  }

  return { basePoints, totalPoints, deltas, bonuses };
}

function applyRound(game, winnerId, yakuId, bonuses, winType, payerId) {
  const { basePoints, totalPoints, deltas } = calcSettlement(
    game, winnerId, yakuId, bonuses, winType, payerId
  );

  const newPlayers = game.players.map((p, i) => ({
    ...p,
    chips: p.chips + deltas[i],
    isDealer: false
  }));

  const nextDealerIndex = getNextDealerIndex(game.dealerIndex, winnerId, game.playerCount);
  newPlayers[nextDealerIndex].isDealer = true;

  let dealerLapCount = game.dealerLapCount;
  // Lap increments when the dealer index wraps around (returns to first dealer)
  if (nextDealerIndex < game.dealerIndex) {
    dealerLapCount++;
  }

  const roundEntry = {
    roundNumber: game.roundHistory.length + 1,
    winnerId,
    yakuId,
    bonuses,
    winType,
    payerId: winType === "draw" ? null : payerId,
    basePoints,
    totalPoints,
    timestamp: new Date().toISOString()
  };

  const updatedGame = {
    ...game,
    players: newPlayers,
    dealerIndex: nextDealerIndex,
    dealerLapCount,
    roundHistory: [...game.roundHistory, roundEntry],
    updatedAt: new Date().toISOString()
  };

  return updatedGame;
}

function applyDraw(game) {
  // 流局: スコア変動なし、親の右隣が次の親
  const nextDealerIndex = (game.dealerIndex + 1) % game.playerCount;
  const newPlayers = game.players.map((p, i) => ({
    ...p,
    isDealer: i === nextDealerIndex
  }));

  let dealerLapCount = game.dealerLapCount;
  if (nextDealerIndex <= game.dealerIndex) dealerLapCount++;

  const roundEntry = {
    roundNumber: game.roundHistory.length + 1,
    winnerId: null,
    yakuId: null,
    bonuses: [],
    winType: "draw_round",
    payerId: null,
    basePoints: 0,
    totalPoints: 0,
    timestamp: new Date().toISOString()
  };

  return {
    ...game,
    players: newPlayers,
    dealerIndex: nextDealerIndex,
    dealerLapCount,
    roundHistory: [...game.roundHistory, roundEntry],
    updatedAt: new Date().toISOString()
  };
}

function undoLastRound(game) {
  if (game.roundHistory.length === 0) return game;

  const history = [...game.roundHistory];
  history.pop();

  // Recalculate from scratch
  const freshPlayers = game.players.map((p, i) => ({
    ...p,
    chips: INITIAL_CHIPS
  }));

  // We need the original dealer index — stored in roundHistory[0] context
  // Easiest: re-derive by replaying from a fresh game with same setup
  // For simplicity, reload from a pristine state is not possible here,
  // so we store a snapshot. Instead, we keep a full state copy by saving
  // roundHistory and replaying.
  // This function returns a game rebuilt from replaying history minus last entry.
  const originalGame = {
    ...game,
    players: game.players.map((p, i) => ({
      ...p,
      chips: INITIAL_CHIPS,
      isDealer: false
    })),
    dealerIndex: game._firstDealerIndex !== undefined ? game._firstDealerIndex : 0,
    dealerLapCount: 0,
    roundHistory: []
  };
  originalGame.players[originalGame.dealerIndex].isDealer = true;

  let current = { ...originalGame };
  for (const r of history) {
    if (r.winType === "draw_round") {
      current = applyDraw(current);
    } else {
      current = applyRound(current, r.winnerId, r.yakuId, r.bonuses || [], r.winType, r.payerId);
    }
  }

  return {
    ...current,
    gameId: game.gameId,
    createdAt: game.createdAt,
    _firstDealerIndex: game._firstDealerIndex
  };
}

function getNextDealerIndex(currentDealerIndex, winnerIndex, playerCount) {
  if (winnerIndex === currentDealerIndex) {
    return currentDealerIndex;
  } else {
    return (currentDealerIndex + 1) % playerCount;
  }
}

function checkGameEnd(game) {
  if (game.dealerLapCount >= 2) return true;
  if (game.players.some(p => p.chips <= 0)) return true;
  return false;
}

function getSortedPlayers(players) {
  return [...players].sort((a, b) => b.chips - a.chips);
}
