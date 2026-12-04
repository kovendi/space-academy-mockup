import bpy, math, random
from mathutils import Vector

# Starship deck: small astronauts walk across a promenade in front of a panoramic window.
# Loop = 240 frames @ 24 fps (10 s). Walkers cross the frame (wrap happens off-screen) or circle the holo table.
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


def animate(root, pv, pos_fn, yaw_fn, N, off, amp=0.46):
    for f in range(1, FR + 1):
        u = (f - 1) / FR
        ph = 2 * math.pi * (N * u + off)
        x, y = pos_fn(u)
        root.location = (x, y, 0.025 * abs(math.sin(ph)) )
        root.rotation_euler = (0, 0, yaw_fn(u))
        root.keyframe_insert("location", frame=f)
        root.keyframe_insert("rotation_euler", frame=f)
        for side, sgn in (("L", 1), ("R", -1)):
            hip, knee, shd, el = pv[side]
            a = amp * math.sin(ph) * sgn
            hip.rotation_euler = (a, 0, 0)
            kb = 0.95 * max(0.0, math.cos(ph) * sgn) ** 1.2
            knee.rotation_euler = (-kb, 0, 0)
            shd.rotation_euler = (-0.55 * math.sin(ph) * sgn, 0, 0)
            el.rotation_euler = (-0.35 - 0.2 * max(0, -math.sin(ph) * sgn), 0, 0)
            for e in (hip, knee, shd, el):
                e.keyframe_insert("rotation_euler", frame=f)


# crossing walkers: (y depth, direction, off(position phase), gait offset, cycles)
CROSS = [
    (3.4, 1, 0.00, 0.0, 10),
    (4.6, -1, 0.30, 0.3, 10),
    (7.4, 1, 0.52, 0.1, 10),
    (8.6, -1, 0.78, 0.6, 10),
    (2.6, -1, 0.62, 0.8, 10),
]
L = 15.0
widx = 0
for (y, d, poff, goff, N) in CROSS:
    root, pv = make_walker(widx, ACC[widx % len(ACC)])
    def pos_fn(u, y=y, d=d, poff=poff):
        return (d * (L * ((u + poff) % 1.0) - L / 2), y)
    animate(root, pv, pos_fn, lambda u, d=d: -d * math.pi / 2, N, goff, math.asin(min(1, L / N / 3.6)))
    widx += 1
# circling walkers around the holo table (radius ~2.0)
for (r, d, th0, goff) in ((2.0, 1, 0.0, 0.0), (2.0, 1, math.pi, 0.5)):
    root, pv = make_walker(widx, ACC[widx % len(ACC)])
    def pos_fn(u, r=r, d=d, th0=th0):
        a = th0 + d * 2 * math.pi * u
        return (TX + r * math.cos(a), TY + r * math.sin(a))
    def yaw_fn(u, d=d, th0=th0):
        a = th0 + d * 2 * math.pi * u
        return a + (0 if d > 0 else math.pi)
    animate(root, pv, pos_fn, yaw_fn, 8, goff)
    widx += 1
# static duty officer by a console
root, pv = make_walker(widx, "a_red")
root.location = (4.2, WY - 2.0, 0)
root.rotation_euler = (0, 0, math.pi)
for side in "LR":
    hip, knee, shd, el = pv[side]
    shd.rotation_euler = (-0.9, 0, 0)
    el.rotation_euler = (-0.6, 0, 0)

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
