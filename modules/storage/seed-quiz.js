// Classic script (not a module). Mock questions for the quiz screen, in Hungarian (default
// language). Read only through window.storage.getQuizQuestions(). English versions live in
// seed-en-quiz.js (same shape, zipped by position), so keep both files in step.
//
// sets[quizId] = the quiz's own questions, in order. general = shared pool: any quiz without
// its own set (or with fewer questions than it needs) is filled up from it.
// Question: q = text, o = four options, a = index of the right option, why = the "Miért?" text.

window.SEED_QUIZ = {
  sets: {
    live1: [
      { q: "Mit nevezünk egy fekete lyuk eseményhorizontjának?", o: ["A lyuk legfényesebb gyűrűjét", "Azt a határt, amelyen túlról semmi, még a fény sem tud visszatérni", "A lyukat körülvevő csillagfelhőt", "A lyuk közepén lévő pontot"], a: 1, why: "Az eseményhorizonton belül a szökési sebesség nagyobb a fénysebességnél, ezért onnan semmi sem jöhet vissza. Nem fizikai felület, hanem egy határ." },
      { q: "Hogyan keletkezik a legtöbb csillagtömegű fekete lyuk?", o: ["Két bolygó ütközéséből", "Egy nagy tömegű csillag összeomlásából az élete végén", "Egy üstökös becsapódásából", "A sötét anyag összesűrűsödéséből"], a: 1, why: "Amikor egy nagyon nagy tömegű csillag kifogy a fűtőanyagból, a magja összeomlik, és ha elég nehéz marad, fekete lyukká válik." },
      { q: "Mit látunk valójában a fekete lyukakról a távcsövekkel?", o: ["Magát a lyukat közelről", "A körülötte forgó, felforrósodott anyag fényét és az árnyékot", "A lyuk belsejét", "Semmit, mert láthatatlanok"], a: 1, why: "A lyuk maga nem világít, de a körülötte örvénylő anyag erősen izzik. Az Event Horizon Telescope képe ezt a fényes gyűrűt és a közepén lévő árnyékot mutatta meg." },
      { q: "Mi van a Tejútrendszer közepén?", o: ["Egy hatalmas csillag", "Egy szupernagy tömegű fekete lyuk", "Egy üres térrész", "Egy sötét bolygó"], a: 1, why: "A Sagittarius A* a Nap tömegének körülbelül négymilliószorosa. A közelében keringő csillagok pályájából következtettek a létezésére." },
      { q: "Beleeshet-e a Nap egy fekete lyukba?", o: ["Igen, hamarosan", "Nem: a Nap nem elég nehéz, hogy fekete lyukká váljon, és a közelben sincs ilyen", "Igen, mert minden csillag erre jut", "Csak ha az üstökösök meglökik"], a: 1, why: "A Napból fehér törpe lesz, nem fekete lyuk. A legközelebbi ismert fekete lyuk is több ezer fényévre van tőlünk." },
    ],
    m10: [
      { q: "Mi a legnagyobb kihívás a növénytermesztésben a Nemzetközi Űrállomáson?", o: ["Túl sok a napfény", "A mikrogravitáció: a víz és a gyökerek másképp viselkednek", "A talaj túl nehéz", "Állandó szél fúj"], a: 1, why: "Súlytalanságban a víz nem folyik lefelé, hanem a növény köré gömbölyödik. A gyökereknek ezért külön kell megmutatni, merre van a víz." },
      { q: "Melyik gázt veszik fel a növények a fotoszintézishez?", o: ["Oxigént", "Nitrogént", "Szén-dioxidot", "Héliumot"], a: 2, why: "A növény szén-dioxidból és vízből, fény segítségével cukrot készít, közben oxigént ad le. A zárt űrhajóban ez a körforgás a légzést is segíti." },
      { q: "Mivel juttatják a vizet a gyökerekhez az űrben?", o: ["Esővel", "Gravitációval", "Porózus anyagokkal és szabályozott szivattyúkkal", "Széllel"], a: 2, why: "A porózus anyag a kapillárishatás miatt szívja magába a vizet, a szivattyúk pedig pontosan adagolják, hogy a gyökér se fulladjon meg, se ne száradjon ki." },
      { q: "Milyen színű LED-fény a leghasznosabb a növényeknek?", o: ["Zöld és sárga", "Vörös és kék", "Fehér és lila", "Narancs és szürke"], a: 1, why: "A klorofill főleg a vörös és a kék fényt hasznosítja. Ezért világítanak rózsaszínesen az űrbéli növénynevelő szekrények." },
      { q: "Melyik növényt termesztették és fogyasztották elsőként az ISS-en?", o: ["Paradicsomot", "Búzát", "Salátát", "Almát"], a: 2, why: "2015-ben a vörös római saláta lett az első, amit az űrhajósok az űrben megtermeltek és meg is ettek. Gyorsan nő, és kevés helyet igényel." },
      { q: "Mi a hidropónia?", o: ["Növénytermesztés talaj nélkül, tápoldatban", "Növénytermesztés jégben", "Növények fagyasztva szárítása", "Esővíz gyűjtése"], a: 0, why: "A gyökerek közvetlenül a tápanyagban gazdag vízből szívják fel, amire szükségük van. Kevés vizet és helyet használ, ezért ideális űrhajókra." },
    ],
    m3: [
      { q: "Mivel figyelik a csillagászok a távoli égitesteket?", o: ["Mérleggel", "Távcsővel", "Iránytűvel", "Mikroszkóppal"], a: 1, why: "A távcső összegyűjti a halvány fényt, így láthatóvá teszi azt, amit szabad szemmel nem. A nagy obszervatóriumok tükrei akár több méteresek." },
      { q: "Melyik a Naprendszer legnagyobb bolygója?", o: ["Szaturnusz", "Föld", "Neptunusz", "Jupiter"], a: 3, why: "A Jupiter több mint kétszer olyan nehéz, mint az összes többi bolygó együtt. Akár 1300 Föld is elférne benne." },
      { q: "Mekkora egység a fényév?", o: ["Idő", "Távolság", "Sebesség", "Tömeg"], a: 1, why: "A fényév az a távolság, amit a fény egy év alatt megtesz, ez nagyjából 9,5 billió kilométer. A neve félrevezető, de nem időt mér." },
      { q: "Melyik csillag van a Naphoz legközelebb?", o: ["Szíriusz", "Betelgeuze", "Polarisz", "Proxima Centauri"], a: 3, why: "A Proxima Centauri 4,2 fényévre van tőlünk. A leggyorsabb űrszondánknak is több tízezer évbe telne eljutni oda." },
      { q: "Minek nevezzük a galaxist, amelyben a Naprendszer van?", o: ["Androméda", "Tejútrendszer", "Nagy Magellán-felhő", "Üstökös"], a: 1, why: "A Tejútrendszer több száz milliárd csillagból álló spirálgalaxis. A Nap az egyik spirálkarjában kering." },
    ],
    m13: [
      { q: "Mire való egy változó a programban?", o: ["Hibát jelez", "Értéket tárol névvel", "Kikapcsolja a gépet", "Képet rajzol"], a: 1, why: "A változó egy névvel ellátott tároló: később a nevével hivatkozhatsz a benne lévő értékre, és közben módosíthatod is." },
      { q: "Melyik logikai érték?", o: ["\"igaz\"", "42", "true", "3.14"], a: 2, why: "A logikai (boolean) típusnak két értéke van: true és false. Az idézőjelben lévő \"igaz\" már szöveg." },
      { q: "Mi az \"5\" + \"3\" eredménye, ha mindkettő szöveg?", o: ["8", "\"53\"", "Hiba", "\"8\""], a: 1, why: "Szövegek között a + összefűz, nem összead. Számként 5 + 3 lenne 8, szövegként \"53\"." },
      { q: "Melyik adattípus tárol tizedes törtet?", o: ["Egész szám", "Logikai érték", "Lebegőpontos szám", "Karakter"], a: 2, why: "A lebegőpontos (float, double) szám tört részt is tud tárolni. Az egész szám csak kerek értékeket." },
      { q: "Melyik érvényes változónév a legtöbb nyelvben?", o: ["2pontszam", "pont szam", "pontszam", "pont-szam"], a: 2, why: "A név nem kezdődhet számmal, és nem tartalmazhat szóközt vagy kötőjelet. A pontszam vagy pont_szam rendben van." },
    ],
  },
  general: [
    { q: "Hány bolygó kering a Nap körül?", o: ["7", "8", "9", "10"], a: 1, why: "A Naprendszerben nyolc bolygó van: Merkúr, Vénusz, Föld, Mars, Jupiter, Szaturnusz, Uránusz és Neptunusz. A Plútót törpebolygónak minősítették át." },
    { q: "Melyik bolygót hívják vörös bolygónak?", o: ["Vénusz", "Mars", "Jupiter", "Merkúr"], a: 1, why: "A Mars felszínén sok a vas-oxid, vagyis a rozsda. Ettől vöröses a por és az ég." },
    { q: "Mi tartja pályán a Holdat a Föld körül?", o: ["A gravitáció", "A mágnesesség", "A napszél", "A légkör"], a: 0, why: "A Föld gravitációja folyamatosan maga felé húzza a Holdat, a Hold oldalirányú sebessége miatt pedig nem zuhan rá, hanem kering körülötte." },
    { q: "Ki lépett először a Holdra?", o: ["Buzz Aldrin", "Jurij Gagarin", "Neil Armstrong", "Alan Shepard"], a: 2, why: "Neil Armstrong 1969. július 21-én, az Apollo–11 küldetés során lépett a Hold felszínére. Buzz Aldrin követte őt." },
    { q: "Körülbelül mennyi idő alatt ér el hozzánk a Nap fénye?", o: ["8 másodperc", "8 perc", "8 óra", "8 nap"], a: 1, why: "A Nap 150 millió kilométerre van, és a fény másodpercenként 300 000 kilométert tesz meg. Ez nagyjából 8 perc 20 másodperc." },
    { q: "Melyik a Naprendszer legforróbb bolygója?", o: ["Merkúr", "Vénusz", "Mars", "Jupiter"], a: 1, why: "A Vénusz sűrű, szén-dioxidos légköre rendkívüli üvegházhatást okoz, a felszín 460 fok fölé hevül. Forróbb, mint a Naphoz közelebbi Merkúr." },
    { q: "Mi az ISS?", o: ["Egy üstökös", "A Nemzetközi Űrállomás", "Egy csillagkép", "Egy rakétatípus"], a: 1, why: "Az ISS egy Föld körül keringő kutatólaboratórium. Folyamatosan űrhajósok élnek rajta, és kb. 90 perc alatt kerüli meg a Földet." },
    { q: "Mi a fekete lyuk?", o: ["Üres tér", "Olyan hely, ahonnan a fény sem tud kiszabadulni", "Sötét bolygó", "Kialudt csillag hamva"], a: 1, why: "A fekete lyukban annyi anyag sűrűsödik össze, hogy a gravitációja még a fényt is visszatartja. Innen a neve." },
  ],
};
