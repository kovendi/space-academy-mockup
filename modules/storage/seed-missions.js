// Classic script (not a module). Mock content for the mission map (quiz levels), in Hungarian
// (default language). Read only through window.storage.getMissions(). New strings need an entry
// in seed-en.js.
//
// Order = map order (bottom to top), grouped by track (see SEED_KNOWLEDGE.tracks).
// attempts.max 1 = single-try quiz ("boss" level). best = best result so far, null = never played.
// timeLimit = minutes (0 = none). opensInDays > 0 = the quiz is only open in a period, not yet.
// articles = ids of SEED_KNOWLEDGE.articles that the quiz builds on.

window.SEED_MISSIONS = {
  // Profession (track) the map opens on when the player has not picked one yet.
  defaultTrack: "computer",
  quizzes: [
    { id: "m1", track: "general", title: "Kozmikus alapismeretek", hint: "Általános küldetés a Naprendszerről, az űrkutatásról és az univerzumról.", questions: 5, attempts: { max: 3, used: 1 }, best: 4, timeLimit: 0, points: 40, opensInDays: 0, articles: ["k1"] },
    { id: "m2", track: "general", title: "Egyszeri próba: Naprendszer és pályák", hint: "Csak egyszer tölthetted ki, ezért előbb olvasd el a két kapcsolódó cikket.", questions: 3, attempts: { max: 1, used: 1 }, best: 2, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k1", "k4"] },
    { id: "m3", track: "astronomer", title: "Csillagász alapvizsga", hint: "Egyetlen próba: mit tudsz az égboltról?", questions: 5, attempts: { max: 1, used: 1 }, best: 5, timeLimit: 0, points: 80, opensInDays: 0, articles: [] },
    { id: "m4", track: "pilot", title: "Orbitális pilótavizsga", hint: "Pályaműveletek, dokkolás, tájékozódás és biztonságos leszállási döntések.", questions: 6, attempts: { max: 3, used: 1 }, best: 4, timeLimit: 5, points: 60, opensInDays: 0, articles: ["k4"] },
    { id: "m5", track: "pilot", title: "Pilóta alapvizsga", hint: "Egyetlen próba: készen állsz a felszállásra?", questions: 5, attempts: { max: 1, used: 0 }, best: null, timeLimit: 0, points: 80, opensInDays: 0, articles: [] },
    { id: "m6", track: "engineer", title: "Űrmérnöki rendszerek", hint: "Energia, hőszabályozás, szerkezeti terhelések és hibabiztos fedélzeti rendszerek.", questions: 6, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k3"] },
    { id: "m7", track: "engineer", title: "Mérnök alapvizsga", hint: "Egyetlen próba: hogyan működik egy űrhajó?", questions: 5, attempts: { max: 1, used: 0 }, best: null, timeLimit: 0, points: 80, opensInDays: 0, articles: [] },
    { id: "m8", track: "doctor", title: "Űrorvosi protokoll", hint: "A legénység egészsége, sürgősségi ellátás és az űrrepülés élettani hatásai.", questions: 6, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k9"] },
    { id: "m9", track: "doctor", title: "Orvos alapvizsga", hint: "Egyetlen próba: hogyan maradhat egészséges a legénység?", questions: 5, attempts: { max: 1, used: 0 }, best: null, timeLimit: 0, points: 80, opensInDays: 0, articles: [] },
    { id: "m10", track: "biologist", title: "Asztrobotanikus küldetés", hint: "Növénytermesztés zárt rendszerekben, mikrogravitációban és távoli világokon.", questions: 6, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k8"] },
    { id: "m11", track: "biologist", title: "Biológus alapvizsga", hint: "Egyetlen próba: hogyan él az élet az űrben?", questions: 5, attempts: { max: 1, used: 0 }, best: null, timeLimit: 0, points: 80, opensInDays: 0, articles: [] },
    { id: "m13", track: "computer", title: "Változók és adattípusok", hint: "Számok, szövegek és logikai értékek: mivel dolgozik egy program?", questions: 5, attempts: { max: 3, used: 1 }, best: 5, timeLimit: 0, points: 40, opensInDays: 0, articles: [] },
    { id: "m14", track: "computer", title: "Feltételek és ciklusok", hint: "Elágazások és ismétlések: így dönt és dolgozik a kód.", questions: 6, attempts: { max: 3, used: 2 }, best: 5, timeLimit: 0, points: 50, opensInDays: 0, articles: [] },
    { id: "m15", track: "computer", title: "Függvények és modulok", hint: "Bontsd kisebb, újrahasznosítható részekre a programot.", questions: 6, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k5"] },
    { id: "m16", track: "computer", title: "Algoritmusok: keresés és rendezés", hint: "Hogyan találja meg a gép a tűt a szénakazalban?", questions: 7, attempts: { max: 3, used: 0 }, best: null, timeLimit: 6, points: 70, opensInDays: 0, articles: [] },
    { id: "m12", track: "computer", title: "Informatikus alapvizsga", hint: "Egyetlen próba: hogyan gondolkodik egy program?", questions: 5, attempts: { max: 1, used: 0 }, best: null, timeLimit: 0, points: 80, opensInDays: 9, articles: ["k5"] },
  ],
};
