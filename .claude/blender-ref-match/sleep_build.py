import bpy, math, random
from mathutils import Vector, Matrix, Euler

NAME = "SleepQuarters"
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
    m = bpy.data.materials.new(f"SQ_{name}")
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
    "skin": mat("skin", (0.85, 0.62, 0.5), 0.6),
    "hair": mat("hair", (0.55, 0.4, 0.22), 0.7),
    "bag": mat("bag", (0.12, 0.2, 0.38), 0.8),
    "bag2": mat("bag2", (0.2, 0.3, 0.5), 0.8),
    "shirt": mat("shirt", (0.25, 0.5, 0.45), 0.8),
    "pillow": mat("pillow", (0.8, 0.82, 0.85), 0.9),
    "water": mat("water", (0.5, 0.75, 1.0), 0.05, 0, (0.3, 0.55, 1.0), 0.6),
    "ocean": mat("ocean", (0.05, 0.25, 0.8), 0.6, 0, (0.08, 0.3, 0.95), 4.0),
    "land": mat("land", (0.25, 0.5, 0.2), 0.6, 0, (0.2, 0.5, 0.2), 2.5),
    "cloud": mat("cloud", (1, 1, 1), 0.8, 0, (1, 1, 1), 3.0),
    "lamp": mat("lamp", (1, 0.8, 0.5), 0.5, 0, (1.0, 0.75, 0.4), 6),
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



# ---------------------------------------------------------------- environment (crew sleep station)
box("Floor", (0, 0, -0.05), (7, 6, 0.1), "floor")
box("Ceil", (0, 0, 3.0), (7, 6, 0.1), "panel")
box("SideL", (-2.6, 0, 1.5), (0.1, 6, 3.0), "wall")
box("SideR", (2.6, 0, 1.5), (0.1, 6, 3.0), "wall")
wall = box("Wall", (0, 1.7, 1.5), (7, 0.3, 3.0), "wall")
cut = cyl("Cut", (1.35, 1.7, 1.55), 0.42, 1.0, "dark", rot=(math.pi / 2, 0, 0), verts=48)
bm = wall.modifiers.new("hole", "BOOLEAN")
bm.object = cut; bm.operation = "DIFFERENCE"
bpy.context.view_layer.objects.active = wall
bpy.ops.object.modifier_apply(modifier="hole")
bpy.data.objects.remove(cut, do_unlink=True)
for ix in range(-5, 5):
    for iz in range(0, 3):
        if ix in (1, 2) and iz == 1: continue
        box(f"P{ix}_{iz}", (ix * 0.62 + 0.3, 1.54, 0.45 + iz * 1.0), (0.58, 0.04, 0.9), "panel")
# porthole frame + Earth behind it
bpy.ops.mesh.primitive_torus_add(major_radius=0.46, minor_radius=0.06, location=(1.35, 1.52, 1.55), rotation=(math.pi / 2, 0, 0), major_segments=48, minor_segments=12)
fin(bpy.context.active_object, "plate", True)
bpy.ops.object.empty_add(location=(1.35, 8.2, 1.2))
earth = bpy.context.active_object; earth.name = "EarthPivot"
sph("Earth", (1.35, 8.2, 1.2), 4.7, "ocean", seg=64)
E0 = bpy.context.active_object; E0.parent = earth; E0.matrix_parent_inverse = earth.matrix_world.inverted()
rr0 = random.Random(11)
for i in range(26):
    a = rr0.uniform(-0.7, 0.7); b = rr0.uniform(-0.45, 0.35)  # angles on the visible cap
    az = rr0.uniform(0, 6.28)
    kind = "land" if i % 2 else "cloud"
    R0 = 4.7
    d = Vector((math.sin(az + a) * math.cos(b), -math.cos(az + a) * math.cos(b), math.sin(b)))
    o = sph(f"Blob{i}", Vector((1.35, 8.2, 1.2)) + d * (R0 + 0.02), rr0.uniform(0.35, 0.8), kind, (1, 1, 0.12), seg=16)
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.parent = earth; o.matrix_parent_inverse = earth.matrix_world.inverted()
rr0 = None
# stars through the glass are skipped: Earth fills the window
# console + LEDs
box("Console", (-2.0, 1.2, 0.5), (0.9, 0.5, 1.0), "plate")
box("ConsoleTop", (-2.0, 1.1, 1.02), (0.9, 0.4, 0.05), "panel", rot=(0.35, 0, 0))
leds = []
for i in range(6):
    leds.append(sph(f"Led{i}", (-2.3 + i * 0.1, 0.95, 1.05), 0.016, ["ledg", "ledb", "ledo"][i % 3], seg=8))
# pipes + cable bundles
for k, z in enumerate((2.55, 2.75)):
    cyl(f"Pipe{k}", (0, 1.38, z), 0.07, 7, "pipe", rot=(0, math.pi / 2, 0))
    for ix in range(-4, 5):
        cyl(f"Band{k}{ix}", (ix * 0.8, 1.38, z), 0.085, 0.07, "accent" if ix % 2 else "dark", rot=(0, math.pi / 2, 0))
# locker + mission patch on the wall above the bag
box("Locker", (0.4, 1.5, 2.15), (0.9, 0.06, 0.45), "plate")
cyl("Patch", (-0.7, 1.5, 2.1), 0.13, 0.02, "accent", rot=(math.pi / 2, 0, 0), verts=24)
cyl("PatchIn", (-0.7, 1.49, 2.1), 0.09, 0.02, "planet", rot=(math.pi / 2, 0, 0), verts=24)
# velcro straps holding the bag
for x in (-0.15, 0.35, 0.8):
    box(f"Strap{x}", (x, 1.48, 1.2), (0.08, 0.04, 0.55), "dark")

# ---------------------------------------------------------------- astronaut sleeping
TILT = 0.12                                  # bag tilted slightly (zero-g drift)
BC = Vector((0.15, 1.12, 1.18))              # bag centre
rootb = bpy.data.objects.new("Bag", None); coll.objects.link(rootb)
rootb.location = BC; rootb.rotation_euler = (0, TILT, 0)
def par(o, p=rootb):
    o.parent = p; o.matrix_parent_inverse = Matrix.Identity(4); return o
par(sph("BagBody", (0.2, 0, -0.02), 0.3, "bag", (2.6, 1.0, 0.95), seg=40))
par(sph("BagFoot", (0.95, 0, -0.03), 0.24, "bag2", (0.6, 0.95, 0.85), seg=24))
par(cyl("BagCollar", (-0.48, 0, 0.02), 0.24, 0.1, "accent", rot=(0, math.pi / 2, 0)))
for x in (0.05, 0.4, 0.7):
    par(cyl(f"BagBelt{x}", (x + 0.15, 0, -0.02), 0.3, 0.035, "dark", rot=(0, math.pi / 2, 0)))
chest = par(sph("Chest", (-0.3, 0, 0.12), 0.2, "shirt", (1.0, 1.1, 0.9), seg=24))
# head on a pillow, facing the camera
HEAD = Vector((-0.6, 1.05, 1.3))
pil = sph("Pillow", HEAD + Vector((-0.05, 0.12, -0.08)), 0.2, "pillow", (1.2, 1.0, 0.6), seg=24)
headr = bpy.data.objects.new("Head", None); coll.objects.link(headr)
headr.location = HEAD; headr.rotation_euler = (0, -0.18, -0.35)
par(sph("Skull", (0, 0, 0), 0.13, "skin", (1, 1.0, 1.1), seg=32), headr)
par(sph("HairCap", (0.005, 0.03, 0.035), 0.14, "hair", (1.0, 1.0, 0.95), seg=32), headr)
for s in (-1, 1):
    par(sph(f"Ear{s}", (s * 0.13, 0, -0.01), 0.03, "skin", (0.5, 1, 1.3), seg=10), headr)
    par(box(f"Eye{s}", (s * 0.05, -0.122, 0.015), (0.045, 0.01, 0.008), "dark", rot=(0, 0, s * 0.15)), headr)
    par(box(f"Brow{s}", (s * 0.052, -0.12, 0.04), (0.055, 0.01, 0.01), "hair", rot=(0, 0, s * 0.12)), headr)
par(sph("Nose", (0, -0.13, -0.015), 0.022, "skin", seg=10), headr)
par(box("Mouth", (0, -0.12, -0.06), (0.05, 0.01, 0.008), "dark"), headr)
# floating hair strands
strands = []
for i in range(20):
    a = i / 20 * 2 * math.pi
    st = limb(f"Strand{i}", 0.011, "hair"); strands.append((st, a))
# floating arm (drifting free above the bag) + sleeping hand
shR = Vector((-0.38, 0.88, 1.38)); shL = Vector((-0.3, 1.45, 1.3))
up_r, lo_r = limb("UpArmR", 0.052, "shirt"), limb("LoArmR", 0.045, "skin")
elb_r, hand_r = sph("ElbR", (0, 0, 0), 0.055, "shirt", seg=12), sph("HandR", (0, 0, 0), 0.05, "skin", seg=12)
up_l, lo_l = limb("UpArmL", 0.052, "shirt"), limb("LoArmL", 0.045, "skin")
elb_l, hand_l = sph("ElbL", (0, 0, 0), 0.055, "shirt", seg=12), sph("HandL", (0, 0, 0), 0.05, "skin", seg=12)
# floating things: toothbrush, water blob, notebook, pencil
tb = limb("ToothBrush", 0.012, "ledb"); tbh = sph("TBHead", (0, 0, 0), 0.025, "pillow", (1, 0.6, 1.2), seg=10)
blob = sph("WaterBlob", (0, 0, 0), 0.06, "water", seg=24)
blob2 = sph("WaterBlob2", (0, 0, 0), 0.035, "water", seg=16)
note = box("Notebook", (0, 0, 0), (0.2, 0.02, 0.14), "accent")
pen = limb("Pencil", 0.01, "ledo")
lamp_o = box("ReadLamp", (-0.95, 1.55, 1.85), (0.1, 0.06, 0.1), "lamp")

def circ(cx, cy, cz, ax, az, k, ph, f):
    t = 2 * math.pi * k * (f % FR) / FR + ph
    return Vector((cx + ax * math.sin(t), cy + 0.12 * math.sin(2 * t + ph), cz + az * math.cos(t)))

for f in range(1, FR + 1):
    t = 2 * math.pi * (f % FR) / FR
    br = 0.025 * math.sin(2 * t)
    chest.scale = (1 + br, 1 + br, 1 + 2 * br); chest.keyframe_insert("scale", frame=f)
    rootb.location = BC + Vector((0, 0.02 * math.sin(t), 0.02 * math.sin(t + 1))); rootb.keyframe_insert("location", frame=f)
    rootb.rotation_euler = (0.015 * math.sin(t), TILT + 0.02 * math.sin(t + 2), 0); rootb.keyframe_insert("rotation_euler", frame=f)
    hv = Vector((0, 0.01 * math.sin(t), 0.012 * math.sin(2 * t)))
    headr.location = HEAD + hv; headr.keyframe_insert("location", frame=f)
    # hair strands waving, floating up and out
    for j, (st, a) in enumerate(strands):
        base = HEAD + hv + Vector((math.cos(a) * 0.1, 0.03 + math.sin(a) * 0.06, 0.1))
        w = 0.12 * math.sin(t * (1 + j % 3) + j)
        tip = base + Vector((math.cos(a) * 0.05 + w * 0.5, math.sin(a) * 0.04, 0.1 + 0.03 * math.sin(2 * t + j)))
        place(st, base, tip, f)
    # right arm drifts up, left arm rests with fingers drifting
    handR = Vector((-0.12, 0.85, 1.6)) + Vector((0.1 * math.sin(t), 0.05 * math.sin(2 * t), 0.08 * math.sin(t + 1)))
    elR = ik(shR, handR, 0.28, 0.27, Vector((0, -1, -0.2)))
    place(up_r, shR, elR, f); place(lo_r, elR, handR, f)
    elb_r.location = elR; hand_r.location = handR
    elb_r.keyframe_insert("location", frame=f); hand_r.keyframe_insert("location", frame=f)
    handL = Vector((-0.55, 1.5, 1.2)) + Vector((0.04 * math.sin(t + 2), 0.03 * math.sin(2 * t), 0.05 * math.sin(t)))
    elL = ik(shL, handL, 0.27, 0.26, Vector((0, 0.3, -1)))
    place(up_l, shL, elL, f); place(lo_l, elL, handL, f)
    elb_l.location = elL; hand_l.location = handL
    elb_l.keyframe_insert("location", frame=f); hand_l.keyframe_insert("location", frame=f)
    # floating props
    p = circ(0.45, 0.75, 1.85, 0.25, 0.1, 1, 0.0, f)
    q = p + Vector((0.1 * math.cos(t), 0, 0.1 * math.sin(t)))
    place(tb, p, q + Vector((0.12, 0, 0.1)), f); tbh.location = q + Vector((0.12, 0, 0.1)); tbh.keyframe_insert("location", frame=f)
    blob.location = circ(1.0, 0.7, 1.3, 0.18, 0.2, 1, 1.0, f); blob.keyframe_insert("location", frame=f)
    blob2.location = circ(1.15, 0.6, 1.1, 0.12, 0.12, 2, 2.0, f); blob2.keyframe_insert("location", frame=f)
    note.location = circ(-1.35, 0.9, 1.9, 0.12, 0.1, 1, 3.0, f); note.keyframe_insert("location", frame=f)
    note.rotation_euler = (0.2 * math.sin(t), 0.25 * math.sin(t + 1), 0.3 * math.sin(t + 2)); note.keyframe_insert("rotation_euler", frame=f)
    pa = circ(-1.1, 1.0, 1.05, 0.1, 0.15, 1, 4.0, f)
    place(pen, pa, pa + Vector((0.14 * math.cos(t), 0.0, 0.14 * math.sin(t))), f)
    for i, l in enumerate(leds):
        on = 1.0 if math.sin(t * (1 + i % 3) + i) > -0.2 else 0.15
        l.scale = (on, on, on); l.keyframe_insert("scale", frame=f)
    earth.rotation_euler = (0.0, 0.0, -t * 0.25); earth.keyframe_insert("rotation_euler", frame=f)

for o in sc.objects:
    if o.animation_data and o.animation_data.action:
        try:
            for fc in o.animation_data.action.fcurves:
                for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
        except Exception:
            pass
for act in bpy.data.actions:
    try: fcs = act.fcurves
    except AttributeError:
        fcs = []
        for layer in getattr(act, "layers", []):
            for strip in layer.strips:
                for cb in strip.channelbags: fcs.extend(cb.fcurves)
    for fc in fcs:
        for kp in fc.keyframe_points: kp.interpolation = "LINEAR"

# ---------------------------------------------------------------- lights / world / camera
w = bpy.data.worlds.new("SQ_World"); w.use_nodes = True
bgn = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bgn.inputs["Color"].default_value = (0.01, 0.015, 0.03, 1); bgn.inputs["Strength"].default_value = 1
sc.world = w
def light(name, kind, loc, energy, color, rot=None, size=1.0):
    d = bpy.data.lights.new(name, kind); d.energy = energy; d.color = color
    if kind == "AREA": d.size = size
    o = bpy.data.objects.new(name, d); coll.objects.link(o); o.location = loc
    if rot: o.rotation_euler = rot
    return o
light("Fill", "AREA", (-0.5, -1.5, 2.6), 220, (0.5, 0.62, 1.0), (math.radians(60), 0, 0), 3)
light("Lamp", "POINT", (-0.95, 1.2, 1.9), 40, (1.0, 0.75, 0.45))
light("EarthGlow", "AREA", (1.35, 1.3, 1.55), 90, (0.3, 0.55, 1.0), (math.radians(-90), 0, 0), 0.8)
light("Rim", "AREA", (1.8, -0.5, 2.2), 90, (1.0, 0.6, 0.3), (math.radians(60), 0, math.radians(70)), 2)
light("ConsoleGlow", "POINT", (-2.0, 0.8, 1.2), 15, (0.3, 1.0, 0.6))
cd = bpy.data.cameras.new("SQ_Cam"); cd.lens = 24
cam = bpy.data.objects.new("SQ_Cam", cd); coll.objects.link(cam)
cam.location = (-0.1, -2.9, 1.45)
tgt = Vector((-0.2, 1.1, 1.3))
cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
sc.camera = cam
bpy.context.view_layer.update()
print("built", len(sc.objects))
