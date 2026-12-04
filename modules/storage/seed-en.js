// Classic script (not a module). English versions of the Hungarian mock content in
// seed-*.js. The seeds stay Hungarian (the default language); storage.js passes
// everything it returns through window.SEED_EN.localize(), which leaves the data
// untouched in Hungarian and swaps each known string for its English text when the
// app language is "en". Link this file before storage.js.
//
// New mock string in a seed-*.js -> add the exact same string here as a key.
// Pattern rules (RULES) handle generated strings: [regex, (match, ...groups) => string].

window.SEED_EN = (function () {
  const DICT = {
    "Üdv az appban: ismerd meg az újdonságokat": "Welcome: see what is new in the app",
    "Három tipp a gyors induláshoz": "Three tips to get started fast",
    "Mi változott a legutóbbi frissítésben?": "What changed in the latest update?",
    "Újdonság": "New",
    "Tippek": "Tips",
    "Hírek": "News",
    "Első elem": "First item",
    "Második elem": "Second item",
    "Harmadik elem": "Third item",
    "Rövid leírás az első elemről.": "A short description of the first item.",
    "Rövid leírás a második elemről.": "A short description of the second item.",
    "Rövid leírás a harmadik elemről.": "A short description of the third item.",
    "Üdvözlünk!": "Welcome!",
    "A fiókod elkészült, jó böngészést.": "Your account is ready, enjoy the app.",
    "Új funkció érhető el": "A new feature is available",
    "Nézd meg a beállításokat.": "Have a look at the settings.",
    "Felnőtt": "Adult",
    "Diák": "Student",
    "Középiskolás": "High schooler",
    "Egyetemista": "University student",
    "Tanár": "Teacher",
    "3. szezon": "Season 3",
    "Kvízbajnok": "Quiz champion",
    "Fejezz be különböző kvízeket.": "Finish different quizzes.",
    "Hibátlan": "Flawless",
    "Kvízek, amelyeken minden kérdésre jól válaszoltál.": "Quizzes where you answered every question correctly.",
    "Tudásgyűjtő": "Knowledge collector",
    "Olvass végig különböző cikkeket.": "Read different articles to the end.",
    "Kitartó": "Persistent",
    "Hány napig voltál egymás után aktív.": "How many days in a row you were active.",
    "Pontvadász": "Point hunter",
    "Az összes valaha szerzett pontod, minden szezonból.": "All the points you have ever earned, from every season.",
    "Csillaggyűjtő": "Star collector",
    "A szakmákban szerzett csillagaid összesen, minden szezonból.": "All the profession stars you earned, from every season.",
    "Sokoldalú": "All-rounder",
    "Hány szakmában szereztél legalább 1 csillagot.": "In how many professions you earned at least 1 star.",
    "Toborzó": "Recruiter",
    "Sikeres meghívásaid: a meghívott befejezte az első kvízét.": "Your successful invites: the invitee finished their first quiz.",
    "Csapatjátékos": "Team player",
    "A legénységednek szerzett pontjaid összesen.": "Total points you earned for your crew.",
    "Veterán": "Veteran",
    "Hány szezonban játszottál legalább 1 kvízt.": "In how many seasons you played at least 1 quiz.",
    "Élmezőny": "Elite",
    "Hány szezont zártál a kategóriád legjobb 10%-ában.": "How many seasons you finished in the top 10% of your category.",
    "Bajnok": "Champion",
    "Hány szezont zártál a kategóriád első három helyén.": "How many seasons you finished in your category's top three.",
    "Csillagász": "Astronomer",
    "Pilóta": "Pilot",
    "Mérnök": "Engineer",
    "Orvos": "Doctor",
    "Biológus": "Biologist",
    "Informatikus": "Computer scientist",
    "Úttörő": "Pioneer",
    "Játszottál a legelső szezonban.": "You played in the very first season.",
    "Naprendszer": "Solar system",
    "Rakéták": "Rockets",
    "Csillagászat": "Astronomy",
    "Űrhajózás": "Spaceflight",
    "Exobolygók": "Exoplanets",
    "Hogyan születnek a fekete lyukak?": "How are black holes born?",
    "Miért vörös a Mars?": "Why is Mars red?",
    "Hogyan száll fel egy rakéta?": "How does a rocket lift off?",
    "Élet az exobolygókon?": "Life on exoplanets?",
    "Egy nap a Nemzetközi Űrállomáson": "A day on the International Space Station",
    "Fekete lyukak – villámkvíz": "Black holes – lightning quiz",
    "Vörös bolygó – kvíz": "Red planet quiz",
    "Rakétafizika – kvíz": "Rocket science quiz",
    "Űrállomás – kvíz": "Space station quiz",
    "Orbit Rókák": "Orbit Foxes",
    "Űrrepülés": "Spaceflight",
    "Élet az űrben": "Life in space",
    "Általános": "General",
    "Ismerd meg a Naprendszert": "Get to know the Solar System",
    "Nyolc bolygó, egy csillag és sok különleges szomszéd: így épül fel a kozmikus otthonunk.": "Eight planets, one star and many special neighbours: this is how our cosmic home is built.",
    "Üdv a Próbaévadban!": "Welcome to the Trial Season!",
    "Így működik az évad: cikkek, kvízek és hat szakma.": "How the season works: articles, quizzes and six professions.",
    "Egy űrhajó mérnöki szemmel": "A spacecraft through an engineer's eyes",
    "Energia, hő, rezgés és tartalék rendszerek: mitől marad életben egy űrhajó a világűrben?": "Power, heat, vibration and backup systems: what keeps a spacecraft alive in space?",
    "Pályán maradni: a pilóta kézikönyve": "Staying in orbit: the pilot's handbook",
    "Miért nem esik le az űrállomás, hogyan marad egy műhold pályán, és mitől lesz biztonságos egy dokkolás?": "Why the space station does not fall, how a satellite stays in orbit, and what makes docking safe.",
    "Informatikus: a kód az űrhajón": "Computer scientist: code on the spacecraft",
    "Hogyan irányítják a programok az űrhajót?": "How do programs steer the spacecraft?",
    "Mérnök: ami működik, az repül": "Engineer: if it works, it flies",
    "Hogyan épül fel és hogyan marad életben egy űrhajó?": "How is a spacecraft built and how does it stay alive?",
    "Pilóta: a felszállás előtt": "Pilot: before liftoff",
    "Mi kell ahhoz, hogy valaki űrhajót vezessen?": "What does it take to fly a spacecraft?",
    "Kertészkedés a világűrben": "Gardening in space",
    "Hogyan nő egy saláta, ha nincs lent és fent, és miért fontosak a növények egy hosszú küldetésen?": "How does a lettuce grow with no up or down, and why do plants matter on a long mission?",
    "Az emberi test a súlytalanságban": "The human body in weightlessness",
    "Mi történik az izmokkal, a csontokkal és a testnedvekkel az űrben, és hogyan vigyáz a legénység az egészségére?": "What happens to muscles, bones and body fluids in space, and how does the crew look after their health?",
    "Biológus: az élet az űrben": "Biologist: life in space",
    "Hogyan nőnek a növények és hogyan él az élet a világűrben?": "How do plants grow and how does life survive in space?",
    "Orvos: egészség a csillagok között": "Doctor: health among the stars",
    "Hogyan vigyáz az Orvos a legénységre?": "How does the doctor look after the crew?",
    "Mekkora a világegyetem?": "How big is the universe?",
    "Gyalog a Holdig, fénysebességgel a csillagokig: távolságok, amelyeket nehéz elképzelni, és trükkök, hogy mégis sikerüljön.": "On foot to the Moon, at light speed to the stars: distances that are hard to imagine, and tricks to picture them anyway.",
    "Csillagász: az ég térképe": "Astronomer: the map of the sky",
    "Mit csinál egy csillagász, és hol kezdd a megfigyelést?": "What does an astronomer do, and where do you start observing?",
    "Az űrkutatás története": "History of space exploration",
    "Szputnyiktól a mai űrállomásokig: a legfontosabb mérföldkövek.": "From Sputnik to today's space stations: the key milestones.",
    "Távolságok a világegyetemben": "Distances in the universe",
    "Fényév, csillagtávolságok és a méretek, amiket nehéz elképzelni.": "Light years, star distances and sizes that are hard to picture.",
    "Üstökösök és aszteroidák": "Comets and asteroids",
    "A Naprendszer vándorai: honnan jönnek, és mekkora veszélyt jelentenek?": "The wanderers of the Solar System: where do they come from and how dangerous are they?",
    "A Nap és a csillagok": "The Sun and the stars",
    "Hogyan világít a Nap, és mi történik egy csillag életében?": "How does the Sun shine and what happens in the life of a star?",
    "Holdra szállás": "Moon landing",
    "Az Apollo-program, a Hold felfedezése és a visszatérés tervei.": "The Apollo program, exploring the Moon and the plans to return.",
    "Fény és sebesség": "Light and speed",
    "Mi a fény sebessége, és mit jelent az idő az űrben?": "What is the speed of light and what does time mean in space?",
    "Egyszeri próba: galaxisok és fekete lyukak": "One-shot trial: galaxies and black holes",
    "Csak egyszer tölthetted ki: a Tejútrendszertől a fekete lyukakig.": "You can take it only once: from the Milky Way to black holes.",
    "Marsmisszók": "Mars missions",
    "Rovereinek, leszállóegységek és az első emberes Mars-utazás kihívásai.": "Rovers, landers and the challenges of the first crewed trip to Mars.",
    "Kozmikus alapismeretek": "Cosmic basics",
    "Általános küldetés a Naprendszerről, az űrkutatásról és az univerzumról.": "A general mission about the Solar System, space exploration and the universe.",
    "Egyszeri próba: Naprendszer és pályák": "One-shot trial: Solar System and orbits",
    "Csak egyszer tölthetted ki, ezért előbb olvasd el a két kapcsolódó cikket.": "You can take it only once, so read the two related articles first.",
    "Csillagász alapvizsga": "Astronomer basic exam",
    "Egyetlen próba: mit tudsz az égboltról?": "One try: what do you know about the sky?",
    "Orbitális pilótavizsga": "Orbital pilot exam",
    "Pályaműveletek, dokkolás, tájékozódás és biztonságos leszállási döntések.": "Orbital maneuvers, docking, navigation and safe landing decisions.",
    "Pilóta alapvizsga": "Pilot basic exam",
    "Egyetlen próba: készen állsz a felszállásra?": "One try: are you ready for liftoff?",
    "Űrmérnöki rendszerek": "Spacecraft engineering systems",
    "Energia, hőszabályozás, szerkezeti terhelések és hibabiztos fedélzeti rendszerek.": "Power, thermal control, structural loads and fail-safe onboard systems.",
    "Mérnök alapvizsga": "Engineer basic exam",
    "Egyetlen próba: hogyan működik egy űrhajó?": "One try: how does a spacecraft work?",
    "Űrorvosi protokoll": "Space medicine protocol",
    "A legénység egészsége, sürgősségi ellátás és az űrrepülés élettani hatásai.": "Crew health, emergency care and the physiological effects of spaceflight.",
    "Orvos alapvizsga": "Doctor basic exam",
    "Egyetlen próba: hogyan maradhat egészséges a legénység?": "One try: how can the crew stay healthy?",
    "Asztrobotanikus küldetés": "Astrobotany mission",
    "Növénytermesztés zárt rendszerekben, mikrogravitációban és távoli világokon.": "Growing plants in closed systems, in microgravity and on distant worlds.",
    "Biológus alapvizsga": "Biologist basic exam",
    "Egyetlen próba: hogyan él az élet az űrben?": "One try: how does life survive in space?",
    "Változók és adattípusok": "Variables and data types",
    "Számok, szövegek és logikai értékek: mivel dolgozik egy program?": "Numbers, text and booleans: what does a program work with?",
    "Feltételek és ciklusok": "Conditions and loops",
    "Elágazások és ismétlések: így dönt és dolgozik a kód.": "Branches and repeats: how code decides and works.",
    "Függvények és modulok": "Functions and modules",
    "Bontsd kisebb, újrahasznosítható részekre a programot.": "Break the program into smaller, reusable parts.",
    "Algoritmusok: keresés és rendezés": "Algorithms: searching and sorting",
    "Hogyan találja meg a gép a tűt a szénakazalban?": "How does a machine find a needle in a haystack?",
    "Informatikus alapvizsga": "Computer scientist basic exam",
    "Egyetlen próba: hogyan gondolkodik egy program?": "One try: how does a program think?",
    "Élő adás: mi történik egy fekete lyuk szélén?": "Live broadcast: what happens at the edge of a black hole?",
    "Dr. Szabó Márta asztrofizikus élőben mesél a fekete lyukakról, és válaszol a kérdéseidre. A kvíz az adásról szól: aki ott volt, könnyebben válaszol.": "Astrophysicist Dr. Márta Szabó talks about black holes live and answers your questions. The quiz is about the broadcast: whoever was there answers more easily.",
    "Dr. Szabó Márta": "Dr. Márta Szabó",
    "Asztrofizikus": "Astrophysicist",
    "Élő kvíz: fekete lyukak": "Live quiz: black holes",
    "Az élő adásról szól: aki végignézte, könnyen válaszol. Csak az adás alatt és utána egy rövid ideig játszható.": "It is about the live broadcast: whoever watched it all answers easily. Playable only during the broadcast and for a short while after.",
  };
  Object.assign(DICT, window.SEED_EN_CREW || {});
  Object.assign(DICT, window.SEED_EN_QUIZ || {});
  Object.assign(DICT, window.SEED_EN_ARTICLE || {});
  const RULES = [];
  const cache = {};

  function translate(text) {
    if (Object.prototype.hasOwnProperty.call(DICT, text)) return DICT[text];
    if (Object.prototype.hasOwnProperty.call(cache, text)) return cache[text];
    let result = text;
    for (const [pattern, build] of RULES) {
      const match = pattern.exec(text);
      const built = match ? build.apply(null, match) : null;
      if (built) {
        result = built;
        break;
      }
    }
    cache[text] = result;
    return result;
  }

  function isEnglish() {
    return !!(window.i18n && window.i18n.getLanguage() === "en");
  }

  function deep(value) {
    if (typeof value === "string") return translate(value);
    if (Array.isArray(value)) return value.map(deep);
    if (value && typeof value === "object") {
      const copy = {};
      Object.keys(value).forEach((key) => {
        copy[key] = key === "url" || key === "link" || key === "icon" || key === "gradient" ? value[key] : deep(value[key]);
      });
      return copy;
    }
    return value;
  }

  // Returns `value` unchanged in the default language, an English copy in English.
  function localize(value) {
    return isEnglish() ? deep(value) : value;
  }

  return { localize, translate };
})();
