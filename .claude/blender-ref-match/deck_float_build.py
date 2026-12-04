import bpy, math, random
from mathutils import Vector

# Starship deck: weightless astronauts float and drift in front of a panoramic window (zero-g).
# Loop = 240 frames @ 24 fps (10 s). Every motion is a closed path with periods dividing 240.
NAME = "DeckWalk"
FR = 240

old = bpy.data.scenes.get(NAME)
if old:
    bpy.data.scenes.remove(old)
sc = bpy.data.scenes.new(NAME)
bpy.context.window.scene = sc
sc.frame_start, sc.frame_end = 1, FR
sc.render.fps = 24
sc.render.resolution_x, sc.render.resolution_y = 1280, 720
try:
    sc.render.engine = "BLENDER_EEVEE"
except TypeError:
    pass
coll = sc.collection


def mat(name, color, rough=0.5, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(f"DK_{name}")
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


M = {
    "floor": mat("floor", (0.05, 0.065, 0.09), 0.35, 0.6),
    "seam": mat("seam", (0.015, 0.02, 0.03), 0.6, 0.5),
    "wall": mat("wall", (0.07, 0.09, 0.13), 0.5, 0.7),
    "frame": mat("frame", (0.14, 0.17, 0.23), 0.35, 0.85),
    "dark": mat("dark", (0.03, 0.035, 0.045), 0.5, 0.6),
    "pipe": mat("pipe", (0.3, 0.32, 0.38), 0.3, 1.0),
    "blue": mat("blue", (0.2, 0.5, 1), 0.5, 0, (0.25, 0.55, 1.0), 6),
    "cyan": mat("cyan", (0.3, 0.9, 1), 0.5, 0, (0.3, 0.9, 1.0), 5),
    "amber": mat("amber", (1, 0.55, 0.1), 0.5, 0, (1.0, 0.55, 0.1), 5),
    "green": mat("green", (0, 1, 0.4), 0.5, 0, (0.1, 1.0, 0.5), 6),
    "lamp": mat("lamp", (1, 1, 1), 0.5, 0, (0.75, 0.88, 1.0), 3.5),
    "star": mat("star", (1, 1, 1), 0.5, 0, (1, 1, 1), 18),
    "planet": mat("planet", (0.05, 0.18, 0.6), 0.55, 0, (0.05, 0.18, 0.7), 0.35),
    "moon": mat("moon", (0.6, 0.6, 0.62), 0.8, 0, (0.4, 0.4, 0.42), 0.8),
    "holo": mat("holo", (0.3, 0.9, 1), 0.5, 0, (0.3, 0.9, 1.0), 4),
    "crate": mat("crate", (0.16, 0.2, 0.26), 0.45, 0.6),
    "suit": mat("suit", (0.85, 0.87, 0.92), 0.55),
    "suit2": mat("suit2", (0.5, 0.54, 0.64), 0.6),
    "visor": mat("visor", (0.01, 0.03, 0.08), 0.04, 0.3),
    "a_orange": mat("a_orange", (0.9, 0.35, 0.08), 0.5),
    "a_teal": mat("a_teal", (0.05, 0.6, 0.6), 0.5),
    "a_yellow": mat("a_yellow", (0.95, 0.75, 0.1), 0.5),
    "a_red": mat("a_red", (0.8, 0.12, 0.15), 0.5),
    "a_violet": mat("a_violet", (0.45, 0.3, 0.9), 0.5),
}


def fin(o, m, smooth=False):
    o.data.materials.append(M[m])
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def box(name, loc, size, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    return fin(o, m)


def sph(name, loc, r, m, scale=(1, 1, 1), seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    return fin(o, m, True)


def cyl(name, loc, r, depth, m, rot=(0, 0, 0), verts=24):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    return fin(o, m, True)


def down_limb(name, r, length, m):
    # cylinder hanging down from its origin (origin = joint)
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=length, vertices=12)
    o = bpy.context.active_object
    o.name = name
    for v in o.data.vertices:
        v.co.z -= length / 2
    return fin(o, m, True)


def empty(name, parent=None, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    coll.objects.link(e)
    if parent:
        e.parent = parent
    e.location = loc
    return e


def adopt(o, parent):
    o.parent = parent
    o.matrix_parent_inverse = __import__('mathutils').Matrix.Identity(4)
    return o


# ---------------------------------------------------------------- environment
box("Floor", (0, 2, -0.1), (44, 30, 0.2), "floor")
for i in range(-22, 23):
    box(f"SeamX{i}", (i * 1.0, 2, 0.002), (0.03, 30, 0.004), "seam")
for j in range(-12, 17):
    box(f"SeamY{j}", (0, j * 1.0 + 0.5, 0.002), (44, 0.03, 0.004), "seam")
# glowing guide lines + hazard edge along the window
for y, m in ((2.0, "blue"), (9.4, "amber")):
    box(f"Guide{y}", (0, y, 0.006), (44, 0.07, 0.012), m)
box("Guide2b", (0, 8.1, 0.006), (44, 0.04, 0.012), "blue")

# back wall with panoramic window
WY = 11.0
box("WallLow", (0, WY, 0.6), (44, 0.4, 1.2), "wall")
box("WallHigh", (0, WY, 5.3), (44, 0.4, 1.4), "wall")
box("Sill", (0, WY - 0.3, 1.25), (44, 0.35, 0.1), "frame")
box("Header", (0, WY - 0.3, 4.55), (44, 0.35, 0.1), "frame")
for i in range(-7, 8):
    box(f"Mull{i}", (i * 3.0, WY - 0.1, 2.9), (0.26, 0.4, 3.4), "frame")
for i in range(-14, 15):
    box(f"WallLed{i}", (i * 1.5, WY - 0.22, 0.45), (0.5, 0.02, 0.05), "blue" if i % 3 else "cyan")
# consoles along the wall
for cx in (-7.5, -3.4, 4.2, 7.8):
    box(f"Con{cx}", (cx, WY - 1.0, 0.5), (1.6, 0.7, 1.0), "frame")
    box(f"ConTop{cx}", (cx, WY - 1.15, 1.02), (1.5, 0.5, 0.06), "wall", rot=(-0.4, 0, 0))
    for k in range(6):
        box(f"ConScr{cx}{k}", (cx - 0.6 + k * 0.24, WY - 1.12, 1.05 + 0.04), (0.16, 0.012, 0.1),
            ["blue", "green", "amber", "cyan"][k % 4], rot=(-0.4, 0, 0))
# outside: planet, moon, stars
sph("Planet", (-4.5, 30, 6), 11, "planet", seg=64)
sph("Moon", (9.0, 34, 11.5), 2.2, "moon", seg=32)
rs = random.Random(11)
for i in range(140):
    x = rs.uniform(-24, 24); z = rs.uniform(0.3, 20)
    if (x + 4.5) ** 2 + (z - 6) ** 2 < 12.5 ** 2:
        continue
    sph(f"Star{i}", (x, 40, z), rs.uniform(0.05, 0.14), "star", seg=6)

# ceiling ribs + lamps + pipes
box("Ceiling", (0, 5, 6.0), (44, 22, 0.2), "wall")
for i in range(-7, 8):
    box(f"Rib{i}", (i * 3.0, 5, 5.7), (0.3, 22, 0.35), "frame")
    box(f"RibLamp{i}", (i * 3.0 + 1.5, 5.2, 5.58), (0.8, 3.0, 0.04), "lamp")
for k, x in enumerate((-4.0, 4.0)):
    for z in (5.1, 5.3):
        cyl(f"Pipe{k}{z}", (x, 8, z), 0.09, 22, "pipe", rot=(math.pi / 2, 0, 0))

# holo table (centre)
TX, TY = 0.5, 6.2
cyl("TableBase", (TX, TY, 0.45), 0.7, 0.9, "frame", verts=32)
cyl("TableTop", (TX, TY, 0.93), 0.95, 0.08, "wall", verts=32)
cyl("TableRing", (TX, TY, 0.975), 0.8, 0.012, "cyan", verts=48)
holo = empty("HoloRoot", loc=(TX, TY, 1.45))
bpy.ops.mesh.primitive_ico_sphere_add(radius=0.38, subdivisions=2, location=(TX, TY, 1.45))
hm = bpy.context.active_object
hm.name = "HoloModel"
fin(hm, "holo")
hm.scale = (1.0, 1.0, 0.8)
adopt(hm, holo)
hm.location = (0, 0, 0)
bpy.ops.mesh.primitive_torus_add(major_radius=0.55, minor_radius=0.012, location=(TX, TY, 1.45))
ring = bpy.context.active_object
ring.name = "HoloRing"
fin(ring, "cyan")
adopt(ring, holo)
ring.location = (0, 0, 0)
ring.rotation_euler = (0.5, 0, 0)

# crates
for i, (cx, cy, s) in enumerate(((7.2, 4.2, 0.9), (7.9, 4.9, 0.7), (-8.0, 3.2, 0.8), (-6.8, 3.6, 0.6))):
    box(f"Crate{i}", (cx, cy, s / 2), (s, s, s), "crate", rot=(0, 0, 0.2 * i))
    box(f"CrateBand{i}", (cx, cy, s / 2), (s * 1.02, s * 0.12, s * 1.02), "amber", rot=(0, 0, 0.2 * i))

# ---------------------------------------------------------------- astronauts
ACC = ["a_orange", "a_teal", "a_yellow", "a_red", "a_violet", "a_orange", "a_teal", "a_yellow"]


def make_walker(idx, acc):
    root = empty(f"W{idx}")
    parts = [
        sph(f"W{idx}Torso", (0, 0, 1.28), 0.23, "suit", (1.0, 0.72, 1.2)),
        sph(f"W{idx}Belly", (0, 0.01, 1.02), 0.2, "suit2", (1.0, 0.75, 0.7)),
        sph(f"W{idx}Pack", (0, -0.2, 1.3), 0.19, "suit2", (0.95, 0.55, 1.15)),
        sph(f"W{idx}Helmet", (0, 0.03, 1.72), 0.23, "suit", seg=32),
        sph(f"W{idx}Visor", (0, 0.14, 1.72), 0.185, "visor", (0.95, 0.65, 0.8), seg=32),
        cyl(f"W{idx}Collar", (0, 0.01, 1.52), 0.15, 0.07, acc),
        box(f"W{idx}Chest", (0, 0.13, 1.34), (0.2, 0.05, 0.14), acc),
    ]
    for p in parts:
        adopt(p, root)
    pv = {}
    for s, side in ((-1, "L"), (1, "R")):
        hip = empty(f"W{idx}Hip{side}", root, (s * 0.11, 0, 0.92))
        th = down_limb(f"W{idx}Th{side}", 0.085, 0.46, "suit")
        adopt(th, hip)
        knee = empty(f"W{idx}Knee{side}", hip, (0, 0, -0.46))
        sh = down_limb(f"W{idx}Sh{side}", 0.075, 0.44, "suit2")
        adopt(sh, knee)
        bt = sph(f"W{idx}Boot{side}", (s * 0.11, 0.05, 0.05), 0.1, "dark" if False else acc, (0.9, 1.5, 0.7), seg=12)
        adopt(bt, knee)
        bt.location = (0, 0.05, -0.43)
        shd = empty(f"W{idx}Sh{side}d", root, (s * 0.27, 0, 1.45))
        ua = down_limb(f"W{idx}Ua{side}", 0.06, 0.3, "suit")
        adopt(ua, shd)
        el = empty(f"W{idx}El{side}", shd, (0, 0, -0.3))
        fa = down_limb(f"W{idx}Fa{side}", 0.055, 0.28, "suit2")
        adopt(fa, el)
        hd = sph(f"W{idx}Hand{side}", (0, 0, 0), 0.06, acc, seg=10)
        adopt(hd, el)
        hd.location = (0, 0, -0.3)
        pv[side] = (hip, knee, shd, el)
    return root, pv


def hold(root, pv, ph_off=0.0):
    """Weightless pose helper: returns a function that sets the limb pose for phase u."""
    def pose(f, u, k):
        ph = 2 * math.pi * (k * u + ph_off)
        for side, s in (("L", -1), ("R", 1)):
            hip, knee, shd, el = pv[side]
            hip.rotation_euler = (-0.35 + 0.18 * math.sin(ph + s), 0.06 * s, 0)
            knee.rotation_euler = (-0.55 + 0.15 * math.sin(ph + s + 1.2), 0, 0)
            shd.rotation_euler = (-0.5 + 0.2 * math.sin(ph + 2 * s), -s * (0.65 + 0.12 * math.sin(ph + s)), 0)
            el.rotation_euler = (-0.5 + 0.15 * math.sin(ph + 0.8 * s), 0, 0)
            for e in (hip, knee, shd, el):
                e.keyframe_insert("rotation_euler", frame=f)
    return pose


def drift(idx, acc, c, rx, rz, ry, tilt, k_pos, ph0, dirn=1, k_limb=2, yaw0=0.0):
    """One floating astronaut. Pivot at the body centre; closed lazy path (all periods divide FR):
    a slow ellipse in x/z plus a gentle depth sway, slow pitch/roll tumble, sway of the limbs."""
    root, pv = make_walker(idx, acc)
    piv = empty(f"P{idx}")
    root.parent = piv
    root.location = (0, 0, -1.05)
    pose = hold(root, pv, ph0)
    for f in range(1, FR + 1):
        u = (f - 1) / FR
        a = 2 * math.pi * (k_pos * u + ph0)
        piv.location = (c[0] + rx * math.cos(a * dirn), c[1] + ry * math.sin(2 * a), c[2] + rz * math.sin(a * dirn))
        piv.rotation_euler = (tilt * math.sin(a + 1.0), 0.6 * tilt * math.sin(a * 2 + 0.3),
                              math.pi + yaw0 + 0.35 * math.sin(a + 2.0))
        piv.keyframe_insert("location", frame=f)
        piv.keyframe_insert("rotation_euler", frame=f)
        pose(f, u, k_limb)
    return piv


# floating crew: centre (x, y, z), path radii, tilt, cycles per loop (1 or 2), phase
FL = [
    ((-4.6, 2.6, 2.6), 0.9, 0.30, 0.5, 0.30, 1, 0.00, 1, 2, 0.15),
    ((-1.2, 4.6, 3.3), 0.8, 0.25, 0.5, 0.25, 1, 0.35, -1, 2, -0.10),
    ((2.6, 2.2, 2.3), 1.0, 0.35, 0.5, 0.35, 1, 0.65, 1, 2, 0.20),
    ((5.6, 4.0, 3.0), 0.8, 0.28, 0.4, 0.30, 1, 0.15, -1, 2, -0.25),
    ((-7.2, 4.4, 3.2), 0.7, 0.25, 0.4, 0.28, 1, 0.80, 1, 2, 0.05),
]
for widx, (c, rx, rz, ry, tilt, kp, ph0, dr, kl, yaw0) in enumerate(FL):
    drift(widx, ACC[widx % len(ACC)], c, rx, rz, ry, tilt, kp, ph0, dr, kl, yaw0)

# loose items drifting in the air (tablet, bottle): a real zero-g cabin has these
for i, (c, k) in enumerate((((-6.8, 4.4, 4.1), 1), ((5.0, 6.6, 4.3), 2), ((1.8, 3.3, 3.9), 1))):
    it = box(f"Loose{i}", c, (0.22, 0.015, 0.15) if i != 1 else (0.06, 0.06, 0.2), "holo" if i == 0 else "amber")
    for f in range(1, FR + 1):
        u = (f - 1) / FR
        a = 2 * math.pi * (k * u + 0.3 * i)
        it.location = (c[0] + 0.25 * math.cos(a), c[1], c[2] + 0.18 * math.sin(a))
        it.rotation_euler = (a, 0.5 * i, a * 0.5 * k)
        it.keyframe_insert("location", frame=f)
        it.keyframe_insert("rotation_euler", frame=f)

# handrails (yellow-grey, like on a station) along the ceiling ribs and the wall consoles
for i, x in enumerate((-9.0, -3.0, 3.0, 9.0)):
    cyl(f"Rail{i}", (x + 0.0, 5.0, 5.35), 0.035, 18, "amber", rot=(math.pi / 2, 0, 0), verts=10)
    for yy in (-1.0, 3.0, 7.0, 10.0):
        box(f"RailStay{i}{yy}", (x, yy, 5.5), (0.05, 0.05, 0.3), "pipe")
for i, x in enumerate((-9.0, -6.0, 0.0, 6.0, 9.5)):
    cyl(f"WRail{i}", (x, WY - 0.45, 1.5), 0.03, 2.0, "pipe", rot=(0, math.pi / 2, 0), verts=10)

# holo spin (periods divide 240)
for f in range(1, FR + 1):
    u = (f - 1) / FR
    holo.rotation_euler = (0, 0, 2 * math.pi * 2 * u)
    holo.keyframe_insert("rotation_euler", frame=f)
    ring.rotation_euler = (0.5 + 0.12 * math.sin(2 * math.pi * 3 * u), 0, 2 * math.pi * u)
    ring.keyframe_insert("rotation_euler", frame=f)

for o in sc.objects:
    if o.animation_data and o.animation_data.action:
        try:
            for fc in o.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
        except Exception:
            pass

# ---------------------------------------------------------------- world / lights / camera
w = bpy.data.worlds.new("DK_World")
w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = (0.01, 0.015, 0.03, 1)
bg.inputs["Strength"].default_value = 1
sc.world = w


def light(name, kind, loc, energy, color, rot=None, size=1.0):
    d = bpy.data.lights.new(name, kind)
    d.energy = energy
    d.color = color
    if kind == "AREA":
        d.size = size
    o = bpy.data.objects.new(name, d)
    coll.objects.link(o)
    o.location = loc
    if rot:
        o.rotation_euler = rot
    return o


light("Top1", "AREA", (-4, 3, 5.3), 1800, (0.65, 0.78, 1.0), (0, 0, 0), 5)
light("Top2", "AREA", (5, 4, 5.3), 1800, (0.65, 0.78, 1.0), (0, 0, 0), 5)
light("FrontFill", "AREA", (0, -3, 4.5), 900, (0.85, 0.92, 1.0), (math.radians(75), 0, 0), 8)
light("TableGlow", "POINT", (TX, TY, 1.4), 160, (0.3, 0.9, 1.0))
light("WindowFill", "AREA", (-3, 9.5, 3.0), 250, (0.3, 0.5, 1.0), (math.radians(90), 0, 0), 6)

sun_d = bpy.data.lights.new("Sun", "SUN")
sun_d.energy = 0.5
sun_d.color = (1.0, 0.85, 0.7)
sun = bpy.data.objects.new("Sun", sun_d)
coll.objects.link(sun)
sun.rotation_euler = (math.radians(105), 0, math.radians(-25))

cd = bpy.data.cameras.new("DK_Cam")
cd.lens = 34
cam = bpy.data.objects.new("DK_Cam", cd)
coll.objects.link(cam)
cam.location = (0, -9.0, 3.2)
tgt = Vector((0, 8, 1.6))
cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
sc.camera = cam
bpy.context.view_layer.update()
print("built", len(sc.objects))
