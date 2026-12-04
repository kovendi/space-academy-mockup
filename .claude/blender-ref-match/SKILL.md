---
name: blender-ref-match
description: Recreate or match a reference image (look, pose, prop, character or scene) in the live Blender through the Blender MCP, with a breakdown first, a continuous sculpted base mesh (no stacked primitives) shown before refinement, layered clothing with real folds and hems, a screenshot compare loop, anatomy/balance and taekwondo/katana checks, and a game-ready GLB export. Use when the user gives a reference image and asks to build, model, pose, match or "make it look like this" in Blender, or runs /blender-ref-match. Also for "csináld meg Blenderben", "olyan legyen mint a képen", pose a ninja like the picture.
---

# Blender reference match

Goal: a Blender result that reads like the reference from the reference's camera angle, is
physically believable, and imports cleanly into Godot. Work in small, checked steps. Never
guess what the scene looks like: look at it.

## Default pipeline (always, without being asked)

Run the whole pipeline by default, in this order, showing a `look` image after each pass.
Don't stop after the base mesh to ask whether to go on:
1. **Connected base mesh (stage A, section 3):** the body and every clothing layer as continuous
   meshes with the right proportions and silhouette (head/hood shape, torso masses, thigh and
   boot size, sash fall). **Show it** (`look` camera + front + side in the reply) before step 3.
2. **Combat pose with real physics:** pose the actual rig (not the rest pose), with the support
   leg, both knees bent, hip turn, and the weapon hand and free hand placed (sections 4–5). Both
   soles on the floor, CoM checked.
3. **Refinement (stage B, section 3):** folds, hems, creases, layer edges, face, armor,
   accessories, weapons, materials, material contrast, light.
4. **Rig compatibility:** run every existing clip of the rig with the new mesh. Check limb-vs-head
   clipping and the floor height, and fix the pose scripts that clip.
5. **Export and Godot check:** back up the old GLB, export, verify the clips and node names, then
   import and render a few clips in Godot (section 10).
Ask only for real product decisions (proportions that would change the rig, a gameplay-visible
part). Report what still differs, honestly, every pass.

## 0. Setup (every session)

1. `get_addon_status` (Blender version, generators) and `get_scene_info` (what already exists).
2. Note the existing objects and collections. **Never delete or overwrite existing scene items
   unless the user asks.** New work goes in its own collection, `REF_<Subject>`.
3. Before a risky change to an existing object (a remesh, a modifier apply, posing a shared
   rig), save a backup: `bpy.ops.wm.save_as_mainfile(filepath=..., copy=True)` into the
   scratchpad, or duplicate the object into a hidden `_backup` collection.
4. In this project, check for existing build scripts first: `features/<feature>/blender/*.py`
   (for example `features/ninja/blender/rig_pose.py` has the posing helpers for `NinjaProRig`:
   body faces -Y, up is +Z). Reuse and extend them. Never write a second copy of a helper.

## 1. Reference breakdown (before touching Blender)

Study the image and give the user a short breakdown and plan (about 10 to 15 lines):

| Aspect | What to note |
|---|---|
| Silhouette | The overall shape as a flat black fill: the main masses, negative space, the line of action |
| Proportions | Height in heads (game chibi ≈ 3–4, stylized ≈ 6, realistic ≈ 7.5), limb ratios, prop size vs body |
| Stance / anatomy | Which foot or feet carry the weight, hip and shoulder angle, torso twist, head direction |
| Main parts | A list of parts to build, largest first |
| Palette | 3–6 key colors as approximate linear RGB, plus which part has which color |
| Surface | Matte, satin or glossy (roughness guess), metal or not, flat or toon shading, outlines |
| Lighting | Key light direction and color, fill and rim lights, shadow softness |
| Camera | Eye level, low or high angle, approximate focal length (wide ≈ 24 mm, normal ≈ 50 mm, tele ≈ 85 mm+) |
| Key details | 3–5 details that sell the look (a headband tail, a sword glint, a sash knot) |
| Unclear | Anything hidden or ambiguous, and the assumption you will make |

Then give the plan: connected base mesh (shown), then pose, then folds/hems/details, then
materials and lighting, then export.
If the request is ambiguous in a way that changes the work (a new model or posing the existing
rig, a still pose or an animation), ask one question. Otherwise proceed.

## 2. Match the camera first

Compare from the same view as the reference, or the compare loop lies.
- Create `REF_Camera`. Set the focal length from the breakdown, and match the height and angle.
- Load the reference as the camera background (`cam.data.background_images`, `show_background_images = True`)
  or as an image empty behind the subject, so every `look` compares directly against it.
- Set the render resolution to the reference's aspect ratio.

## 3. Continuous mesh modeling (no primitive kit-bashing)

**Forbidden:** building a body, garment or accessory by stacking or overlapping separate
primitives: raw cubes/boxes, plain cylinders, spheres used as buttons or masses, torus/ring
wraps, flat box strips. A primitive may only be the *starting cage* of one mesh that is then
reshaped by extrude, loop cuts, inset and bevel until no primitive shape is left.

**Modifier stack** on every organic/cloth mesh: Mirror (X, clipping + merge on, for symmetric
parts; apply it before asymmetric edits) → Subdivision Surface (viewport 2, export level 1) →
smooth shading. Hold sharp edges with supporting loops or edge creases, not extra objects.

### Stage A: connected base shape (then show it)
1. **Body:** one continuous mesh from one cage: extrude the neck, arms, legs, hands and feet
   from the torso. Edge loops around every joint (2–3 at elbows, knees, hips, shoulders) so it
   deforms. Quads only, poles away from joints.
2. **Clothing layers:** each layer (under-suit, jacket/gi, pants, hood, sash/belt, wraps) is its
   own continuous mesh *derived from the body*: duplicate the body faces the garment covers
   (`Shift+D`, `P` separate), push them out (Shrinkwrap offset or scale along normals) and give
   them thickness with Solidify (0.5–2 cm). Each outer layer sits outside the one below
   (no z-fighting, no intersections), with looser volume where cloth hangs (sleeves, pant legs).
3. Match proportions and silhouette (section 6 silhouette check). No folds or fine detail yet.
4. **Show it:** `look` from `REF_Camera` + front + side, put the images in the reply with a
   short list of what is still missing. Then continue to stage B (the default pipeline runs on
   unless the user asked to review the base first).

### Stage B: refinement on the same meshes
- **Hems and layer edges:** extrude the open boundary loop inward/upward and roll it back
  (a turned-over hem), add a supporting loop so the subdivision keeps the edge crisp. Overlap
  lapels and jacket fronts with a real thickness step.
- **Folds and creases:** add loop cuts along the stress lines (from joints, the sash knot, the
  grip) and pull edges to form the folds: compression folds inside elbows and knees, tension
  folds from the knot, hanging folds under the sleeves. Then sculpt (Multires, Cloth / Crease /
  Draw Sharp / Smooth brushes) for secondary creases. Fold direction must follow gravity and the pose.
- **Belts, sashes, wraps, straps:** extrude from a loop of the garment or limb mesh (select the
  band of faces, extrude along normals), never a torus around it. Knots and tails are one
  continuous mesh extruded along the path, with thickness, twist and tapered ends.
- **Accessories** (mask, armor plates, guards, headband): duplicate the body/garment faces where
  they sit, separate, Solidify, bevel the rims. Buttons, rivets and stitches are inset +
  extruded faces or sculpt/normal detail, not spheres or cylinders.
- **Game budget:** a character stays ≲ 8–12k triangles at the exported subdivision level.
  Detail too fine for that is baked into a normal map from the high level (one extra texture
  read, no extra draw call). Estimate the client cost (CLAUDE.md performance rule).

### General
- Naming: `<Subject>_<Layer>` (`Ninja_Body`, `Ninja_Jacket`, `Ninja_Sash`). One mesh per layer,
  not per rigid part.
- Real-world scale: 1 unit = 1 m. A character is 1.6–1.9 m tall unless the reference is stylized.
- Origin: a character at the ground point between the feet, a prop at its grip or base.
- Do not start stage B until the stage A silhouette check passes.

## 4. Anatomy and movement physics

### Balance (check it with numbers, not by eye)
- The center of mass (CoM) projected to the ground must fall inside the support polygon (the
  floor area under the supporting foot or feet). On one leg, it falls over the ball and middle of
  that foot.
- Dynamic poses (mid-kick, a slash, knockback) may lean the CoM up to about one foot length
  past support, but only in the direction of motion, and the pose must show the momentum that
  carries it.
- Check it with the CoM snippet (step 8). Report the offset in cm.

### Joint limits (approximate active range, in degrees)
| Joint | Limit |
|---|---|
| Neck | flex 50 / ext 60 / turn ±70 / tilt ±40 |
| Spine (whole) | flex 80 / ext 30 / twist ±45 / side ±35 |
| Shoulder | flex 180 / ext 50 / abduct 180 / rotate ±90 |
| Elbow | 0–150, **never hyperextends** (no backward bend) |
| Wrist | flex 80 / ext 70 / deviation ±25 |
| Hip | flex 120 (trained kicker: 140) / ext 30 / abduct 45 (trained: 90+) / rotate ±45 |
| Knee | 0–150, bends one way only, **never sideways** |
| Ankle | dorsi 20 / plantar 50 |

A pose past these limits is a bug, except for a deliberate stylized smear frame the user asked
for. Check that the elbows and knees bend in the plane their joint allows, not a twisted kink.

### Motion cues (a still pose must imply motion)
- A clear **line of action**: one readable curve from the head through the spine to the
  supporting leg.
- **Opposition**: the shoulders counter-rotate against the hips, and the free arm
  counterbalances a kicking leg.
- **Follow-through and secondary motion**: sashes, headband tails, hair and cloth trail
  *behind* the motion arc and lag 2–4 frames in animation. Overlapping parts settle after the
  main body stops.
- **Arcs**: hands, feet and blade tips travel on arcs, not straight lines (except a thrust).
- For animation, key anticipation, contact and recovery. Exaggerate the key poses slightly so
  they read at game camera distance.
- Read the pose from the target camera: a limb pointing straight at the camera foreshortens
  away. Rotate the pose slightly so the action reads in silhouette.

## 5. Taekwondo and katana combat principles (when combat or poses are involved)

### Kicks (taekwondo)
- **Power comes from the hips.** The kick is a hip rotation and the leg follows. Roundhouse
  (dollyo chagi): the hip turns over and the knee points at the target before it snaps.
- **The supporting foot pivots** on its ball: about 90° for a roundhouse, about 180° (heel
  toward the target) for a side kick (yeop chagi). An unpivoted supporting foot is a bug.
- **Chamber**: the knee lifts first and the shin folds tight, then extends to the target.
- **Supporting leg**: slightly bent (10–20°), never locked. The torso leans away from a high
  kick to counterbalance it, by up to 30–45° for a head-height side kick.
- **Spinning kicks** (back kick, spinning hook): the head turns first and the eyes find the
  target, then the shoulders, hips and leg follow. Keep a tight spin axis over the supporting foot.
- **Guard**: the hands stay up near the chin or chest, and the free arm counterbalances.
- **Knockback, the receiving fighter**: the impact point leads the body, the head and limbs lag,
  the CoM leaves the support polygon in the push direction, and the feet slide or leave the ground.

### Katana
- **Two-handed grip**: the right hand just below the tsuba (guard), the left hand at the kashira
  (pommel end), about a fist apart. The left hand gives most of the power.
- **Single-handed**: shorter reach and a bigger body turn. The free hand guards or counterbalances.
- **Edge alignment (hasuji)**: the blade edge lies in the plane of the cut. A flat-side
  "slap" is a bug.
- **Cut arcs**: kesa-giri (diagonal, shoulder to opposite hip), yoko (horizontal), and
  shomen (vertical). The tip travels the widest arc. Show it as a trail if needed.
- **The body leads the blade**: hips, then shoulders, then arms, then the tip. Arms extend at
  contact, and the cut finishes past the target (follow-through to a low or middle guard).
- **Reach**: the blade (about 70 cm), the arms and a step (okuri-ashi, a sliding step) set
  the distance. The tip, not the hands, reaches the target.
- **Stance transitions**: keep the weight about 60/40 front, the feet about shoulder-width, and
  the knees soft. Every transition passes through a balanced frame.
- **Thrust (tsuki)**: a straight line from the hips, with the blade in line with the forearm.

## 6. Visual inspection loop

After every key step (the stage A base mesh, the main pose, each major detail, materials, lighting):

1. Run `look` (`get_viewport_screenshot` on older versions of the add-on) from the `REF_Camera`
   view. Use a small `max_size` (about 512) for routine checks and a larger one for the final
   compare.
2. Also run a quick **orthographic front and side** check for balance and hidden kinks.
3. **Silhouette check**: temporarily give the subject a flat black emission (or use the
   workbench renderer with flat lighting), compare the shape against the reference, then
   restore the materials.
4. Write 3–5 concrete differences, for example "the left elbow is 20° too straight" or "the
   headband tail is too short and points up instead of trailing". Fix the largest one first.
5. Stop when the silhouette, pose and palette match and the physics checks pass, or after
   about 6 passes. Then report what still differs and ask.

Fix existing objects in place. Never "start over" by deleting the user's items.

## 7. Game-ready hygiene

- **Names**: English, descriptive. `Ninja_Body`, not `Cube.003`. Collections per subject. Unique
  material names per asset (prefix them, like `NJ2_Red` in `build_ninja.py`).
- **Transforms**: apply scale and rotation (`transform_apply(scale=True, rotation=True)`) on
  meshes before export, except objects parented to a rig, whose rest pose must not change.
- **Pivots**: the character's origin is at the floor between the feet, and a prop's origin is
  at its grip or mount point.
- **Materials**: Principled BSDF. Set colors on node inputs (`Base Color`), not on
  `diffuse_color`, which only changes the viewport. Find nodes by type, not by name. Keep the
  material count low, and no unused slots.
- **Geometry**: continuous meshes (section 3), a whole character ≲ 8–12k triangles at the
  exported subdivision level, a prop ≈ 200–1.5k, no non-manifold edges, normals facing
  outward, no layer intersecting the one below it.
- **Rig**: an existing rig keeps its bone names, so the Godot animations keep working. Skin the
  continuous meshes with automatic weights, then fix the weights at shoulders, elbows, hips and
  knees; clothing layers get the body's weights (Data Transfer) so they move with it. Check the
  deformation in every clip.
- **Animations**: one action per move, named in snake_case (`roundhouse_kick`), at the
  project's frame rate. Push the actions to NLA tracks before export.
- **Export**: `bpy.ops.export_scene.gltf(filepath=..., export_format='GLB', use_selection=True,
  export_apply=True, export_yup=True)`. Export only the asset, not the reference camera or the
  backup collection.
- **Location**: export to the folder of the feature that uses it (`features/<feature>/<name>.glb`).
  If the export replaces an existing GLB, keep a `.glb.bak` copy first, as `features/ninja/` does.
- **Reproducibility**: save the bpy code that built the asset as a script in
  `features/<feature>/blender/<step>.py` (English comments, **max 300 lines per file**, so split
  big builds into steps). Executing the scripts in order must rebuild the asset.
- After export, check the import in Godot if possible: the scale, the facing direction, the
  material colors and the animations listed.

## 8. Snippets

Approximate center of mass (uses the mesh volume of each part; a mesh is about 1 kg/L, so the
density cancels out). Run it through `execute_blender_code`:

```python
import bpy, bmesh
from mathutils import Vector
def com(objs):
    total, acc = 0.0, Vector()
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        if o.type != 'MESH': continue
        bm = bmesh.new(); bm.from_object(o, dg); bm.transform(o.matrix_world)
        v = abs(bm.calc_volume(signed=True)) or 1e-6
        c = sum((x.co for x in bm.verts), Vector()) / max(len(bm.verts), 1)
        total += v; acc += c * v; bm.free()
    return acc / total
objs = bpy.data.collections['REF_Subject'].all_objects
c = com(objs)
print('CoM', tuple(round(x, 3) for x in c))
```

Then compare `c.xy` with the ground contact points of the supporting foot or feet (the lowest
vertices of the foot meshes).

To read the joint angle between two bones (for the limit table), use
`math.degrees(b1.y_axis.angle(b2.y_axis))` on the pose bones' world matrices.

## 9. Report to the user

At the end, give:
- a final `look` screenshot from `REF_Camera`, next to the reference,
- what matches, what differs, and why (a limitation or an assumption),
- the CoM offset and any joint near its limit,
- the files written (the GLB and the scripts) and what still needs a Godot check.

## 10. Proven techniques

Read [techniques.md](techniques.md) before building: scripts and iteration, pose/balance/floor,
inspection, and the export + Godot check for this project.
