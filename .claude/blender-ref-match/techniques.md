# Proven techniques (blender-ref-match)

Loaded from SKILL.md section 10.

## Proven techniques (ninja v3 build, 2026-11-29)

> The ninja v3 build assembled separate parts (`ninja_parts.py`: `limb`, `ball`, `box`,
> `sphere`, `ribbon`, wrap rings). **That approach is superseded** by SKILL.md section 3
> (continuous meshes). Don't use those helpers for new bodies, clothing or accessories.

### Scripts and iteration
- Every pass is a script re-run, never a hand edit: `build_<x>_base.py` (stage A continuous
  body + layer meshes in `REF_<X>`) → `refine_<x>.py` (stage B: loops, hems, folds) →
  `skin_<x>.py` (armature modifier, automatic weights, weight fixes, Data Transfer to layers)
  → `pose_<x>.py`. Each script must be idempotent (it deletes only what it built itself).
- Mesh-editing helpers (extrude a loop, add a supporting loop, derive a layer from body faces,
  roll a hem) go in one shared module in `features/<feature>/blender/`. Pose builders go in a
  side-effect-free module (`katana_poses.py`). Builder scripts guard their work with
  `if __name__ == '__main__':`.
- Hand sculpting is allowed for stage B creases, but save the result (the .blend in the
  scratchpad plus the exported mesh) and note it in the report, since a script re-run won't
  rebuild it.
- Run a file with `exec(open(p).read(), {'__file__': p, '__name__': '__main__'})`, and
  `importlib.reload()` the helper modules each time, because Blender caches imports.
- Edit files with Python or Edit, not BSD `sed -i` (macOS needs `sed -i ''`).

### Looks that work
- **Subdivision Surface + smooth shading** on every continuous mesh, with supporting loops or
  creases where an edge must stay crisp (hems, armor rims). In Blender 5.x use
  `shade_smooth_by_angle` on hard-surface parts only.
- **Rounded masses** (chest, belly, pelvis, shoulders) come from moving the loops of the one body
  mesh, not from added ellipsoids.
- **Cloth** (sash tails, hip flaps): extruded from the sash/jacket boundary loop along a curved
  path, with per-step width, twist and Solidify thickness, never flat boxes or separate
  strips. Weight the flaps to the thigh bones so they follow the legs.
- **Face opening in a hood:** a BOOLEAN DIFFERENCE with an elliptic cylinder along -Y, plus a
  SOLIDIFY (about 2 cm) for the rim. Bake both with `bpy.data.meshes.new_from_object(evaluated)`.
  Never paint the opening by polygon material (it stair-steps).
- **Face:** shaped from the head of the body mesh (not a separate sphere), with material bands (cloth, a near-black eye band,
  a lighter mask). Eyes are emissive ellipsoids placed by a BVH ray cast onto that surface,
  tilted down at the inner end for an angry look.
- **Wraps on a tapered limb:** select the band of limb faces, extrude along normals by ~1.4 cm
  (same segment count as the limb), and add a loop per wrap turn. A separate ring z-fights
  into spikes.
- **Sleeves, not balloons:** a smooth tube arm reads as inflated. Keep the limb lean (measure the
  evaluated radius: thin Skin limbs come out ~1.25x the given radius), and derive the sleeve from
  the *smoothed* surface (`NM.shell(..., level=1)`). The coarse cage sits 1–2 cm outside what you
  see. Fullness grows toward the elbow and sags underneath, with narrow-crest diagonal folds and
  elbow bunching, gathered into the bracer. Export it one-sided (no Solidify): ~1k tris for both.
- **Band tails are cloth:** they leave the knot almost level, then hang with gravity, with ripples
  through the thickness plus a small sideways sway and twist (≤ 25°, or they turn edge-on and
  read as thin straps). For motion they get spring bones: `rig_band_tails.py` puts chains on the
  same paths (parent Head, excluded from the body's bone-heat weights), and Godot's
  `SpringBoneSimulator3D` swings them (`features/ninja/band_tail_springs.gd`). Read simulated
  poses only inside `Skeleton3D.skeleton_updated`, because in `_process` you get the unmodified pose.
- Name the palette with a new prefix per version (`NJ3_*`), and keep strap and cloth colors only
  slightly lighter than the base.

### Pose, balance, floor
- **Weapon grip:** the blade is the hand bone's facing hint, and it ends up square to the hand
  bone. Keep the blade ≥ ~40° from the forearm (hammer grip), and dip the wrist to aim the blade.
  Only a thrust puts the blade in line with the forearm.
- **Both soles on the floor:** after posing, drop the Root so the lowest vertex sits on the
  floor. Then compare the two ankle heights, and sweep a leg parameter numerically (e.g.
  `front_bend` 0.2–0.9) until they match. A floating front foot looks fine from the camera but
  is wrong.
- **CoM:** compare its ground projection with the line between the two foot-contact centres. The
  vertex-centroid shortcut overweights a dense head, so treat it as approximate.
- **Hidden objects are not evaluated:** measure only visible meshes (a hidden mesh reports the
  rest pose).
- **Clip floor consistency:** lock ground-bound clips to the floor of the rig's Idle clip
  (`katana_anims.floor_lock(a, idle_floor())`), not to z = 0, so blends never pop.
- **Clipping check after any proportion change:** for every action and frame, sample the forearm
  and hand bones. Check their distance to the head centre against hood radius + limb radius
  (about 0.34 m for the chibi hood). Fix the guard and overhead poses that go under it.
- **Hit timing:** the `at` / `until` values in `shared/sim.json` are fractions of the clip length.
  Keep the contact frame where they put it.

### Inspection
- `look` with `mode: camera`, `shading: material` for compares. `rendered` with Workbench can
  white out. `target` takes object names, not collection names.
- Each pass: the camera view plus `angles` (front, right, back), then 3–5 concrete differences.

### Export and Godot check (this project)
- Rename the previous mesh (`Ninja_V2`, kept hidden and unselected), and give the new mesh the
  old node name (`Ninja`). Copy the old GLB to `<name>_vN.glb.bak`.
- Select the rig + mesh + attached props, export (`use_selection=True, use_active_scene=True`),
  then set `NinjaProRig.hide_viewport = True` again.
- Verify by parsing the GLB JSON: the animation list (all clips), node names, materials. Then run
  `Godot --headless --path . --import`.
- Render key clips in Godot: a scratch scene under `plans/<x>/.scratch/` (with a `.gitignore` of
  `*`) that instantiates the GLB, `AnimationPlayer.play` + `seek(t, true)`, and saves
  viewport PNGs. Run it windowed with `--rendering-driver opengl3`.
