# Background animation (Blender looping video backdrops)

How to make and wire a looping 3D-rendered video background for a screen. First used on the crew create/edit page (`assets/crew-forge-loop.mp4`). Existing loops: `assets/cabin-loop.mp4` (profile, 240 frames / 10 s, `cabin_build.py`; the older `sleep-loop.mp4` is no longer wired), `assets/deck-loop.mp4` (crew screen, starship deck with small walking astronauts, 240 frames / 10 s, build script `.claude/blender-ref-match/deck_build.py`; a weightless/floating variant was tried and is kept as `deck_float_build.py`, not wired), `assets/mission-loop.mp4` (login, `space-scene` "video"), `assets/orbit-loop.mp4` (`space-scene` "orbit").

## Concept per screen (idea list)

| Screen | Scene idea | File |
|---|---|---|
| Crew create / edit | Astronaut welding a hull plate inside the ship ("you are building something") | `assets/crew-forge-loop.mp4` (done) |
| Login | Mission-control / space loop | `assets/mission-loop.mp4` (done) |
| Orbit hero | Planet from orbit | `assets/orbit-loop.mp4` (done) |
| Crew (browse / home) | Small astronauts walking across a starship deck in front of a panoramic window | `assets/deck-loop.mp4` (done) |
| Mission (saga map) | Ship flies into the infinite; star streaks + light gates rush past around the centre, so the map in the middle stays the focus | `assets/warp-loop.mp4` (done, `.claude/blender-ref-match/warp_build.py`, 144 frames) |
| Home (mission control) | Realistic ISS-like station (no fiction): docked Crew Dragon / Soyuz / Cygnus, sun-tracking solar wings, robotic arm + spacewalker, Earth limb | `assets/dock-loop.mp4` (done, `.claude/blender-ref-match/dock_build.py`, 144 frames) |
| Profile | Neutral astronaut potters around the cabin (walk cycle with IK legs), stops mid-room, glances at and faces the viewer, waves, then walks back; Earth window, console, lockers, plant, floating dust. Keep the walk within about +-1.3 m of centre: a portrait phone crops to the middle ~25% of the width | `assets/cabin-loop.mp4` (done, `.claude/blender-ref-match/cabin_build.py`, 240 frames) |
| Knowledge base | Starship library: astronauts read books / tablets (one floating cross-legged with orbiting holo panels, page turns, writing at a desk), shelves + Earth window | `assets/library-loop.mp4` (done, `.claude/blender-ref-match/library_build.py`, 144 frames) |
| (new) | Pick the verb of the screen: build, repair, scan, launch, study | — |

## Video spec

- 1280x720, 24 fps, 144 frames (6 s), H.264 `yuv420p`, no audio, `+faststart`, ~0.5 MB.
- **Camera distance (recurring mistake: too close).** Frame a wide establishing shot: figures should fill only about 10-15% of the frame height (cabin loop: camera 13 m back, lens 26, set enlarged to match), with the whole room visible (walls, shelves, floor) and empty margin around the action. A close, hero-style framing is unreadable once the page's scrim, blur and cards sit on top, and `object-fit: cover` crops and zooms further. Start about 8 m from the action with a 26-28 mm lens, check with `look(mode="camera")`, and pull back rather than push in. Do not go so far that the floor is empty (library: camera 8 m back, lens 28, 1.8 m high).
- The action sits in the centre of the frame: `object-fit: cover` crops the sides on a portrait phone.
- Loops may be longer than 6 s (deck: 240 frames) when the action needs it; every periodic value must then divide the frame count. Walkers cross the frame and wrap off-screen, or circle a prop.
- Seamless loop: every animated value is periodic over 144 frames (sin(2*pi*f/144) or periods that divide 144: 18, 24, 36, 48, 72). Render frames 1..144, frame 145 equals frame 1.
- Keep the dark, cool palette (dark navy walls, blue-white light, orange accents) so the app UI stays readable in both themes.

## Blender pipeline (live Blender via MCP, Blender 5.4 alpha)

1. Never touch existing scenes. Create a new one: `bpy.data.scenes.new("<Name>")` and `bpy.context.window.scene = sc`. Restore the previous scene at the end.
2. Build with a script file (reproducible). Crew-forge source: `.claude/blender-ref-match/crewforge_build.py` (primitives only: boxes, spheres, cylinders; materials via Principled BSDF looked up by node type).
   - Limbs: cylinder with origin at its base, long axis +Z, length 1, scaled per frame; direction by `to_track_quat("Z","Y")`. Two-bone IK in plain Python (`ik()`), keyframed every frame, linear interpolation.
   - Sparks: ~34 tiny emissive spheres, ballistic path (velocity + gravity), spawn period from the divisors of 144, scale to ~0 when dead. Deterministic randomness: `random.Random(index*1000 + spawn_frame % 144)`.
   - Flicker: weld light energy and glow scale keyed with random 0.6-1.25 per frame. LEDs blink with sin.
   - Light: dim cool fill + warm rim + the animated point light as the main source. Check with `look(mode="camera")` and iterate on camera until the face/visor and action are visible and centred.
3. Gotchas in Blender 5.x:
   - `render.engine` only offers `BLENDER_EEVEE`; there is no bloom. `image_settings.file_format` has no `FFMPEG` any more, so render a PNG sequence and encode with ffmpeg.
   - Do not render the animation inside the live Blender (it blocks the MCP server). Save the scene with `bpy.data.libraries.write("x.blend", {scene}, fake_user=True)`, then render headless: `Blender -b x.blend --python render.py` with `bpy.ops.render.render(animation=True, scene="<Name>")`, run in the background (~1 s/frame at 48 EEVEE samples). Set `render.filepath` to `frames/f_` first.
4. Encode with a fake bloom (glow) in ffmpeg. The `format=gbrp` before `blend` is required, otherwise the colours turn purple:

```
ffmpeg -y -framerate 24 -i frames/f_%04d.png \
  -vf "format=gbrp,split[a][b];[b]gblur=sigma=14[bl];[a][bl]blend=all_mode=screen:all_opacity=0.4,format=yuv420p" \
  -c:v libx264 -crf 24 -preset slow -movflags +faststart -an assets/<name>-loop.mp4
```

5. Check one frame: `ffmpeg -i out.mp4 -vf "select=eq(n\,60)" -vframes 1 chk.png`.

## Page wiring (file:// safe, classic scripts, no fetch)

HTML, first child of the page wrapper:

```html
<video class="<page>-bg" src="../../assets/<name>-loop.mp4" autoplay muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1"></video>
```

CSS (reference: `pages/crew-create/crew-create.css`, `pages/login/login.css`):

- Page wrapper: `position: relative; isolation: isolate; min-height: 100%`.
- Long, scrolling pages (knowledge, list-heavy screens): an absolute full-height video is stretched to the whole page height and `cover` zooms far in. Wrap it: `.x-bg-wrap { position: absolute; inset: 0; z-index: -2 }` with the video inside as `position: sticky; top: 0; height: 100dvh; max-height: 100%; object-fit: cover` (reference: `pages/knowledge/knowledge.css`).
- Video: `position: absolute; inset: 0; z-index: -2; width/height: 100%; object-fit: cover; pointer-events: none`.
- Scrim `::before` on the wrapper, `z-index: -1`, a vertical gradient of `color-mix(in srgb, var(--color-background) N%, transparent)` (about 70% at the top, 25% in the middle, 55% at the bottom). Colours only from tokens, so both themes work.
- Cards above the video can go translucent: `background: color-mix(in srgb, var(--color-background) 55%, transparent); backdrop-filter: var(--backdrop-blur)`.
- `@media (prefers-reduced-motion: reduce) { .<page>-bg { display: none; } }`.
- Alternative for hero blocks: `window.spaceSceneModule.renderSpaceScene({ variant: "video" | "orbit" })` (takes a fixed src; extend `renderVideoScene(src)` if a new loop should be reusable as a variant).

## After adding a loop

- Run `python3 ~/.claude/skills/mockup-maker/scripts/verify.py`.
- Add the file to the table above and a line in the screen's `docs/*-ui.md`.
- Keep the Blender build script next to the others in `.claude/blender-ref-match/`.
- Update-history row and `APP_VERSION` bump only on push (project rule).

## Open points

- The astronaut is made of simple rounded primitives. A more detailed or generated character (or a cartoon style) would be a separate pass.
- Not yet checked on a real phone: video autoplay under iOS Low Power Mode (muted + playsinline is set, but the OS may block it), file size on mobile data.
