// Classic script (not a module). Quiz data layer: extends window.storage with the quiz API.
// Load it after storage.js and seed-quiz.js. Questions come from window.SEED_QUIZ, the
// player's results live in the user's data (storage.getUserData) under `quizProgress`:
//   quizProgress[quizId] = { tries, best, earned, first, perfect }
//   tries = attempts finished here (added to the seed's attempts.used), best = most correct
//   answers so far, earned = points this quiz added in the app (only improvements count), first = first ever finish,
//   perfect = a flawless run happened.
// storage.getMissions() and storage.getProfile() merge it in, so the map and the app bar
// chip update by themselves. Pages call only the functions below.
(function () {
  const storage = window.storage;
  const localize = (value) => (window.SEED_EN ? window.SEED_EN.localize(value) : value);
  const seed = () => window.SEED_QUIZ || { sets: {}, general: [] };

  // The questions of one quiz, exactly `count` of them: its own set first, then the shared pool.
  function getQuizQuestions(quizId, count) {
    const own = (seed().sets[quizId] || []).slice(0, count);
    const pool = seed().general;
    const start = quizId.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % Math.max(1, pool.length);
    const list = own.slice();
    for (let i = 0; list.length < count && pool.length; i += 1) list.push(pool[(start + i) % pool.length]);
    return localize(list);
  }

  function getQuizProgress() {
    return storage.getUserData("quizProgress") || {};
  }

  // Stores a finished attempt; keeps the best result and the points banked so far.
  function saveQuizResult(quizId, { correct, total, earned, first }) {
    const all = getQuizProgress();
    const old = all[quizId] || { tries: 0, best: 0, earned: 0, first: false, perfect: false };
    all[quizId] = {
      tries: old.tries + 1,
      best: Math.max(old.best, correct),
      earned: old.earned + earned,
      first: old.first || !!first,
      perfect: old.perfect || correct === total,
    };
    storage.setUserData("quizProgress", all);
    storage.markStreakDay("quiz");
    storage.markTaskDone("quiz");
    return all[quizId];
  }

  function resetQuizProgress() {
    storage.setUserData("quizProgress", undefined);
  }

  // One-shot note for the mission map: which level was just played, so the map can celebrate
  // it when the player returns. Session scoped, read once.
  const ARRIVAL_KEY = "quizArrival";

  function setQuizArrival(arrival) {
    sessionStorage.setItem(ARRIVAL_KEY, JSON.stringify(arrival));
  }

  function takeQuizArrival() {
    const raw = sessionStorage.getItem(ARRIVAL_KEY);
    sessionStorage.removeItem(ARRIVAL_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  storage.setQuizArrival = setQuizArrival;
  storage.takeQuizArrival = takeQuizArrival;
  storage.getQuizQuestions = getQuizQuestions;
  storage.getQuizProgress = getQuizProgress;
  storage.saveQuizResult = saveQuizResult;
  storage.resetQuizProgress = resetQuizProgress;
})();
