// Classic script (not a module). Mock content for the knowledge base, in Hungarian (default language).
// Read only through window.storage.getKnowledge(). New strings need an entry in seed-en.js.
// `tone` is a chart color token index (1-9), `cover` a gradient key from global.css.

window.SEED_KNOWLEDGE = {
  topics: [
    { id: "solar", name: "Naprendszer", emoji: "🪐", cover: "sunset" },
    { id: "flight", name: "Űrrepülés", emoji: "🚀", cover: "nebula" },
    { id: "life", name: "Élet az űrben", emoji: "🌱", cover: "aurora" },
    { id: "astro", name: "Csillagászat", emoji: "🔭", cover: "void" },
  ],
  tracks: [
    { id: "general", name: "Általános", tone: 3 },
    { id: "astronomer", name: "Csillagász", tone: 1 },
    { id: "pilot", name: "Pilóta", tone: 6 },
    { id: "engineer", name: "Mérnök", tone: 4 },
    { id: "doctor", name: "Orvos", tone: 5 },
    { id: "biologist", name: "Biológus", tone: 9 },
    { id: "computer", name: "Informatikus", tone: 7 },
  ],
  articles: [
    { id: "k1", topic: "solar", track: "general", title: "Ismerd meg a Naprendszert", summary: "Nyolc bolygó, egy csillag és sok különleges szomszéd: így épül fel a kozmikus otthonunk.", minutes: 4, progress: 40, read: false, isNew: false, hasQuiz: true, points: 20 },
    { id: "k2", topic: "solar", track: "general", title: "Üdv a Próbaévadban!", summary: "Így működik az évad: cikkek, kvízek és hat szakma.", minutes: 3, progress: 100, read: true, isNew: false, hasQuiz: false, points: 20 },
    { id: "k3", topic: "flight", track: "engineer", title: "Egy űrhajó mérnöki szemmel", summary: "Energia, hő, rezgés és tartalék rendszerek: mitől marad életben egy űrhajó a világűrben?", minutes: 5, progress: 0, read: false, isNew: true, hasQuiz: true, points: 30 },
    { id: "k4", topic: "flight", track: "pilot", title: "Pályán maradni: a pilóta kézikönyve", summary: "Miért nem esik le az űrállomás, hogyan marad egy műhold pályán, és mitől lesz biztonságos egy dokkolás?", minutes: 5, progress: 0, read: false, isNew: true, hasQuiz: true, points: 30 },
    { id: "k5", topic: "flight", track: "computer", title: "Informatikus: a kód az űrhajón", summary: "Hogyan irányítják a programok az űrhajót?", minutes: 3, progress: 0, read: false, isNew: true, hasQuiz: false, points: 20 },
    { id: "k6", topic: "flight", track: "engineer", title: "Mérnök: ami működik, az repül", summary: "Hogyan épül fel és hogyan marad életben egy űrhajó?", minutes: 3, progress: 0, read: false, isNew: false, hasQuiz: false, points: 20 },
    { id: "k7", topic: "flight", track: "pilot", title: "Pilóta: a felszállás előtt", summary: "Mi kell ahhoz, hogy valaki űrhajót vezessen?", minutes: 3, progress: 100, read: true, isNew: false, hasQuiz: false, points: 20 },
    { id: "k8", topic: "life", track: "biologist", title: "Kertészkedés a világűrben", summary: "Hogyan nő egy saláta, ha nincs lent és fent, és miért fontosak a növények egy hosszú küldetésen?", minutes: 4, progress: 70, read: false, isNew: false, hasQuiz: true, points: 20 },
    { id: "k9", topic: "life", track: "doctor", title: "Az emberi test a súlytalanságban", summary: "Mi történik az izmokkal, a csontokkal és a testnedvekkel az űrben, és hogyan vigyáz a legénység az egészségére?", minutes: 5, progress: 0, read: false, isNew: true, hasQuiz: true, points: 30 },
    { id: "k10", topic: "life", track: "biologist", title: "Biológus: az élet az űrben", summary: "Hogyan nőnek a növények és hogyan él az világűrben?", minutes: 3, progress: 0, read: false, isNew: false, hasQuiz: false, points: 20 },
    { id: "k11", topic: "life", track: "doctor", title: "Orvos: egészség a csillagok között", summary: "Hogyan vigyáz az Orvos a legénységre?", minutes: 3, progress: 0, read: false, isNew: false, hasQuiz: false, points: 20 },
    { id: "k12", topic: "astro", track: "general", title: "Mekkora a világegyetem?", summary: "Gyalog a Holdig, fénysebességgel a csillagokig: távolságok, amelyeket nehéz elképzelni, és trükkök, hogy mégis sikerüljön.", minutes: 3, progress: 100, read: true, isNew: false, hasQuiz: false, points: 20 },
    { id: "k13", topic: "astro", track: "astronomer", title: "Csillagász: az ég térképe", summary: "Mit csinál egy csillagász, és hol kezdd a megfigyelést?", minutes: 3, progress: 100, read: true, isNew: false, hasQuiz: false, points: 20 },
  ],
};
