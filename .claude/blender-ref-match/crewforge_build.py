import bpy, math, random
from mathutils import Vector, Matrix, Euler

NAME = "CrewForge"
FR = 144  # loop length (frames @ 24 fps = 6 s)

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
    m = bpy.data.materials.new(f"CF_{name}")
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
    "wall": mat("wall", (0.06, 0.08, 0.12), 0.45, 0.8),
    "panel": mat("panel", (0.11, 0.14, 0.2), 0.4, 0.85),
    "plate": mat("plate", (0.22, 0.25, 0.3), 0.35, 0.9),
    "floor": mat("floor", (0.04, 0.05, 0.07), 0.5, 0.7),
    "suit": mat("suit", (0.85, 0.87, 0.92), 0.55),
    "suit2": mat("suit2", (0.55, 0.58, 0.68), 0.6),
    "accent": mat("accent", (0.9, 0.35, 0.08), 0.5),
    "visor": mat("visor", (0.01, 0.03, 0.08), 0.04, 0.3),
    "dark": mat("dark", (0.03, 0.03, 0.04), 0.5, 0.6),
    "pipe": mat("pipe", (0.3, 0.32, 0.38), 0.3, 1.0),
    "weld": mat("weld", (1, 1, 1), 0.5, 0, (0.7, 0.85, 1.0), 60),
    "hot": mat("hot", (1, 0.3, 0.05), 0.5, 0, (1.0, 0.35, 0.05), 12),
    "spark": mat("spark", (1, 0.6, 0.1), 0.5, 0, (1.0, 0.6, 0.15), 40),
    "ledg": mat("ledg", (0, 1, 0.4), 0.5, 0, (0.1, 1.0, 0.5), 8),
    "ledb": mat("ledb", (0.2, 0.5, 1), 0.5, 0, (0.2, 0.55, 1.0), 8),
    "ledo": mat("ledo", (1, 0.5, 0.1), 0.5, 0, (1.0, 0.5, 0.1), 8),
    "star": mat("star", (1, 1, 1), 0.5, 0, (1, 1, 1), 15),
    "planet": mat("planet", (0.1, 0.35, 0.9), 0.5, 0, (0.15, 0.45, 1.0), 2.2),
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


def sph(name, loc, r, m, scale=(1, 1, 1), seg=32):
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


def limb(name, r, m):
    # cylinder with origin at its base, long axis +Z, length 1 (scaled later)
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=1, vertices=16)
    o = bpy.context.active_object
    o.name = name
    for v in o.data.vertices:
        v.co.z += 0.5
    o.rotation_mode = "QUATERNION"
    return fin(o, m, True)


def place(o, a, b, fr=None):
    d = b - a
    o.location = a
    o.rotation_quaternion = d.to_track_quat("Z", "Y")
    o.scale = (1, 1, d.length)
    if fr is not None:
        o.keyframe_insert("location", frame=fr)
        o.keyframe_insert("rotation_quaternion", frame=fr)
        o.keyframe_insert("scale", frame=fr)


def ik(a, c, l1, l2, pole):
    d = (c - a)
    dist = min(d.length, l1 + l2 - 1e-4)
    along = d.normalized()
    x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    h = math.sqrt(max(l1 * l1 - x * x, 0))
    perp = (pole - along * pole.dot(along)).normalized()
    return a + along * x + perp * h


# ---------------------------------------------------------------- environment
box("Floor", (0, 0, -0.05), (8, 6, 0.1), "floor")
for i in range(-7, 8):  # grating strips
    box(f"Grate{i}", (i * 0.5, 0.2, 0.005), (0.04, 5.6, 0.01), "dark")
box("Wall", (0, 1.7, 1.6), (8, 0.3, 3.2), "wall")
# wall panels
for ix in range(-6, 7):
    for iz in range(0, 3):
        if abs(ix * 0.6) < 0.7 and iz == 1:
            continue
        box(f"P{ix}_{iz}", (ix * 0.62, 1.54, 0.4 + iz * 1.0), (0.58, 0.04, 0.92), "panel")
# repair plate with seam + rivets
box("Plate", (0, 1.5, 1.15), (1.5, 0.05, 0.9), "plate")
box("Seam", (0, 1.472, 1.15), (1.5, 0.012, 0.035), "dark")
for ix in range(-6, 7):
    for z in (0.78, 1.52):
        cyl(f"Riv{ix}_{z}", (ix * 0.11, 1.47, z), 0.014, 0.02, "pipe", rot=(math.pi / 2, 0, 0), verts=10)
# pipes
for k, z in enumerate((2.35, 2.55)):
    cyl(f"Pipe{k}", (0, 1.38, z), 0.07, 8, "pipe", rot=(0, math.pi / 2, 0))
    for ix in range(-5, 6):
        cyl(f"PipeBand{k}{ix}", (ix * 0.8, 1.38, z), 0.085, 0.07, "accent" if ix % 2 else "dark", rot=(0, math.pi / 2, 0))
# porthole + planet
cyl("PortRing", (-1.9, 1.46, 1.85), 0.5, 0.1, "plate", rot=(math.pi / 2, 0, 0), verts=48)
cyl("PortGlass", (-1.9, 1.41, 1.85), 0.42, 0.02, "dark", rot=(math.pi / 2, 0, 0), verts=48)
sph("PortPlanet", (-1.62, 1.395, 1.62), 0.38, "planet", seg=32).scale = (1, 0.02, 1)
rnd = random.Random(7)
for i in range(18):
    a = rnd.uniform(0, 6.28); r = rnd.uniform(0.05, 0.38)
    sph(f"Star{i}", (-1.9 + math.cos(a) * r, 1.39, 1.85 + math.sin(a) * r), 0.007, "star", seg=8)
# console with blinking LEDs
box("Console", (2.1, 1.15, 0.45), (1.1, 0.5, 0.9), "plate")
box("ConsoleTop", (2.1, 1.05, 0.95), (1.1, 0.4, 0.06), "panel", rot=(0.35, 0, 0))
leds = []
for i in range(8):
    leds.append(sph(f"Led{i}", (1.75 + i * 0.1, 0.9, 0.97 + 0.02), 0.016, ["ledg", "ledb", "ledo"][i % 3], seg=8))
# toolbox on floor
box("Toolbox", (0.85, 0.75, 0.13), (0.42, 0.22, 0.26), "accent")
box("ToolboxLid", (0.85, 0.75, 0.275), (0.44, 0.24, 0.03), "dark")

# ---------------------------------------------------------------- astronaut
AX, AY = -0.5, 0.88
LEAN = -0.32
WELD0 = Vector((0.0, 1.455, 1.15))
dx, dy = WELD0.x - AX, WELD0.y - AY
YAW = math.atan2(-dx, dy)
hip = Vector((AX, AY, 0.88))
R = Matrix.Translation(hip) @ Euler((LEAN, 0, YAW)).to_matrix().to_4x4()


def lw(v):
    return R @ Vector(v)


root = bpy.data.objects.new("Astro", None)
coll.objects.link(root)
root.location = hip
root.rotation_euler = (LEAN, 0, YAW)
parts = [
    sph("Torso", (0, 0, 0.3), 0.23, "suit", (1.0, 0.7, 1.15)),
    sph("Belly", (0, 0.02, 0.05), 0.2, "suit2", (1.0, 0.75, 0.7)),
    box("Chest", (0, 0.13, 0.36), (0.22, 0.06, 0.15), "dark"),
    sph("Pack", (0, -0.2, 0.34), 0.2, "suit2", (0.95, 0.55, 1.1)),
    sph("Helmet", (0, 0.04, 0.78), 0.235, "suit", seg=40),
    sph("Visor", (0, 0.16, 0.78), 0.19, "visor", (0.95, 0.65, 0.78), seg=40),
    cyl("Collar", (0, 0.02, 0.58), 0.15, 0.08, "accent"),
]
chest_led = [sph("ChestLed", (0.06, 0.17, 0.38), 0.014, "ledg", seg=8)]
for p in parts + chest_led:
    p.parent = root
    p.matrix_parent_inverse = Matrix.Identity(4)
for s in (-1, 1):
    b = sph(f"Shoulder{s}", (s * 0.22, 0, 0.5), 0.09, "accent", seg=16)
    b.parent = root

# legs (static, feet planted)
feet = [Vector((AX - 0.15 * math.cos(YAW) - 0.05 * math.sin(YAW) * 0, AY - 0.05, 0.07)),
        Vector((AX + 0.17, AY + 0.1, 0.07))]
feet[0] = Vector((AX - 0.17, AY - 0.12, 0.07))
for i, f in enumerate(feet):
    h = lw((-0.1 if i == 0 else 0.1, 0, 0.0))
    k = ik(h, f + Vector((0, 0, 0.05)), 0.4, 0.4, Vector((0, 1, 0.1)))
    up = limb(f"Thigh{i}", 0.09, "suit")
    lo = limb(f"Shin{i}", 0.08, "suit2")
    place(up, h, k)
    place(lo, k, f + Vector((0, 0, 0.05)))
    sph(f"Knee{i}", k, 0.095, "accent", seg=16)
    sph(f"Boot{i}", f + Vector((0, 0.04, 0.02)), 0.1, "dark", (0.9, 1.5, 0.7))

# arms + torch (animated)
up_r, lo_r = limb("UpArmR", 0.062, "suit"), limb("LoArmR", 0.055, "suit2")
up_l, lo_l = limb("UpArmL", 0.062, "suit"), limb("LoArmL", 0.055, "suit2")
elb_r, elb_l = sph("ElbR", (0, 0, 0), 0.07, "accent", seg=12), sph("ElbL", (0, 0, 0), 0.07, "accent", seg=12)
hand_r, hand_l = sph("HandR", (0, 0, 0), 0.06, "dark", seg=12), sph("HandL", (0, 0, 0), 0.06, "dark", seg=12)
torch = limb("Torch", 0.022, "pipe")
tip = limb("TorchTip", 0.012, "dark")
weld = sph("WeldGlow", WELD0, 0.045, "weld", seg=16)
hot = sph("HotSpot", WELD0, 0.03, "hot", (1.4, 0.25, 0.7), seg=12)

lamp_data = bpy.data.lights.new("WeldLight", "POINT")
lamp_data.color = (0.7, 0.85, 1.0)
lamp_data.shadow_soft_size = 0.03
lamp = bpy.data.objects.new("WeldLight", lamp_data)
coll.objects.link(lamp)

sparks = []
NS = 34
LIFE = 16
for i in range(NS):
    s = sph(f"Spark{i}", (0, 0, -5), 0.009, "spark", seg=6)
    sparks.append(s)
PER = [24, 36, 48, 72, 18]


def weld_pos(f):
    return WELD0 + Vector((0.34 * math.sin(2 * math.pi * (f % FR) / FR), 0, 0.02 * math.sin(4 * math.pi * (f % FR) / FR)))


rr = random.Random(3)
for f in range(1, FR + 1):
    t = 2 * math.pi * (f % FR) / FR
    bob = 0.008 * math.sin(t)
    W = weld_pos(f)
    root.location = hip + Vector((0, 0, bob))
    root.keyframe_insert("location", frame=f)
    Rm = Matrix.Translation(hip + Vector((0, 0, bob))) @ Euler((LEAN + 0.012 * math.sin(t), 0, YAW)).to_matrix().to_4x4()
    root.rotation_euler = (LEAN + 0.012 * math.sin(t), 0, YAW)
    root.keyframe_insert("rotation_euler", frame=f)
    shR, shL = Rm @ Vector((0.22, 0, 0.5)), Rm @ Vector((-0.22, 0, 0.5))
    tdir = (W - shR).normalized()
    tipP = W
    handP = tipP - tdir * 0.34
    elR = ik(shR, handP, 0.27, 0.27, Vector((0.3, -0.3, -1)))
    place(up_r, shR, elR, f); place(lo_r, elR, handP, f)
    elb_r.location = elR; hand_r.location = handP
    elb_r.keyframe_insert("location", frame=f); hand_r.keyframe_insert("location", frame=f)
    place(torch, handP - tdir * 0.05, tipP - tdir * 0.03, f)
    place(tip, tipP - tdir * 0.05, tipP, f)
    handL = Vector((W.x * 0.5 - 0.28, 1.4, 1.02 + 0.01 * math.sin(t)))
    elL = ik(shL, handL, 0.27, 0.27, Vector((-0.4, -0.2, -1)))
    place(up_l, shL, elL, f); place(lo_l, elL, handL, f)
    elb_l.location = elL; hand_l.location = handL
    elb_l.keyframe_insert("location", frame=f); hand_l.keyframe_insert("location", frame=f)
    # glow + light flicker
    fl = rr.uniform(0.6, 1.25)
    weld.location = W + Vector((0, -0.02, 0)); hot.location = W + Vector((0, 0.0, 0))
    weld.scale = (fl, fl, fl)
    for o in (weld, hot):
        o.keyframe_insert("location", frame=f)
    weld.keyframe_insert("scale", frame=f)
    lamp.location = W + Vector((0, -0.18, 0.04))
    lamp_data.energy = 260 * fl * fl
    lamp.keyframe_insert("location", frame=f)
    lamp_data.keyframe_insert("energy", frame=f)
    # sparks
    for i, s in enumerate(sparks):
        P = PER[i % len(PER)]
        off = (i * 7) % P
        age = (f - off) % P
        if age < LIFE:
            sf = f - age
            r2 = random.Random(i * 1000 + (sf % FR))
            p0 = weld_pos(sf) + Vector((0, -0.03, 0))
            v = Vector((r2.uniform(-1.6, 1.6), r2.uniform(-2.4, -0.6), r2.uniform(-0.2, 1.6)))
            tt = age / 24.0
            pos = p0 + v * tt + Vector((0, 0, -4.9 * tt * tt))
            if pos.z < 0.02:
                pos.z = 0.02
            k = 1.0 - age / LIFE * 0.7
            s.location = pos; s.scale = (k, k, k)
        else:
            s.location = (0, 0, -5); s.scale = (0.001, 0.001, 0.001)
        s.keyframe_insert("location", frame=f); s.keyframe_insert("scale", frame=f)
    # LEDs
    for i, l in enumerate(leds):
        on = 1.0 if math.sin(t * (1 + i % 3) + i) > -0.2 else 0.15
        l.scale = (on, on, on)
        l.keyframe_insert("scale", frame=f)
    k = 1.0 if (f // 12) % 2 == 0 else 0.2
    chest_led[0].scale = (k, k, k)
    chest_led[0].keyframe_insert("scale", frame=f)

for o in sc.objects:
    if o.animation_data and o.animation_data.action:
        try:
            for fc in o.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
        except Exception:
            pass

# ---------------------------------------------------------------- lights / world / camera
w = bpy.data.worlds.new("CF_World")
w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = (0.01, 0.015, 0.03, 1)
bg.inputs["Strength"].default_value = 1
sc.world = w


def light(name, kind, loc, energy, color, rot=None, size=1.0):
    d = bpy.data.lights.new(name, kind)
    d.energy = energy; d.color = color
    if kind == "AREA":
        d.size = size
    o = bpy.data.objects.new(name, d)
    coll.objects.link(o)
    o.location = loc
    if rot:
        o.rotation_euler = rot
    return o


light("Fill", "AREA", (-1.2, -1.2, 2.6), 180, (0.45, 0.6, 1.0), (math.radians(55), 0, math.radians(-30)), 3)
light("Rim", "AREA", (1.8, 0.2, 2.2), 120, (1.0, 0.6, 0.3), (math.radians(60), 0, math.radians(70)), 2)
light("PortLight", "POINT", (-1.7, 1.0, 1.9), 60, (0.3, 0.55, 1.0))
light("ConsoleGlow", "POINT", (2.0, 0.8, 1.1), 25, (0.3, 1.0, 0.6))

cd = bpy.data.cameras.new("CF_Cam")
cd.lens = 34
cam = bpy.data.objects.new("CF_Cam", cd)
coll.objects.link(cam)
cam.location = (0.95, -1.7, 1.45)
tgt = Vector((-0.12, 1.0, 1.2))
cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
sc.camera = cam
bpy.context.view_layer.update()
print("built", len(sc.objects))
