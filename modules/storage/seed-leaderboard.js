// Classic script (not a module). Static mock content for the leaderboards, written in the
// app's default language (Hungarian). Read it through window.storage.getLeaderboard()
// (storage-leaderboard.js), never directly. A new string here needs an entry in
// seed-en-crew.js (English mode).
//
// The leaderboards reuse window.SEED_CREW (people + crews); this file only adds extra
// players who are in no crew, the week-over-week movement and the season clock.

(function () {
  function person(id, nickname, background, character, seasonPoints, totalPoints, strengths) {
    return { id, nickname, avatar: { background, character }, seasonPoints, totalPoints, strengths: strengths.map(([name, score]) => ({ name, score })) };
  }

  window.SEED_LEADERBOARD = {
    season: { daysLeft: 12 },
    // Players without a crew, so the player board is longer than the crew rosters.
    extraPeople: [
      person("x1", "Aszteroida Ádám", "void", "🛸", 1610, 5240, [["Pilóta", 84], ["Informatikus", 62]]),
      person("x2", "Hold Hanna", "aurora", "🌕", 1350, 3320, [["Orvos", 89], ["Biológus", 71]]),
      person("x3", "Kvazár", "nebula", "⚡", 1015, 6890, [["Csillagász", 92], ["Mérnök", 58]]),
      person("x4", "Üstökös Ubul", "sunset", "🐱", 790, 1960, [["Mérnök", 76], ["Pilóta", 52]]),
      person("x5", "Plazma Pál", "void", "🔥", 560, 2540, [["Informatikus", 78], ["Orvos", 54]]),
      person("x6", "Naplemente", "sunset", "🌇", 330, 880, [["Biológus", 69], ["Orvos", 61]]),
      person("x7", "Ion Iván", "aurora", "🧪", 150, 420, [["Orvos", 57], ["Mérnök", 44]]),
    ],
    // Places gained (+) or lost (-) since last week; missing = unchanged.
    movement: { p1: 2, p2: -1, p3: 1, p4: -2, p6: 0, p8: 1, p10: 3, p12: -1, x1: 4, x2: 1, x3: -3, c1: 1, c2: -1, c3: 0, c5: 1, c4: -1, me: 2 },
  };
})();
