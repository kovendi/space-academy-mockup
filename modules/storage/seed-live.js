// Classic script (not a module). Mock live event (set up by an admin), in Hungarian (default
// language). Read only through window.storage.getLive() / getMissions(). New strings need an
// entry in seed-en.js.
//
// The event is a broadcast (a host talks about a topic) plus content: articles and quizzes. Times
// are given relative to a start anchor (storage-live.js turns them into timestamps), so the demo
// always works. The demo scenario is picked with ?live=upcoming|live|quiz|ended|off (kept for the
// session); the default is "live". startOffsetMin = minutes from the anchor to the broadcast start.
// The quiz opens with the broadcast and closes quizGraceMin minutes after it ends.

window.SEED_LIVE = {
  scenarios: {
    upcoming: { startOffsetMin: 47 },
    live: { startOffsetMin: -12 },
    quiz: { startOffsetMin: -60 },
    ended: { startOffsetMin: -240 },
    off: null,
  },
  defaultScenario: "live",
  event: {
    id: "live1",
    title: "Élő adás: mi történik egy fekete lyuk szélén?",
    topic: "Csillagászat",
    summary: "Dr. Szabó Márta asztrofizikus élőben mesél a fekete lyukakról, és válaszol a kérdéseidre. A kvíz az adásról szól: aki ott volt, könnyebben válaszol.",
    host: { name: "Dr. Szabó Márta", role: "Asztrofizikus", initials: "SM", background: "nebula" },
    durationMin: 45,
    quizGraceMin: 30,
    // Content the admin attached (a quiz, an article or both), in the order the player should meet it.
    contents: [
      { type: "article", articleId: "k12" },
      { type: "quiz", quizId: "live1" },
    ],
  },
  // The live quiz: a level on the mission map that is independent of the professions (it hangs off
  // the entry exam of whichever profession is open). Single try. Questions: SEED_QUIZ.sets.live1.
  quiz: { id: "live1", live: "live1", title: "Élő kvíz: fekete lyukak", hint: "Az élő adásról szól: aki végignézte, könnyen válaszol. Csak az adás alatt és utána egy rövid ideig játszható.", questions: 5, attempts: { max: 1, used: 0 }, best: null, timeLimit: 5, points: 100, opensInDays: 0, articles: ["k12"] },
};
