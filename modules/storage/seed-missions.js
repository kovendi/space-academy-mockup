// Classic script (not a module). Mock content for the mission map (quiz levels), in Hungarian
// (default language). Read only through window.storage.getMissions(). New strings need an entry
// in seed-en.js.
//
// Order = map order (bottom to top), grouped by track (see SEED_KNOWLEDGE.tracks).
// attempts.max 1 = single-try quiz ("boss" level). best = best result so far, null = never played.
// timeLimit = minutes (0 = none). opensInDays > 0 = the quiz is only open in a period, not yet.
// after = id of the parent level (a tree: the profession's entry exam is the root and has no
// `after`; a level opens once its parent was played). Parents come before their children.
// articles = ids of SEED_KNOWLEDGE.articles that the quiz builds on.

window.SEED_MISSIONS = {
  // Profession (track) the map opens on when the player has not picked one yet.
  defaultTrack: "computer",
  quizzes: [
    { id: "m1", track: "general", title: "Kozmikus alapismeretek", hint: "Általános küldetés a Naprendszerről, az űrkutatásról és az univerzumról.", questions: 5, attempts: { max: 3, used: 1 }, best: 4, timeLimit: 0, points: 40, opensInDays: 0, articles: ["k1"] },
    { id: "m2", after: "m1", track: "general", title: "Egyszeri próba: Naprendszer és pályák", hint: "Csak egyszer tölthetted ki, ezért előbb olvasd el a két kapcsolódó cikket.", questions: 3, attempts: { max: 1, used: 1 }, best: 2, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k1", "k4"] },
    { id: "m18", after: "m1", track: "general", title: "Az űrkutatás története", hint: "Szputnyiktól a mai űrállomásokig: a legfontosabb mérföldkövek.", questions: 5, attempts: { max: 3, used: 1 }, best: 5, timeLimit: 0, points: 40, opensInDays: 0, articles: ["k2"] },
    { id: "m19", after: "m1", track: "general", title: "Távolságok a világegyetemben", hint: "Fényév, csillagtávolságok és a méretek, amiket nehéz elképzelni.", questions: 5, attempts: { max: 3, used: 2 }, best: 4, timeLimit: 0, points: 40, opensInDays: 0, articles: ["k12"] },
    { id: "m24", after: "m1", track: "general", title: "Üstökösök és aszteroidák", hint: "A Naprendszer vándorai: honnan jönnek, és mekkora veszélyt jelentenek?", questions: 5, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 50, opensInDays: 3, articles: [] },
    { id: "m17", after: "m2", track: "general", title: "A Nap és a csillagok", hint: "Hogyan világít a Nap, és mi történik egy csillag életében?", questions: 6, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k1"] },
    { id: "m21", after: "m18", track: "general", title: "Holdra szállás", hint: "Az Apollo-program, a Hold felfedezése és a visszatérés tervei.", questions: 5, attempts: { max: 3, used: 1 }, best: 3, timeLimit: 0, points: 50, opensInDays: 0, articles: ["k1"] },
    { id: "m23", after: "m19", track: "general", title: "Fény és sebesség", hint: "Mi a fény sebessége, és mit jelent az idő az űrben?", questions: 5, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 50, opensInDays: 0, articles: [] },
    { id: "m20", after: "m17", track: "general", title: "Egyszeri próba: galaxisok és fekete lyukak", hint: "Csak egyszer tölthetted ki: a Tejútrendszertől a fekete lyukakig.", questions: 4, attempts: { max: 1, used: 0 }, best: null, timeLimit: 0, points: 80, opensInDays: 0, articles: ["k12"] },
    { id: "m22", after: "m21", track: "general", title: "Marsmisszók", hint: "Rovereinek, leszállóegységek és az első emberes Mars-utazás kihívásai.", questions: 6, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 60, opensInDays: 0, articles: [] },
    { id: "m3", track: "astronomer", title: "Csillagász alapvizsga", hint: "Egyetlen próba: mit tudsz az égboltról?", questions: 5, attempts: { max: 1, used: 1 }, best: 5, timeLimit: 0, points: 80, opensInDays: 0, articles: [] },
    { id: "m5", track: "pilot", title: "Pilóta alapvizsga", hint: "Egyetlen próba: készen állsz a felszállásra?", questions: 5, attempts: { max: 1, used: 1 }, best: 5, timeLimit: 0, points: 80, opensInDays: 0, articles: [] },
    { id: "m4", after: "m5", track: "pilot", title: "Orbitális pilótavizsga", hint: "Pályaműveletek, dokkolás, tájékozódás és biztonságos leszállási döntések.", questions: 6, attempts: { max: 3, used: 1 }, best: 4, timeLimit: 5, points: 60, opensInDays: 0, articles: ["k4"] },
    { id: "m7", track: "engineer", title: "Mérnök alapvizsga", hint: "Egyetlen próba: hogyan működik egy űrhajó?", questions: 5, attempts: { max: 1, used: 0 }, best: null, timeLimit: 0, points: 80, opensInDays: 0, articles: [] },
    { id: "m6", after: "m7", track: "engineer", title: "Űrmérnöki rendszerek", hint: "Energia, hőszabályozás, szerkezeti terhelések és hibabiztos fedélzeti rendszerek.", questions: 6, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k3"] },
    { id: "m9", track: "doctor", title: "Orvos alapvizsga", hint: "Egyetlen próba: hogyan maradhat egészséges a legénység?", questions: 5, attempts: { max: 1, used: 0 }, best: null, timeLimit: 0, points: 80, opensInDays: 0, articles: [] },
    { id: "m8", after: "m9", track: "doctor", title: "Űrorvosi protokoll", hint: "A legénység egészsége, sürgősségi ellátás és az űrrepülés élettani hatásai.", questions: 6, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k9"] },
    { id: "m11", track: "biologist", title: "Biológus alapvizsga", hint: "Egyetlen próba: hogyan él az élet az űrben?", questions: 5, attempts: { max: 1, used: 0 }, best: null, timeLimit: 0, points: 80, opensInDays: 0, articles: [] },
    { id: "m10", after: "m11", track: "biologist", title: "Asztrobotanikus küldetés", hint: "Növénytermesztés zárt rendszerekben, mikrogravitációban és távoli világokon.", questions: 6, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k8"] },
    { id: "m12", track: "computer", title: "Informatikus alapvizsga", hint: "Egyetlen próba: hogyan gondolkodik egy program?", questions: 5, attempts: { max: 1, used: 1 }, best: 4, timeLimit: 0, points: 80, opensInDays: 0, articles: ["k5"] },
    { id: "m13", after: "m12", track: "computer", title: "Változók és adattípusok", hint: "Számok, szövegek és logikai értékek: mivel dolgozik egy program?", questions: 5, attempts: { max: 3, used: 1 }, best: 5, timeLimit: 0, points: 40, opensInDays: 0, articles: [] },
    { id: "m16", after: "m12", track: "computer", title: "Algoritmusok: keresés és rendezés", hint: "Hogyan találja meg a gép a tűt a szénakazalban?", questions: 7, attempts: { max: 3, used: 0 }, best: null, timeLimit: 6, points: 70, opensInDays: 0, articles: [] },
    { id: "m14", after: "m13", track: "computer", title: "Feltételek és ciklusok", hint: "Elágazások és ismétlések: így dönt és dolgozik a kód.", questions: 6, attempts: { max: 3, used: 2 }, best: 5, timeLimit: 0, points: 60, opensInDays: 0, articles: [] },
    { id: "m15", after: "m14", track: "computer", title: "Függvények és modulok", hint: "Bontsd kisebb, újrahasznosítható részekre a programot.", questions: 6, attempts: { max: 3, used: 0 }, best: null, timeLimit: 0, points: 60, opensInDays: 0, articles: ["k5"] },
  ],
};
