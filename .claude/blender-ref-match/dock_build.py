import bpy, math, random, sys

# Mission control backdrop: a present-day, ISS-like space station over the Earth's limb with
# docked visiting vehicles (Crew Dragon, Soyuz, Cygnus). Solar wings track the sun, the robotic
# arm carries a spacewalker, clouds breathe on the planet. Loop = 144 frames @ 24 fps (6 s).
# Run headless: Blender -b --python dock_build.py -- <frames_dir_prefix> [first] [last]
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "/tmp/dock/f_"
FR = 144
TAU = 2 * math.pi
PI = math.pi

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.frame_start, sc.frame_end = 1, FR
sc.render.fps = 24
sc.render.resolution_x, sc.render.resolution_y = 1280, 720
try:
    sc.render.engine = "BLENDER_EEVEE"
except TypeError:
    pass
try:
    sc.eevee.taa_render_samples = 48
except Exception:
    pass
sc.render.image_settings.file_format = "PNG"
sc.render.filepath = OUT
if len(argv) >= 3:
    sc.frame_start, sc.frame_end = int(argv[1]), int(argv[2])

w = bpy.data.worlds.new("W")
sc.world = w
w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = (0.004, 0.007, 0.02, 1)
bg.inputs["Strength"].default_value = 1.0


def mat(name, color, rough=0.5, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


def panel_mat(name, c1, c2, scale):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ck = nt.nodes.new("ShaderNodeTexChecker")
    ck.inputs["Scale"].default_value = scale
    ck.inputs["Color1"].default_value = (*c1, 1)
    ck.inputs["Color2"].default_value = (*c2, 1)
    nt.links.new(tc.outputs["Object"], ck.inputs["Vector"])
    nt.links.new(ck.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.25
    b.inputs["Metallic"].default_value = 0.6
    return m


M = {
    "white": mat("white", (0.82, 0.84, 0.88), 0.45, 0.1),
    "grey": mat("grey", (0.42, 0.45, 0.52), 0.45, 0.5),
    "dark": mat("dark", (0.04, 0.045, 0.06), 0.5, 0.3),
    "gold": mat("gold", (0.8, 0.55, 0.14), 0.3, 0.9),
    "orange": mat("orange", (0.85, 0.33, 0.06), 0.5, 0.1),
    "olive": mat("olive", (0.38, 0.4, 0.2), 0.5, 0.3),
    "visor": mat("visor", (0.7, 0.5, 0.1), 0.05, 1.0),
    "red": mat("red", (1, 0.1, 0.05), 0.5, 0, (1.0, 0.1, 0.05), 6),
    "green": mat("green", (0.1, 1, 0.3), 0.5, 0, (0.1, 1.0, 0.3), 6),
    "lamp": mat("lamp", (1, 1, 1), 0.5, 0, (1.0, 0.95, 0.85), 8),
    "star": mat("star", (1, 1, 1), 0.5, 0, (0.8, 0.9, 1.0), 4),
    "pv": panel_mat("pv", (0.03, 0.06, 0.16), (0.07, 0.11, 0.24), 5),
    "pvg": panel_mat("pvg", (0.55, 0.35, 0.1), (0.7, 0.45, 0.14), 6),
}


def add(kind, loc, scale, m, rot=(0, 0, 0), parent=None, **kw):
    if kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=24, ring_count=12)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(location=loc, vertices=28, **kw)
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(location=loc, vertices=28, **kw)
    o = bpy.context.active_object
    o.scale = scale
    o.rotation_euler = rot
    o.data.materials.append(m)
    if kind != "cube":
        bpy.ops.object.shade_smooth()
    if parent:
        o.parent = parent
    return o


def empty(loc, parent=None):
    o = bpy.data.objects.new("E", None)
    sc.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o


RX = (0, PI / 2, 0)   # cylinder along X
RY = (PI / 2, 0, 0)   # cylinder along Y

# ---- Earth -----------------------------------------------------------------------------
R = 520.0
EC = (30, 150, -R - 55)
earth = add("sphere", EC, (R, R, R), M["white"])
em = bpy.data.materials.new("earth")
em.use_nodes = True
nt = em.node_tree
b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
tc = nt.nodes.new("ShaderNodeTexCoord")
mp = nt.nodes.new("ShaderNodeMapping")
mp.inputs["Scale"].default_value = (2.2, 2.2, 2.2)
nz = nt.nodes.new("ShaderNodeTexNoise")
try:
    nz.noise_dimensions = "4D"
except Exception:
    pass
nz.inputs["Scale"].default_value = 3.0
nz.inputs["Detail"].default_value = 7.0
nz.inputs["Roughness"].default_value = 0.6
cr = nt.nodes.new("ShaderNodeValToRGB")
cr.color_ramp.elements[0].position = 0.5
cr.color_ramp.elements[0].color = (0.006, 0.025, 0.09, 1)
cr.color_ramp.elements[1].position = 0.64
cr.color_ramp.elements[1].color = (0.5, 0.56, 0.68, 1)
nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
nt.links.new(nz.outputs["Fac"], cr.inputs["Fac"])
nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])
b.inputs["Roughness"].default_value = 0.6
earth.data.materials.clear()
earth.data.materials.append(em)
wsock = nz.inputs["W"] if "W" in nz.inputs else None
if wsock is not None:
    for i in range(1, FR + 1):
        wsock.default_value = 0.35 * math.sin(TAU * i / FR)
        wsock.keyframe_insert("default_value", frame=i)

# ---- station ---------------------------------------------------------------------------
st = empty((0, 0, 0))

# pressurized core along Y
core = [
    # (y, length, radius, material)
    (-9.0, 6.0, 2.0, "grey"),    # Russian service module
    (-2.5, 7.0, 2.1, "white"),   # Zarya / Unity
    (6.5, 10.0, 2.2, "white"),   # Destiny lab
    (14.0, 5.0, 2.3, "white"),   # Harmony node
    (19.5, 6.0, 2.4, "white"),   # Columbus / JEM style module
]
for y, ln, r, mk in core:
    add("cyl", (0, y, 0), (r, r, ln / 2), M[mk], rot=RY, parent=st)
# swap the cylinder depth: add() scales Z for a default Z-axis cylinder; rotate gives Y length
for y in (-5.8, 4.0, 11.6, 16.8):
    add("sphere", (0, y, 0), (2.5, 1.2, 2.5), M["grey"], parent=st)
# gold insulation bands
for y in (-8.0, 2.0, 10.0):
    add("cyl", (0, y, 0), (2.25, 2.25, 0.45), M["gold"], rot=RY, parent=st)

# truss along X, crossing the core at y = 6.5, 3.5 above it
truss_z = 3.6
for dx in (-1, 1):
    for dz in (-1, 1):
        add("cyl", (0, 6.5 + dx * 0.9, truss_z + dz * 0.9), (0.14, 0.14, 25), M["grey"], rot=RX, parent=st)
for k in range(-24, 25, 3):
    add("cube", (k, 6.5, truss_z), (0.07, 1.0, 1.0), M["grey"], parent=st)
    add("cube", (k, 6.5, truss_z), (0.07, 1.0, 0.07), M["grey"], parent=st)
# vertical stalk from the core up to the truss
add("cyl", (0, 6.5, 2.2 + 0.8), (0.9, 0.9, 1.0), M["white"], parent=st)

# radiators (white) hanging from the truss centre
for sx in (-1, 1):
    rad = add("cube", (sx * 11, 6.5, truss_z + 5.4), (4.4, 0.06, 3.4), M["white"], parent=st)
    add("cube", (sx * 11, 6.5, truss_z + 2.0), (0.2, 0.3, 0.2), M["grey"], parent=st)

# ---- solar wings (rotate about the truss axis) ------------------------------------------
wings = []
for sx in (-1, 1):
    for mx_ in (0,):
        piv = empty((sx * 22, 6.5, truss_z), parent=st)
        add("cube", (0, 0, 0), (1.0, 0.7, 0.7), M["grey"], parent=piv)
        for sz in (-1, 1):
            add("cube", (0, 0, sz * 11.5), (6.0, 0.07, 10.5), M["pv"], parent=piv)
            add("cube", (0, 0.08, sz * 11.5), (0.15, 0.04, 10.5), M["gold"], parent=piv)
            add("cube", (0, 0, sz * 22.3), (6.0, 0.1, 0.25), M["grey"], parent=piv)
        wings.append((piv, sx))
for piv, sx in wings:
    for i in range(1, FR + 1):
        piv.rotation_euler = (0.55 + 0.14 * math.sin(TAU * i / FR + (0.6 if sx > 0 else 0)), 0, 0)
        piv.keyframe_insert("rotation_euler", frame=i)

# small aft solar wings on the Russian module
for sx in (-1, 1):
    piv = empty((sx * 2.2, -8.5, 0), parent=st)
    add("cube", (sx * 4.8, 0, 0), (4.4, 0.05, 1.8), M["pvg"], parent=piv)
    piv.rotation_euler = (0, 0, 0)

# ---- docked vehicles ---------------------------------------------------------------------
# Crew Dragon on the -X port of the forward node (nose toward the node)
dr = empty((-2.4, -2.5, 0), parent=st)
dr.rotation_euler = (0, 0, PI)
add("cyl", (1.3, 0, 0), (0.9, 0.9, 0.7), M["white"], rot=RX, parent=dr)
add("cone", (2.6, 0, 0), (1.9, 1.9, 1.2), M["white"], rot=(0, PI / 2, 0), parent=dr)
add("cyl", (0.45, 0, 0), (0.7, 0.7, 0.25), M["dark"], rot=RX, parent=dr)
add("cyl", (4.4, 0, 0), (2.0, 2.0, 1.2), M["white"], rot=RX, parent=dr)
add("cyl", (5.9, 0, 0), (2.0, 2.0, 0.55), M["dark"], rot=RX, parent=dr)
add("cube", (5.2, 0, 2.05), (1.6, 0.08, 0.2), M["dark"], parent=dr)

# Cygnus on the -X port of Harmony
cy = empty((-2.4, 14.0, 0), parent=st)
add("cyl", (-0.2, 0, 0), (0.8, 0.8, 0.35), M["grey"], rot=RX, parent=cy)
add("cyl", (-2.0, 0, 0), (1.5, 1.5, 1.5), M["white"], rot=RX, parent=cy)
add("cyl", (-4.4, 0, 0), (1.5, 1.5, 0.9), M["gold"], rot=RX, parent=cy)
for sz in (-1, 1):
    add("cyl", (-3.2, 0, sz * 3.0), (1.9, 1.9, 0.05), M["pv"], rot=(0, PI / 2, 0), parent=cy)

# Soyuz on the aft end of the Russian module
sy = empty((0, -12.2, 0), parent=st)
add("cyl", (0, -0.5, 0), (0.7, 0.7, 0.55), M["white"], rot=RY, parent=sy)
add("sphere", (0, -1.8, 0), (1.15, 1.2, 1.15), M["white"], parent=sy)
add("cyl", (0, -3.3, 0), (1.35, 1.35, 1.0), M["olive"], rot=RY, parent=sy)
for sx in (-1, 1):
    add("cube", (sx * 3.3, -3.3, 0), (2.0, 0.04, 0.9), M["pv"], parent=sy)
add("cyl", (0, -4.6, 0), (0.55, 0.55, 0.35), M["dark"], rot=RY, parent=sy)

# ---- robotic arm with a spacewalker ------------------------------------------------------
arm = empty((3.0, 3.4, 2.4), parent=st)
add("sphere", (0, 0, 0), (0.55, 0.55, 0.55), M["white"], parent=arm)
b1 = empty((0, 0, 0), parent=arm)
add("cyl", (0, 0, 4.0), (0.28, 0.28, 4.0), M["white"], parent=b1)
elbow = empty((0, 0, 8.0), parent=b1)
add("sphere", (0, 0, 0), (0.55, 0.55, 0.55), M["white"], parent=elbow)
b2 = empty((0, 0, 0), parent=elbow)
add("cyl", (0, 0, 4.0), (0.28, 0.28, 4.0), M["white"], parent=b2)
hand = empty((0, 0, 8.0), parent=b2)
add("cube", (0, 0, 0.2), (0.4, 0.4, 0.3), M["grey"], parent=hand)

# spacewalker standing on the arm tip (feet on the end effector)
ast = empty((0, 0, 0.55), parent=hand)
add("cube", (0, 0, 0.9), (0.38, 0.28, 0.6), M["white"], parent=ast)
add("sphere", (0, 0, 1.7), (0.3, 0.3, 0.3), M["white"], parent=ast)
add("sphere", (0, -0.12, 1.72), (0.22, 0.2, 0.2), M["visor"], parent=ast)
for sx in (-1, 1):
    add("cyl", (sx * 0.17, 0, 0.25), (0.11, 0.11, 0.3), M["white"], parent=ast)
    add("cyl", (sx * 0.5, 0, 1.15), (0.1, 0.1, 0.32), M["white"], rot=(0, sx * 0.9, 0), parent=ast)
add("sphere", (0, -0.2, 2.0), (0.05, 0.05, 0.05), M["lamp"], parent=ast)

# the arm swings slowly; everything periodic
for i in range(1, FR + 1):
    a = TAU * i / FR
    arm.rotation_euler = (0, 0, 0.9 + 0.35 * math.sin(a))
    b1.rotation_euler = (0.42 + 0.12 * math.sin(a + 0.8), 0.55, 0)
    elbow.rotation_euler = (0, -1.05 + 0.18 * math.sin(a + 2.0), 0)
    hand.rotation_euler = (0.1 * math.sin(2 * a), 0, 0)
    ast.rotation_euler = (0, 0, 0.5 * math.sin(a + 1.2))
    for o in (arm, b1, elbow, hand, ast):
        o.keyframe_insert("rotation_euler", frame=i)

# ---- blinking lights ---------------------------------------------------------------------
for k, (loc, mk, ph) in enumerate([
    ((0, 22.8, 1.8), "red", 0), ((-30, 6.5, truss_z + 1), "red", 24),
    ((30, 6.5, truss_z + 1), "green", 24), ((0, -14.2, 1.2), "red", 48),
]):
    o = add("sphere", loc, (0.2, 0.2, 0.2), M[mk], parent=st)
    for i in range(1, FR + 1):
        on = ((i + ph) % 48) < 6
        s = 1.0 if on else 0.05
        o.scale = (0.2 * s, 0.2 * s, 0.2 * s)
        o.keyframe_insert("scale", frame=i)

# ---- stars -------------------------------------------------------------------------------
rng = random.Random(11)
for n in range(520):
    az = rng.uniform(0, TAU)
    el = rng.uniform(0.02, 1.2)
    d = 800
    p = (d * math.cos(el) * math.cos(az), 150 + d * math.cos(el) * math.sin(az), d * math.sin(el))
    k = rng.uniform(0.6, 2.0)
    add("sphere", p, (k, k, k), M["star"])

# ---- light, camera -----------------------------------------------------------------------
bpy.ops.object.light_add(type="SUN", location=(0, 0, 10))
sun = bpy.context.active_object
sun.rotation_euler = (math.radians(55), math.radians(10), math.radians(-120))
sun.data.energy = 3.6
sun.data.color = (1.0, 0.95, 0.88)
bpy.ops.object.light_add(type="AREA", location=(-20, -30, 10))
fill = bpy.context.active_object
fill.data.energy = 4000
fill.data.size = 30
fill.data.color = (0.45, 0.6, 1.0)
fill.rotation_euler = (math.radians(75), 0, math.radians(-35))

from mathutils import Vector
TARGET = Vector((0, 8, 0))
bpy.ops.object.camera_add(location=(-58, -44, 13))
cam = bpy.context.active_object
cam.data.lens = 30
sc.camera = cam
for i in range(1, FR + 1):
    a = TAU * i / FR
    cam.location = (-58 + 0.5 * math.sin(a), -44 + 0.3 * math.sin(2 * a), 13 + 0.25 * math.sin(a + 1))
    d = TARGET - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    cam.keyframe_insert("location", frame=i)
    cam.keyframe_insert("rotation_euler", frame=i)

for act in bpy.data.actions:
    try:
        fcs = act.fcurves
    except AttributeError:
        fcs = []
        for layer in getattr(act, "layers", []):
            for strip in layer.strips:
                for cb in strip.channelbags:
                    fcs.extend(cb.fcurves)
    for fc in fcs:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"

if "--render" in argv:
    bpy.ops.render.render(animation=True)
