const _store = globalThis.__knowitStore ?? {
  seq: 1,
  bank: [],
  games: [],
  sessions: [],
};
globalThis.__knowitStore = _store;

function nextId() {
  return String(_store.seq++);
}

export function listGames() {
  return _store.games;
}

export function getGame(id) {
  return _store.games.find(g => g.id === String(id)) || null;
}

export function createGame({ title, description = "", items }) {
  const totalPoints = items.reduce((acc, it) => acc + (it.points ?? 0), 0);
  const game = { id: nextId(), title, description, items, totalPoints };
  _store.games.push(game);
  return game;
}

export function makeQuestion({ text, options, correctIndex, category, difficulty, points = 100, lang = "es", source = "auto" }) {
  return { id: nextId(), text, options, correctIndex, category, difficulty, points, lang, source };
}

export function createSession(gameId, playerName = "Jugador") {
  const s = {
    id: nextId(),
    gameId: String(gameId),
    playerName,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    scoreTotal: 0,
    currentIndex: 0,
    answers: [],
  };
  _store.sessions.push(s);
  return s;
}

export function getSession(id) {
  return _store.sessions.find(s => s.id === String(id)) || null;
}

export function answerQuestion(sessionId, answerIndex) {
  const s = getSession(sessionId);
  if (!s) throw new Error("Session not found");
  const game = getGame(s.gameId);
  if (!game) throw new Error("Game not found");

  if (s.finishedAt) return { finished: true, session: s };

  const currentItem = game.items[s.currentIndex];
  if (!currentItem) return { finished: true, session: s };

  const q = currentItem.question;
  const isCorrect = Number(answerIndex) === Number(q.correctIndex);
  const pointsAwarded = isCorrect ? (currentItem.points ?? 0) : 0;

  s.answers.push({
    gqId: currentItem.id,
    answerIndex: Number(answerIndex),
    isCorrect,
    pointsAwarded,
    answeredAt: new Date().toISOString(),
  });

  s.scoreTotal += pointsAwarded;
  s.currentIndex += 1;

  const hasMore = s.currentIndex < game.items.length;
  return {
    finished: !hasMore,
    isCorrect,
    pointsAwarded,
    nextIndex: s.currentIndex,
    session: s,
  };
}

export function finishSession(sessionId) {
  const s = getSession(sessionId);
  if (!s) throw new Error("Session not found");
  if (!s.finishedAt) s.finishedAt = new Date().toISOString();
  return s;
}
