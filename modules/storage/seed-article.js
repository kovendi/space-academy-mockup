// Classic script (not a module). Mock article texts, in Hungarian (default language), plus the English
// dictionary for them (window.SEED_EN_ARTICLE, merged by seed-en.js: load this file before it).
// A body is a list of blocks: { h: "heading" } or a paragraph string; **bold** marks emphasis.
// Articles without their own body use FALLBACK after their summary. Read through storage.getArticle().

window.SEED_ARTICLE = {
  bodies: {
    k2: [
      { h: "Indul az évad!" },
      "A Próbaévad tíz hétig tart. Minden nap új cikk és új kvíz érkezik, és a hét minden napja egy másik témáé: az általános ismereteké vagy az egyik szakmáé.",
      "Hat szakma közül választhatsz: **csillagász, pilóta, mérnök, orvos, biológus** és **informatikus**. Minden szakmának saját ranglistája van.",
      "Cikket olvasni és kvízt kitölteni is pontot ér. A szakmák pontjaiból csillagokat gyűjthetsz: minél több pontod van, annál több csillagos a jelvényed.",
      "Kezdd azzal, hogy elolvasod a bemutatkozó cikkeket, aztán töltsd ki az első kvízt. Jó játékot, űrkutató!",
    ],
  },
  fallback: [
    { h: "A lényeg" },
    "Az űrkutatás egyik legizgalmasabb kérdése, hogy mennyi mindent tudunk már, és mennyi vár még felfedezésre. Egy-egy új felfedezés gyakran évtizedek munkájának az eredménye.",
    "A kutatók **megfigyelnek, mérnek és kísérleteznek**: távcsövekkel, szondákkal és az űrállomás laboratóriumaiban. Az eredményeket aztán világszerte megosztják egymással.",
    { h: "Miért fontos ez nekünk?" },
    "Ami az űrben készül, sokszor a földi életet is megkönnyíti: az űrkutatásból született a gyors fényképezés, a műholdas térkép és sok orvosi eszköz is.",
    "Ha végigolvastad, jöhet a kvíz: ott kiderül, mennyi maradt meg belőle. Jó olvasást, űrkutató!",
  ],
};

window.SEED_EN_ARTICLE = {
  "Indul az évad!": "The season begins!",
  "A Próbaévad tíz hétig tart. Minden nap új cikk és új kvíz érkezik, és a hét minden napja egy másik témáé: az általános ismereteké vagy az egyik szakmáé.": "The Trial Season lasts ten weeks. A new article and a new quiz arrive every day, and each day of the week has its own theme: general knowledge or one of the professions.",
  "Hat szakma közül választhatsz: **csillagász, pilóta, mérnök, orvos, biológus** és **informatikus**. Minden szakmának saját ranglistája van.": "You can choose from six professions: **astronomer, pilot, engineer, doctor, biologist** and **computer scientist**. Every profession has its own leaderboard.",
  "Cikket olvasni és kvízt kitölteni is pontot ér. A szakmák pontjaiból csillagokat gyűjthetsz: minél több pontod van, annál több csillagos a jelvényed.": "Reading an article and finishing a quiz both earn points. You collect stars from the profession points: the more points you have, the more stars your badge has.",
  "Kezdd azzal, hogy elolvasod a bemutatkozó cikkeket, aztán töltsd ki az első kvízt. Jó játékot, űrkutató!": "Start by reading the intro articles, then take your first quiz. Have fun, space explorer!",
  "A lényeg": "The main idea",
  "Az űrkutatás egyik legizgalmasabb kérdése, hogy mennyi mindent tudunk már, és mennyi vár még felfedezésre. Egy-egy új felfedezés gyakran évtizedek munkájának az eredménye.": "One of the most exciting questions of space research is how much we already know and how much is still waiting to be discovered. A single discovery is often the result of decades of work.",
  "A kutatók **megfigyelnek, mérnek és kísérleteznek**: távcsövekkel, szondákkal és az űrállomás laboratóriumaiban. Az eredményeket aztán világszerte megosztják egymással.": "Researchers **observe, measure and experiment**: with telescopes, probes and in the labs of the space station. They then share the results with each other worldwide.",
  "Miért fontos ez nekünk?": "Why does this matter to us?",
  "Ami az űrben készül, sokszor a földi életet is megkönnyíti: az űrkutatásból született a gyors fényképezés, a műholdas térkép és sok orvosi eszköz is.": "What is made for space often makes life on Earth easier too: space research gave us fast cameras, satellite maps and many medical devices.",
  "Ha végigolvastad, jöhet a kvíz: ott kiderül, mennyi maradt meg belőle. Jó olvasást, űrkutató!": "Once you have read it all, the quiz comes next: it shows how much stuck. Happy reading, space explorer!",
};
