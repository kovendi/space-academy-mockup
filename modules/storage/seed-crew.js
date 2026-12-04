// Classic script (not a module). Static mock content for the crews, written in the
// app's default language (Hungarian). Read it through window.storage.getCrews() and
// friends (storage-crew.js), never directly. A new string here needs an entry in
// seed-en-crew.js (English mode).

(function () {
  function person(id, nickname, background, character, seasonPoints, totalPoints, strengths) {
    return { id, nickname, avatar: { background, character }, seasonPoints, totalPoints, strengths: strengths.map(([name, score]) => ({ name, score })) };
  }

  window.SEED_CREW = {
    // Everyone who can appear in a crew, as an applicant, or as a candidate.
    people: [
      person("p1", "Holdjáró", "aurora", "👽", 1420, 6310, [["Csillagászat", 88], ["Naprendszer", 74]]),
      person("p2", "RakétaRéka", "sunset", "🤖", 1180, 4890, [["Rakéták", 91], ["Űrhajózás", 66]]),
      person("p3", "Kozmo", "void", "🦊", 960, 3720, [["Naprendszer", 79], ["Rakéták", 60]]),
      person("p4", "NovaNóra", "nebula", "🚀", 870, 5100, [["Csillagászat", 83], ["Exobolygók", 70]]),
      person("p5", "Orbitálisz", "aurora", "🛰️", 640, 2210, [["Űrhajózás", 85], ["Naprendszer", 55]]),
      person("p6", "Csillagpor", "sunset", "🌟", 1530, 7020, [["Exobolygók", 86], ["Csillagászat", 80]]),
      person("p7", "Meteor Máté", "void", "☄️", 410, 1180, [["Rakéták", 72], ["Űrhajózás", 49]]),
      person("p8", "Galaxis Gergő", "nebula", "🪐", 1090, 4440, [["Naprendszer", 90], ["Csillagászat", 61]]),
      person("p9", "Napvihar", "sunset", "☀️", 720, 2980, [["Naprendszer", 68], ["Exobolygók", 58]]),
      person("p10", "Kometa Kata", "aurora", "🌠", 1300, 5560, [["Űrhajózás", 92], ["Rakéták", 77]]),
      person("p11", "Pulzár", "void", "🔭", 530, 1640, [["Csillagászat", 74], ["Exobolygók", 63]]),
      person("p12", "Szupernóva", "nebula", "💫", 980, 3890, [["Rakéták", 81], ["Naprendszer", 70]]),
    ],
    // Open crews. `members` are people ids (the first one leads), flag = layers.
    crews: [
      { id: "c1", name: "Orbit Rókák", school: "Kossuth Gimnázium", className: "9.a", limit: 6, order: 3, weeklyPoints: 690, flag: { base: "indigo", pattern: "split", emblem: "🦊" }, members: ["p3", "p4", "p5", "p7"] },
      { id: "c2", name: "Legokosabbak", school: "Székely Károly Szakközépiskola", className: "8", limit: 30, order: 1, weeklyPoints: 520, flag: { base: "mint", pattern: "stripe", emblem: "⭐" }, members: ["p1", "p9"] },
      { id: "c3", name: "Csillagpor Kommandó", school: "", className: "", limit: 8, order: 5, weeklyPoints: 1240, flag: { base: "gold", pattern: "diag", emblem: "🌟" }, members: ["p6", "p10", "p12", "p2", "p8"] },
      { id: "c4", name: "Holdbázis 7.b", school: "Petőfi Általános Iskola", className: "7.b", limit: 12, order: 2, weeklyPoints: 310, flag: { base: "sky", pattern: "check", emblem: "🌙" }, members: ["p11"] },
      { id: "c5", name: "Naprendszer Nindzsák", school: "Arany János Gimnázium", className: "10.c", limit: 5, order: 4, weeklyPoints: 880, flag: { base: "rose", pattern: "none", emblem: "🥷" }, members: ["p8", "p3", "p9", "p4", "p1"] },
    ],
    // People who can ask to join the player's own crew (revealed one by one).
    candidates: ["p2", "p10", "p6"],
    // Option sets of the flag builder.
    flagBases: ["indigo", "sky", "mint", "gold", "rose", "violet", "pink", "teal"],
    flagPatterns: ["none", "split", "stripe", "diag", "check"],
    flagEmblems: ["🚀", "🌟", "🪐", "🦊", "🐺", "🐉", "🛰️", "☄️", "🌙", "👽", "🤖", "🔭"],
    topics: ["Naprendszer", "Rakéták", "Csillagászat", "Űrhajózás", "Exobolygók"],
  };
})();
