import bpy, math, random
from mathutils import Vector, Matrix

# Profile backdrop: a neutral astronaut potters around the cabin, stops in the
# middle, faces the camera, waves, then walks back. 240 frames @ 24 fps = 10 s.
NAME = "CabinWalk"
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
    m = bpy.data.materials.new(f"CW_{name}")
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
    "wall": mat("wall", (0.07, 0.09, 0.14), 0.5, 0.3),
    "panel": mat("panel", (0.11, 0.14, 0.21), 0.45, 0.4),
    "plate": mat("plate", (0.22, 0.25, 0.31), 0.4, 0.5),
    "floor": mat("floor", (0.03, 0.04, 0.07), 0.45, 0.2),
    "suit": mat("suit", (0.88, 0.9, 0.95), 0.55),
    "suit2": mat("suit2", (0.55, 0.58, 0.68), 0.6),
    "accent": mat("accent", (0.9, 0.35, 0.08), 0.5),
    "visor": mat("visor", (0.01, 0.03, 0.08), 0.04, 0.3),
    "dark": mat("dark", (0.03, 0.03, 0.04), 0.5, 0.5),
    "pipe": mat("pipe", (0.3, 0.32, 0.38), 0.3, 0.8),
    "ledg": mat("ledg", (0, 1, 0.4), 0.5, 0, (0.1, 1.0, 0.5), 8),
    "ledb": mat("ledb", (0.2, 0.5, 1), 0.5, 0, (0.2, 0.55, 1.0), 8),
    "ledo": mat("ledo", (1, 0.5, 0.1), 0.5, 0, (1.0, 0.5, 0.1), 8),
    "screen": mat("screen", (0.1, 0.5, 0.8), 0.3, 0, (0.15, 0.6, 1.0), 3),
    "strip": mat("strip", (0.4, 0.7, 1), 0.5, 0, (0.4, 0.7, 1.0), 3),
    "mote": mat("mote", (1, 1, 1), 0.5, 0, (0.8, 0.9, 1.0), 6),
    "ocean": mat("ocean", (0.05, 0.25, 0.8), 0.6, 0, (0.08, 0.3, 0.95), 1.3),
    "land": mat("land", (0.25, 0.5, 0.2), 0.6, 0, (0.2, 0.5, 0.2), 0.9),
    "cloud": mat("cloud", (1, 1, 1), 0.8, 0, (1, 1, 1), 1.0),
    "leaf": mat("leaf", (0.15, 0.5, 0.25), 0.7),
    "pot": mat("pot", (0.6, 0.3, 0.15), 0.7),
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
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=1, vertices=16)
    o = bpy.context.active_object
    o.name = name
    for v in o.data.vertices:
        v.co.z += 0.5
    o.rotation_mode = "QUATERNION"
    return fin(o, m, True)


def place(o, a, b, fr):
    d = b - a
    o.location = a
    o.rotation_quaternion = d.to_track_quat("Z", "Y")
    o.scale = (1, 1, d.length)
    o.keyframe_insert("location", frame=fr)
    o.keyframe_insert("rotation_quaternion", frame=fr)
    o.keyframe_insert("scale", frame=fr)


def ik(a, c, l1, l2, pole):
    d = c - a
    dist = min(d.length, l1 + l2 - 1e-4)
    along = d.normalized()
    x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    h = math.sqrt(max(l1 * l1 - x * x, 0))
    perp = (pole - along * pole.dot(along)).normalized()
    return a + along * x + perp * h


def par(o, p):
    o.parent = p
    o.matrix_parent_inverse = Matrix.Identity(4)
    return o


# ---------------------------------------------------------------- cabin
YB = 4.0  # back wall plane
box("Floor", (0, -7, -0.05), (31, 24, 0.1), "floor")
for i in range(-18, 19):
    box(f"GrateX{i}", (i * 0.8, -7, 0.005), (0.03, 23.6, 0.01), "dark")
for j in range(-14, 4):
    box(f"GrateY{j}", (0, j * 1.6 + 0.5, 0.005), (30.6, 0.03, 0.01), "dark")
for x in (-2.7, 2.7):
    box(f"Guide{x}", (x, -6, 0.012), (0.09, 19, 0.012), "strip")
box("Ceil", (0, -7, 9.0), (31, 24, 0.1), "panel")
for x in (-15, 15):
    box(f"Side{x}", (x, -7, 4.5), (0.2, 24, 9.0), "wall")
wall = box("Wall", (0, YB, 4.5), (31, 0.3, 9.0), "wall")
cut = box("Cut", (0.3, YB, 3.4), (7.2, 1.0, 3.4), "dark")
bm = wall.modifiers.new("win", "BOOLEAN")
bm.object = cut
bm.operation = "DIFFERENCE"
bpy.context.view_layer.objects.active = wall
bpy.ops.object.modifier_apply(modifier="win")
bpy.data.objects.remove(cut, do_unlink=True)
for ix in range(-19, 19):
    for iz in range(0, 5):
        cx, cz = ix * 0.82 + 0.4, 0.95 + iz * 1.9
        if abs(cx - 0.3) < 4.1 and 1.5 < cz < 5.3:
            continue
        box(f"P{ix}_{iz}", (cx, YB - 0.17, cz), (0.78, 0.04, 1.8), "panel")
# window frame
for nm, loc, sz in (("FT", (0.3, YB - 0.1, 5.1), (7.6, 0.2, 0.2)), ("FB", (0.3, YB - 0.1, 1.7), (7.6, 0.2, 0.2)),
                    ("FL", (-3.5, YB - 0.1, 3.4), (0.2, 0.2, 3.6)), ("FR", (4.1, YB - 0.1, 3.4), (0.2, 0.2, 3.6)),
                    ("FM", (0.3, YB - 0.1, 3.4), (0.12, 0.14, 3.4))):
    box(nm, loc, sz, "plate")
# Earth behind the window: 6-fold symmetric land pattern, so a 60 degree turn loops
EC = Vector((0.3, 26.0, -5.5))
ER = 14.0
earth = bpy.data.objects.new("EarthPivot", None)
coll.objects.link(earth)
earth.location = EC
E0 = sph("Earth", EC, ER, "ocean", seg=64)
par(E0, earth).matrix_parent_inverse = earth.matrix_world.inverted()
rr = random.Random(5)
base = [(rr.uniform(2, 58), rr.uniform(0.2, 0.62), rr.uniform(1.0, 2.0)) for _ in range(6)]
for k in range(6):
    for i, (az, el, sz) in enumerate(base):
        a = math.radians(az + k * 60 - 90 - 30)   # centred on the -Y facing side
        if abs(math.sin(a + math.pi / 2)) > 0.97 and math.cos(a + math.pi / 2) > 0:
            pass
        d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el)))
        if d.y > 0.2:
            continue
        kind = "land" if (i + k) % 2 else "cloud"
        o = sph(f"Blob{k}_{i}", EC + d * (ER + 0.02), sz, kind, (1, 1, 0.12), seg=16)
        o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
        par(o, earth).matrix_parent_inverse = earth.matrix_world.inverted()
# left: console with screens
box("Console", (-4.9, 3.1, 0.5), (3.0, 0.9, 1.0), "plate")
box("ConsoleTop", (-4.9, 2.95, 1.1), (3.0, 0.5, 0.06), "panel", rot=(0.35, 0, 0))
for i in range(3):
    box(f"Screen{i}", (-5.9 + i * 1.0, 3.35, 2.1), (0.85, 0.05, 0.55), "screen")
leds = [sph(f"Led{i}", (-5.9 + i * 0.22, 2.78, 1.12), 0.025, ["ledg", "ledb", "ledo"][i % 3], seg=8) for i in range(10)]
box("Console2", (-10.5, 3.1, 0.5), (3.0, 0.9, 1.0), "plate")
for i in range(3):
    box(f"Screen2{i}", (-11.5 + i * 1.0, 3.35, 2.1), (0.85, 0.05, 0.55), "screen")
cyl("Patch", (-2.9, YB - 0.2, 3.4), 0.3, 0.03, "accent", rot=(math.pi / 2, 0, 0), verts=32)
# right: lockers, crate, plant
for i in range(9):
    box(f"Locker{i}", (6.0 + i * 0.85, 3.45, 1.0), (0.8, 0.5, 2.0), "plate")
    box(f"LockerSlot{i}", (6.0 + i * 0.85, 3.19, 1.5), (0.5, 0.02, 0.05), "dark")
box("Crate", (4.2, 2.1, 0.3), (0.9, 0.7, 0.6), "accent")
box("Crate2", (4.3, 2.1, 0.8), (0.6, 0.6, 0.4), "panel")
cyl("Pot", (-2.8, 2.4, 0.25), 0.22, 0.5, "pot")
leaves = [sph(f"Leaf{i}", (-2.8 + 0.12 * math.cos(i * 1.9), 2.4 + 0.12 * math.sin(i * 1.9), 0.75 + 0.1 * i), 0.18, "leaf", (1, 1, 0.7), seg=12) for i in range(5)]
for k, z in enumerate((7.6, 8.0)):
    cyl(f"Pipe{k}", (0, YB - 0.4, z), 0.12, 31, "pipe", rot=(0, math.pi / 2, 0))
    for ix in range(-18, 19):
        cyl(f"Band{k}{ix}", (ix * 0.8, YB - 0.4, z), 0.11, 0.07, "accent" if ix % 2 else "dark", rot=(0, math.pi / 2, 0))
motes = [sph(f"Mote{i}", (0, 0, 0), 0.012, "mote", seg=6) for i in range(26)]
mote_rng = random.Random(3)
mote_def = [(mote_rng.uniform(-6, 6), mote_rng.uniform(-3, 3), mote_rng.uniform(0.6, 5.0), mote_rng.randint(1, 2), mote_rng.uniform(0, 6.28), mote_rng.uniform(0.05, 0.25)) for _ in motes]

# ---------------------------------------------------------------- astronaut
root = bpy.data.objects.new("Astro", None)
coll.objects.link(root)
root.rotation_mode = "XYZ"
for p in (sph("Torso", (0, 0, 0.3), 0.23, "suit", (1.0, 0.7, 1.15)), sph("Belly", (0, 0.02, 0.05), 0.2, "suit2", (1.0, 0.75, 0.7)),
          box("Chest", (0, 0.13, 0.36), (0.22, 0.06, 0.15), "dark"), sph("Pack", (0, -0.2, 0.34), 0.2, "suit2", (0.95, 0.55, 1.1)),
          cyl("Collar", (0, 0.02, 0.58), 0.15, 0.08, "accent"), sph("Pelvis", (0, 0, 0), 0.17, "suit2", (1, 0.8, 0.7)),
          sph("Shoulder1", (0.23, 0, 0.5), 0.09, "accent", seg=16), sph("Shoulder-1", (-0.23, 0, 0.5), 0.09, "accent", seg=16),
          box("PackBar", (0, -0.31, 0.36), (0.3, 0.04, 0.05), "accent")):
    par(p, root)
chest_led = par(sph("ChestLed", (0.06, 0.17, 0.38), 0.014, "ledg", seg=8), root)
head = bpy.data.objects.new("Head", None)
coll.objects.link(head)
head.parent = root
head.matrix_parent_inverse = Matrix.Identity(4)
head.location = (0, 0.04, 0.78)
par(sph("Helmet", (0, 0, 0), 0.235, "suit", seg=40), head)
par(sph("Visor", (0, 0.12, 0), 0.19, "visor", (0.95, 0.65, 0.78), seg=40), head)
par(sph("Glint", (-0.07, 0.25, 0.06), 0.02, "mote", (1, 0.4, 1.4), seg=8), head)
par(cyl("Antenna", (0.16, -0.02, 0.2), 0.01, 0.12, "dark", verts=8), head)
ant = par(sph("AntLed", (0.16, -0.02, 0.27), 0.022, "ledo", seg=8), head)

legs = []
for i in range(2):
    legs.append((limb(f"Thigh{i}", 0.09, "suit"), limb(f"Shin{i}", 0.08, "suit2"),
                 sph(f"Knee{i}", (0, 0, 0), 0.095, "accent", seg=16), sph(f"Boot{i}", (0, 0, 0), 0.1, "dark", (0.9, 1.5, 0.7))))
arms = []
for s in (1, -1):
    arms.append((limb(f"UpArm{s}", 0.062, "suit"), limb(f"LoArm{s}", 0.055, "suit2"),
                 sph(f"Elb{s}", (0, 0, 0), 0.07, "accent", seg=12), sph(f"Hand{s}", (0, 0, 0), 0.06, "dark", seg=12)))


def smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def wrap(a):
    return (a + math.pi) % (2 * math.pi) - math.pi


A = Vector((-1.2, 1.4, 0))
B = Vector((0.1, -0.4, 0))
CAMP = Vector((0, -13, 0))
TH_OUT = math.atan2(B.y - A.y, B.x - A.x)
TH_CAM = -math.pi / 2
TH_BACK = TH_OUT - math.pi
W1, T1, W2, T2, T3 = (6, 70), (70, 88), (158, 222), (138, 158), (222, 240)


def pos(g):
    if g < W1[0]:
        return A
    if g < W1[1]:
        return A + (B - A) * smooth((g - W1[0]) / (W1[1] - W1[0]))
    if g < W2[0]:
        return B
    if g < W2[1]:
        return B + (A - B) * smooth((g - W2[0]) / (W2[1] - W2[0]))
    return A


def heading(g):
    if g < T1[0]:
        return TH_OUT
    if g < T1[1]:
        return TH_OUT + (TH_CAM - TH_OUT) * smooth((g - T1[0]) / (T1[1] - T1[0]))
    if g < T2[0]:
        return TH_CAM
    if g < T2[1]:
        return TH_CAM + (TH_BACK - TH_CAM) * smooth((g - T2[0]) / (T2[1] - T2[0]))
    if g < T3[0]:
        return TH_BACK
    return TH_BACK + (TH_OUT - 2 * math.pi - TH_BACK) * smooth((g - T3[0]) / (T3[1] - T3[0]))


phase = 0.0
STRIDE = 0.9
for g in range(FR):
    p, pp = pos(g), pos(g - 1)
    dth = abs(heading(g) - heading(g - 1)) if g > 0 else 0.0
    speed = (p - pp).length
    w = max(min(1.0, speed / 0.012), 0.5 * min(1.0, dth / 0.05))
    phase += speed / STRIDE * 2 * math.pi + dth * 0.25
    th = heading(g)
    psi = th - math.pi / 2
    t = 2 * math.pi * g / FR
    bob = 0.025 * w * math.cos(2 * phase) + 0.004 * math.sin(2 * t)
    loc = Vector((p.x, p.y, 0.88 + bob))
    f = g + 1
    root.location = loc
    root.rotation_euler = (0, 0, psi)
    root.keyframe_insert("location", frame=f)
    root.keyframe_insert("rotation_euler", frame=f)
    Rz = Matrix.Rotation(psi, 4, "Z")
    R = Matrix.Translation(loc) @ Rz
    Rg = Matrix.Translation((p.x, p.y, 0)) @ Rz
    # head: glances at the camera while he turns and stands
    gh = smooth((g - 64) / 12) * (1 - smooth((g - 146) / 12))
    to_cam = math.atan2(CAMP.y - p.y, CAMP.x - p.x)
    rel = max(-0.9, min(0.9, wrap(to_cam - th))) * gh
    ww = smooth((g - 94) / 6) * (1 - smooth((g - 128) / 6))
    head.rotation_euler = (0.04 * math.sin(2 * t) - 0.05 * gh, 0.12 * ww * math.sin(2 * math.pi * g / 12 * 0.5), rel)
    head.keyframe_insert("rotation_euler", frame=f)
    chest_led.scale = (1,) * 3
    on = 1.0 if math.sin(t * 6) > -0.3 else 0.2
    ant.scale = (on, on, on)
    ant.keyframe_insert("scale", frame=f)
    # legs
    for i, (up, lo, kn, boot) in enumerate(legs):
        s = -1 if i == 0 else 1
        ph = phase + i * math.pi
        fwd = 0.2 * w * math.sin(ph)
        lift = 0.09 * w * max(0.0, math.cos(ph))
        foot = Rg @ Vector((s * 0.11, fwd, 0.07 + lift))
        hip = R @ Vector((s * 0.1, 0, 0))
        ankle = foot + Vector((0, 0, 0.05))
        pole = Rz.to_3x3() @ Vector((0, 1, 0.1))
        knee = ik(hip, ankle, 0.4, 0.4, pole)
        place(up, hip, knee, f)
        place(lo, knee, ankle, f)
        kn.location = knee
        kn.keyframe_insert("location", frame=f)
        boot.location = Rg @ Vector((s * 0.11, fwd + 0.04, 0.09 + lift))
        boot.rotation_euler = (0, 0, psi)
        boot.keyframe_insert("location", frame=f)
        boot.keyframe_insert("rotation_euler", frame=f)
    # arms: swing while walking, right one waves while standing
    for j, (up, lo, el, hand) in enumerate(arms):
        s = 1 if j == 0 else -1
        sh = R @ Vector((s * 0.24, 0, 0.5))
        aph = phase + (0 if s == 1 else math.pi)
        rest = Vector((s * 0.31, 0.13 * w * math.sin(aph), -0.02))
        if s == 1:
            wave = Vector((0.36 + 0.08 * math.sin(2 * math.pi * g / 12), 0.12, 0.72))
            rest = rest.lerp(wave, ww)
        tgt = R @ rest
        pole = Rz.to_3x3() @ Vector((s * 0.5, -0.6, -0.3 if s == -1 or ww < 0.5 else 0.4))
        elb = ik(sh, tgt, 0.3, 0.3, pole)
        place(up, sh, elb, f)
        place(lo, elb, tgt, f)
        el.location = elb
        hand.location = tgt
        el.keyframe_insert("location", frame=f)
        hand.keyframe_insert("location", frame=f)
    # ambience
    for i, l in enumerate(leds):
        on = 1.0 if math.sin(t * (1 + i % 3) * 3 + i) > -0.2 else 0.15
        l.scale = (on, on, on)
        l.keyframe_insert("scale", frame=f)
    for i, m in enumerate(motes):
        x, y, z, k, ph0, amp = mote_def[i]
        a = k * t + ph0
        m.location = (x + amp * math.sin(a), y + amp * math.cos(a), z + amp * math.sin(2 * a))
        m.keyframe_insert("location", frame=f)
    for i, lf in enumerate(leaves):
        lf.rotation_euler = (0.06 * math.sin(2 * t + i), 0.06 * math.cos(2 * t + i), 0)
        lf.keyframe_insert("rotation_euler", frame=f)
    earth.rotation_euler = (0, 0, -t / 6)
    earth.keyframe_insert("rotation_euler", frame=f)

for act in bpy.data.actions:
    try:
        fcs = list(act.fcurves)
    except AttributeError:
        fcs = []
        for layer in getattr(act, "layers", []):
            for strip in layer.strips:
                for cb in strip.channelbags:
                    fcs.extend(cb.fcurves)
    for fc in fcs:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"

# ---------------------------------------------------------------- lights / world / camera
w_ = bpy.data.worlds.new("CW_World")
w_.use_nodes = True
bgn = next(n for n in w_.node_tree.nodes if n.type == "BACKGROUND")
bgn.inputs["Color"].default_value = (0.02, 0.03, 0.06, 1)
bgn.inputs["Strength"].default_value = 1
sc.world = w_


def light(name, kind, loc, energy, color, target=None, size=1.0, rot=None):
    d = bpy.data.lights.new(name, kind)
    d.energy = energy
    d.color = color
    if kind == "AREA":
        d.size = size
    o = bpy.data.objects.new(name, d)
    coll.objects.link(o)
    o.location = loc
    if target is not None:
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if rot:
        o.rotation_euler = rot
    return o


light("Key", "AREA", (1.0, -4.0, 8.0), 1500, (0.8, 0.88, 1.0), (0, 0.2, 1.0), 8)
light("WindowGlow", "AREA", (0.3, 3.2, 3.4), 700, (0.35, 0.6, 1.0), size=5, rot=(math.radians(-90), 0, 0))
light("Kicker", "AREA", (5.0, -1.0, 4.5), 700, (1.0, 0.65, 0.35), (0, 0.3, 1.2), 2)
light("ConsoleGlow", "POINT", (-4.9, 2.4, 1.6), 150, (0.3, 0.8, 1.0))
cd = bpy.data.cameras.new("CW_Cam")
cd.lens = 26
cam = bpy.data.objects.new("CW_Cam", cd)
coll.objects.link(cam)
tgt = Vector((0, 0.6, 1.9))
for g in range(FR):
    t = 2 * math.pi * g / FR
    cam.location = (0.2 * math.sin(t), -13.0, 2.8 + 0.04 * math.sin(2 * t))
    cam.rotation_euler = (tgt - Vector(cam.location)).to_track_quat("-Z", "Y").to_euler()
    cam.keyframe_insert("location", frame=g + 1)
    cam.keyframe_insert("rotation_euler", frame=g + 1)
sc.camera = cam
bpy.context.view_layer.update()
print("built", len(sc.objects))
