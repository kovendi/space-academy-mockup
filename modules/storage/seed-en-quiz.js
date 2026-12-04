// Classic script (not a module). English versions of the quiz questions in seed-quiz.js, same
// shape and same order. Builds window.SEED_EN_QUIZ (Hungarian text -> English text), which
// seed-en.js merges into its dictionary. Load it after seed-quiz.js and before seed-en.js.

(function () {
  const sets = {
    live1: [
      { q: "What do we call the event horizon of a black hole?", o: ["The brightest ring of the hole", "The boundary beyond which nothing, not even light, can return", "The star cloud around the hole", "The point in the middle of the hole"], why: "Inside the event horizon the escape speed is higher than the speed of light, so nothing can come back. It is not a physical surface but a boundary." },
      { q: "How do most stellar-mass black holes form?", o: ["From two planets colliding", "From the collapse of a massive star at the end of its life", "From a comet impact", "From dark matter clumping together"], why: "When a very massive star runs out of fuel its core collapses, and if it stays heavy enough it becomes a black hole." },
      { q: "What do we actually see of black holes with telescopes?", o: ["The hole itself, up close", "The light of the hot matter swirling around it, and the shadow", "The inside of the hole", "Nothing, because they are invisible"], why: "The hole itself does not shine, but the matter swirling around it glows brightly. The Event Horizon Telescope image showed this bright ring and the shadow in its middle." },
      { q: "What is at the center of the Milky Way?", o: ["A huge star", "A supermassive black hole", "An empty region", "A dark planet"], why: "Sagittarius A* is about four million times the mass of the Sun. Its existence was inferred from the orbits of stars circling close to it." },
      { q: "Can the Sun fall into a black hole?", o: ["Yes, soon", "No: the Sun is not heavy enough to become one, and there is none nearby", "Yes, because every star ends up that way", "Only if comets push it"], why: "The Sun will become a white dwarf, not a black hole. Even the nearest known black hole is thousands of light years away." },
    ],
    m10: [
      { q: "What is the biggest challenge of growing plants on the International Space Station?", o: ["Too much sunlight", "Microgravity: water and roots behave differently", "The soil is too heavy", "A constant wind blows"], why: "In weightlessness water does not flow down but balls up around the plant, so the roots have to be shown where the water is." },
      { q: "Which gas do plants take in for photosynthesis?", o: ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"], why: "From carbon dioxide and water, using light, a plant makes sugar and gives off oxygen. In a closed spacecraft this cycle helps breathing too." },
      { q: "How is water delivered to the roots in space?", o: ["With rain", "With gravity", "With porous materials and controlled pumps", "With wind"], why: "Porous material soaks up water by capillary action and pumps dose it precisely, so the root neither drowns nor dries out." },
      { q: "Which colors of LED light are the most useful for plants?", o: ["Green and yellow", "Red and blue", "White and purple", "Orange and gray"], why: "Chlorophyll mostly uses red and blue light. That is why space plant growth cabinets glow pinkish." },
      { q: "Which plant was the first to be grown and eaten on the ISS?", o: ["Tomato", "Wheat", "Lettuce", "Apple"], why: "In 2015 red romaine lettuce became the first crop astronauts grew in space and also ate. It grows fast and needs little room." },
      { q: "What is hydroponics?", o: ["Growing plants without soil, in nutrient solution", "Growing plants in ice", "Freeze-drying plants", "Collecting rainwater"], why: "The roots take what they need straight from nutrient-rich water. It uses little water and space, so it suits spacecraft." },
    ],
    m3: [
      { q: "What do astronomers use to observe distant objects?", o: ["A scale", "A telescope", "A compass", "A microscope"], why: "A telescope gathers faint light, making visible what the naked eye cannot see. The mirrors of big observatories are several meters wide." },
      { q: "Which is the biggest planet of the Solar System?", o: ["Saturn", "Earth", "Neptune", "Jupiter"], why: "Jupiter is more than twice as massive as all the other planets together. About 1300 Earths would fit inside it." },
      { q: "What kind of unit is a light-year?", o: ["Time", "Distance", "Speed", "Mass"], why: "A light-year is the distance light travels in a year, roughly 9.5 trillion kilometers. The name is misleading, but it does not measure time." },
      { q: "Which star is the closest to the Sun?", o: ["Sirius", "Betelgeuse", "Polaris", "Proxima Centauri"], why: "Proxima Centauri is 4.2 light-years away. Even our fastest space probe would need tens of thousands of years to get there." },
      { q: "What is the galaxy that holds the Solar System called?", o: ["Andromeda", "The Milky Way", "Large Magellanic Cloud", "A comet"], why: "The Milky Way is a spiral galaxy of several hundred billion stars. The Sun orbits in one of its spiral arms." },
    ],
    m13: [
      { q: "What is a variable for in a program?", o: ["It reports an error", "It stores a value under a name", "It turns the computer off", "It draws a picture"], why: "A variable is a named container: later you can refer to the value inside by its name, and change it along the way." },
      { q: "Which one is a boolean value?", o: ["\"true\" in quotes", "42", "true", "3.14"], why: "The boolean type has two values: true and false. \"true\" in quotes is already text." },
      { q: "What is \"5\" + \"3\" if both are text?", o: ["8", "\"53\"", "An error", "\"8\""], why: "Between texts, + joins instead of adding. As numbers 5 + 3 would be 8, as text it is \"53\"." },
      { q: "Which data type stores a decimal fraction?", o: ["Integer", "Boolean", "Floating-point number", "Character"], why: "A floating-point number (float, double) can hold a fractional part. An integer only holds whole values." },
      { q: "Which is a valid variable name in most languages?", o: ["2score", "my score", "score", "my-score"], why: "A name cannot start with a digit and cannot contain spaces or hyphens. score or my_score is fine." },
    ],
  };
  const general = [
    { q: "How many planets orbit the Sun?", o: ["7", "8", "9", "10"], why: "The Solar System has eight planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Pluto was reclassified as a dwarf planet." },
    { q: "Which planet is called the red planet?", o: ["Venus", "Mars", "Jupiter", "Mercury"], why: "The Martian surface holds a lot of iron oxide, that is rust. It makes the dust and the sky reddish." },
    { q: "What keeps the Moon in orbit around the Earth?", o: ["Gravity", "Magnetism", "The solar wind", "The atmosphere"], why: "Earth's gravity keeps pulling the Moon towards itself, while the Moon's sideways speed makes it circle instead of crashing down." },
    { q: "Who was the first person to walk on the Moon?", o: ["Buzz Aldrin", "Yuri Gagarin", "Neil Armstrong", "Alan Shepard"], why: "Neil Armstrong stepped onto the Moon on July 21, 1969, during the Apollo 11 mission. Buzz Aldrin followed him." },
    { q: "About how long does the light of the Sun take to reach us?", o: ["8 seconds", "8 minutes", "8 hours", "8 days"], why: "The Sun is 150 million kilometers away and light travels 300,000 kilometers a second. That is about 8 minutes 20 seconds." },
    { q: "Which is the hottest planet of the Solar System?", o: ["Mercury", "Venus", "Mars", "Jupiter"], why: "The thick carbon dioxide atmosphere of Venus causes an extreme greenhouse effect, heating the surface above 460 degrees. It is hotter than Mercury, which is closer to the Sun." },
    { q: "What is the ISS?", o: ["A comet", "The International Space Station", "A constellation", "A rocket type"], why: "The ISS is a research laboratory orbiting the Earth. Astronauts live on it all the time, and it circles the planet in about 90 minutes." },
    { q: "What is a black hole?", o: ["Empty space", "A place from which not even light can escape", "A dark planet", "The ashes of a burnt-out star"], why: "So much matter is packed into a black hole that its gravity holds back even light. Hence the name." },
  ];

  const dict = {};
  function pair(hu, en) {
    if (!hu || !en) return;
    dict[hu.q] = en.q;
    dict[hu.why] = en.why;
    hu.o.forEach((text, i) => { dict[text] = en.o[i]; });
  }
  const seed = window.SEED_QUIZ || { sets: {}, general: [] };
  Object.keys(sets).forEach((id) => (seed.sets[id] || []).forEach((hu, i) => pair(hu, sets[id][i])));
  seed.general.forEach((hu, i) => pair(hu, general[i]));
  window.SEED_EN_QUIZ = dict;
})();
