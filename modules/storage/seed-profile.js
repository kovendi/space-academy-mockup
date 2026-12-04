// Classic script (not a module). Static mock content for the player profile, written
// in the app's default language (Hungarian). Illustrative only: read it through
// window.storage.getProfile(), never directly. This is mock content, not UI chrome,
// so it is intentionally not routed through t(). A new string here needs an entry in
// seed-en.js (English mode).

window.SEED_PROFILE = {
  player: { nickname: "KoviLevi", category: "Felnőtt", avatar: { background: "nebula", character: "🧑‍🚀" }, totalPoints: 4820, seasonName: "3. szezon", seasonPoints: 860 },
  // Two separate 6-day streaks (knowledge base, quiz). A missed day restarts the run at 0; nothing else is lost.
  // current = days in the run (counting today when todayDone), completed = full 6-day runs ever finished.
  streak: {
    knowledge: { current: 4, completed: 2, todayDone: false },
    quiz: { current: 2, completed: 1, todayDone: true },
  },
  ranks: [
    { id: "season", place: 14, previous: 16 },
    { id: "all_time", place: 31, previous: 31 },
    { id: "category_season", place: 3, previous: 2 },
    { id: "category_all_time", place: 7, previous: 9 },
    { id: "role", place: 2, previous: 2, role: "Csillagász" },
  ],
  badges: [
    { id: "quiz_champion", family: "permanent", icon: "bolt", name: "Kvízbajnok", description: "Fejezz be különböző kvízeket.", stars: 2, current: 22, target: 40 },
    { id: "flawless", family: "permanent", icon: "shield", name: "Hibátlan", description: "Kvízek, amelyeken minden kérdésre jól válaszoltál.", stars: 1, current: 4, target: 5 },
    { id: "knowledge", family: "permanent", icon: "book", name: "Tudásgyűjtő", description: "Olvass végig különböző cikkeket.", stars: 2, current: 38, target: 50 },
    { id: "persistent", family: "permanent", icon: "flame", name: "Kitartó", description: "Hány napig voltál egymás után aktív.", stars: 3, current: 21, target: 30 },
    { id: "points", family: "permanent", icon: "star", name: "Pontvadász", description: "Az összes valaha szerzett pontod, minden szezonból.", stars: 4, current: 4820, target: 6000 },
    { id: "star_collector", family: "permanent", icon: "sparkles", name: "Csillaggyűjtő", description: "A szakmákban szerzett csillagaid összesen, minden szezonból.", stars: 3, current: 31, target: 45 },
    { id: "versatile", family: "permanent", icon: "chart-line", name: "Sokoldalú", description: "Hány szakmában szereztél legalább 1 csillagot.", stars: 4, current: 5, target: 6 },
    { id: "recruiter", family: "permanent", icon: "share", name: "Toborzó", description: "Sikeres meghívásaid: a meghívott befejezte az első kvízét.", stars: 1, current: 2, target: 3 },
    { id: "team_player", family: "permanent", icon: "users", name: "Csapatjátékos", description: "A legénységednek szerzett pontjaid összesen.", stars: 2, current: 340, target: 500 },
    { id: "veteran", family: "season_end", icon: "calendar", name: "Veterán", description: "Hány szezonban játszottál legalább 1 kvízt.", stars: 3, current: 3, target: 5 },
    { id: "top10", family: "season_end", icon: "arrow-up", name: "Élmezőny", description: "Hány szezont zártál a kategóriád legjobb 10%-ában.", stars: 1, current: 1, target: 2 },
    { id: "champion", family: "season_end", icon: "trophy", name: "Bajnok", description: "Hány szezont zártál a kategóriád első három helyén.", stars: 0, current: 0, target: 1 },
  ],
  professions: [
    { id: "astronomer", icon: "sparkles", name: "Csillagász", points: 52 },
    { id: "pilot", icon: "arrow-up", name: "Pilóta", points: 30 },
    { id: "engineer", icon: "sliders", name: "Mérnök", points: 12 },
    { id: "doctor", icon: "shield", name: "Orvos", points: 0 },
    { id: "biologist", icon: "book", name: "Biológus", points: 26 },
    { id: "informatician", icon: "chart-line", name: "Informatikus", points: 91 },
  ],
  specials: [
    { id: "pioneer", icon: "sparkles", name: "Úttörő", description: "Játszottál a legelső szezonban." },
  ],
  strengths: [
    { id: "s1", name: "Naprendszer", me: 82, avg: 61, top: 90 },
    { id: "s2", name: "Rakéták", me: 55, avg: 58, top: 85 },
    { id: "s3", name: "Csillagászat", me: 71, avg: 49, top: 88 },
    { id: "s4", name: "Űrhajózás", me: 38, avg: 44, top: 80 },
    { id: "s5", name: "Exobolygók", me: 90, avg: 52, top: 90 },
  ],
  crew: { name: "Orbit Rókák", members: 4, limit: 6, rank: 5, avatars: [{ background: "aurora", character: "👽" }, { background: "sunset", character: "🤖" }, { background: "void", character: "🦊" }, { background: "nebula", character: "🚀" }] },
  invites: { count: 2 },
  fresh: {
    player: { nickname: "KoviLevi", category: "Felnőtt", avatar: { background: "nebula", character: "🧑‍🚀" }, totalPoints: 0, seasonName: "3. szezon", seasonPoints: 0 },
    streak: {
      knowledge: { current: 0, completed: 0, todayDone: false },
      quiz: { current: 0, completed: 0, todayDone: false },
    },
    ranks: [],
    strengths: [],
    crew: null,
    invites: { count: 0 },
  },
};
