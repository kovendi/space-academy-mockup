// Classic script (not a module) — pages are opened via file://, which blocks
// ES module imports, so this attaches its API to `window` instead.
//
// Decorative animated space scene (twinkling stars, planet with ring and
// moon, floating craft) for the wide-layout heroes. Hidden below 720px of
// container width; needs a `container: page / inline-size` ancestor.
//
// Usage in a page (the hero must be position: relative; overflow: hidden,
// its own content position: relative so it sits above the scene):
//   <link rel="stylesheet" href="../../modules/space-scene/space-scene.css" />
//   <script src="../../modules/space-scene/space-scene.js"></script>
//   <script>
//     hero.prepend(window.spaceSceneModule.renderSpaceScene({ variant: "home" })); // "home" | "profile"
//   </script>

window.spaceSceneModule = (function () {
  const CRAFT_SRC = {
    home: "../../assets/scene-rocket.svg",
    profile: "../../assets/scene-satellite.svg",
  };

  function renderSpaceScene(props) {
    const variant = props && props.variant === "profile" ? "profile" : "home";

    const root = document.createElement("div");
    root.className = `space-scene space-scene--${variant}`;
    root.setAttribute("aria-hidden", "true");

    const stars = document.createElement("div");
    stars.className = "space-scene-stars";

    const planet = document.createElement("div");
    planet.className = "space-scene-planet";
    const ring = document.createElement("div");
    ring.className = "space-scene-ring";
    const moon = document.createElement("div");
    moon.className = "space-scene-moon";
    planet.appendChild(ring);
    planet.appendChild(moon);

    const craft = document.createElement("img");
    craft.className = "space-scene-craft";
    craft.alt = "";
    craft.src = CRAFT_SRC[variant];

    root.appendChild(stars);
    root.appendChild(planet);
    root.appendChild(craft);
    return root;
  }

  return { renderSpaceScene };
})();
