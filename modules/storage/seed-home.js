// Classic script (not a module). Mock content for the home dashboard, in Hungarian (default language).
// Home articles carry `articleId` = the id of the article page (SEED_KNOWLEDGE).
// Read only through window.storage.getHome(). New strings need an entry in seed-en.js.

window.SEED_HOME = {
  today: { tasks: [
    { id: "t1", kind: "article", reward: 20, done: true },
    { id: "t2", kind: "quiz", reward: 50, done: false },
  ] },
  articles: [
    { id: "a1", articleId: "k12", title: "Hogyan születnek a fekete lyukak?", topic: "Csillagászat", minutes: 8, progress: 60, read: false, isNew: false, cover: "nebula", points: 20 },
    { id: "a2", articleId: "k1", title: "Miért vörös a Mars?", topic: "Naprendszer", minutes: 4, progress: 100, read: true, isNew: false, cover: "sunset", points: 20 },
    { id: "a3", articleId: "k3", title: "Hogyan száll fel egy rakéta?", topic: "Rakéták", minutes: 5, progress: 0, read: false, isNew: true, cover: "aurora", points: 20 },
    { id: "a4", articleId: "k10", title: "Élet az exobolygókon?", topic: "Exobolygók", minutes: 6, progress: 0, read: false, isNew: true, cover: "void", points: 20 },
    { id: "a5", articleId: "k4", title: "Egy nap a Nemzetközi Űrállomáson", topic: "Űrhajózás", minutes: 5, progress: 100, read: true, isNew: false, cover: "nebula", points: 20 },
  ],
  quizzes: [
    { id: "q1", title: "Fekete lyukak – villámkvíz", topic: "Csillagászat", questions: 5, minutes: 3, points: 50, articleId: "a1" },
    { id: "q2", title: "Vörös bolygó – kvíz", topic: "Naprendszer", questions: 5, minutes: 3, points: 40, articleId: "a2" },
    { id: "q3", title: "Rakétafizika – kvíz", topic: "Rakéták", questions: 6, minutes: 4, points: 60, articleId: "a3" },
    { id: "q4", title: "Űrállomás – kvíz", topic: "Űrhajózás", questions: 4, minutes: 2, points: 40, articleId: "a5" },
  ],
  chaseKind: { quiz_champion: "quiz", flawless: "quiz", knowledge: "article", persistent: "streak", points: "points" },
  rival: { nickname: "NovaNoémi", place: 2, pointsBehind: 40 },
  crewToday: 3,
};
