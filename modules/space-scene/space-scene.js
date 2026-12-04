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
// Media backdrop (all widths, replaces planet/craft): renderSpaceScene({ variant: "video" | "image" | "orbit" }).

window.spaceSceneModule = (function () {
  const CRAFT_SRC = {
    home: "../../assets/scene-rocket.svg",
    profile: "../../assets/scene-satellite.svg",
  };

  function renderVideoScene(src) {
    const root = document.createElement("div");
    root.className = "space-scene space-scene--media";
    root.setAttribute("aria-hidden", "true");
    const video = document.createElement("video");
    video.className = "space-scene-video";
    video.src = src || "../../assets/mission-loop.mp4";
    video.autoplay = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";
    video.tabIndex = -1;
    root.appendChild(video);
    return root;
  }

  function renderImageScene() {
    const root = document.createElement("div");
    root.className = "space-scene space-scene--media";
    root.setAttribute("aria-hidden", "true");
    const img = document.createElement("img");
    img.className = "space-scene-video";
    img.alt = "";
    img.src = "../../assets/orbit.jpg";
    root.appendChild(img);
    return root;
  }

  function renderSpaceScene(props) {
    if (props && props.variant === "video") return renderVideoScene();
    if (props && props.variant === "orbit") return renderVideoScene("../../assets/orbit-loop.mp4");
    if (props && props.variant === "image") return renderImageScene();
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
