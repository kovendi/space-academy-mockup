import bpy, math, random, sys
from mathutils import Vector

# Mission warp: a small ship flies away from the camera into the infinite; stars streak
# past and light gates rush toward the camera. Loop = 144 frames @ 24 fps (6 s).
# Run headless: Blender -b --python warp_build.py -- <frames_dir> [first] [last]
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "/tmp/warp/f_"
FR = 144
L = 72.0
Y0 = -4.0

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
bg.inputs["Color"].default_value = (0.004, 0.008, 0.03, 1)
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


M = {
    "hull": mat("hull", (0.75, 0.8, 0.9), 0.35, 0.5),
    "hull2": mat("hull2", (0.25, 0.3, 0.42), 0.4, 0.7),
    "accent": mat("accent", (0.9, 0.4, 0.08), 0.5),
    "glass": mat("glass", (0.02, 0.06, 0.14), 0.05, 0.3, (0.1, 0.4, 0.9), 1.2),
    "flame": mat("flame", (1, 0.6, 0.2), 0.5, 0, (1.0, 0.55, 0.15), 7),
    "core": mat("core", (1, 1, 1), 0.5, 0, (1.0, 0.9, 0.7), 7),
    "star": mat("star", (1, 1, 1), 0.5, 0, (0.7, 0.85, 1.0), 3.5),
    "starw": mat("starw", (1, 1, 1), 0.5, 0, (1.0, 0.7, 0.35), 3),
    "ring": mat("ring", (0.3, 0.6, 1), 0.5, 0, (0.2, 0.5, 1.0), 1.4),
    "ringa": mat("ringa", (1, 0.6, 0.2), 0.5, 0, (1.0, 0.5, 0.12), 1.6),
}


def add(kind, loc, scale, m, rot=(0, 0, 0), **kw):
    if kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=24, ring_count=12)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(location=loc, vertices=24, **kw)
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(location=loc, vertices=24, **kw)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(location=loc, major_segments=96, minor_segments=8, **kw)
    o = bpy.context.active_object
    o.scale = scale
    o.rotation_euler = rot
    o.data.materials.append(m)
    if kind != "cube":
        bpy.ops.object.shade_smooth()
    return o


TAU = 2 * math.pi
# ---- ship (rear view, flying +Y) -------------------------------------------
ship = bpy.data.objects.new("Ship", None)
sc.collection.objects.link(ship)
ship.location = (0, 15, -0.6)
parts = [
    add("cyl", (0, 0, 0), (0.55, 0.55, 2.0), M["hull"], rot=(math.pi / 2, 0, 0)),
    add("cone", (0, 2.6, 0), (0.55, 0.55, 1.2), M["hull"], rot=(-math.pi / 2, 0, 0)),
    add("sphere", (0, 0.7, 0.45), (0.38, 0.9, 0.3), M["glass"]),
    add("cube", (-1.15, -0.3, -0.05), (1.0, 0.7, 0.06), M["hull2"]),
    add("cube", (1.15, -0.3, -0.05), (1.0, 0.7, 0.06), M["hull2"]),
    add("cube", (0, -0.9, 0.7), (0.05, 0.6, 0.55), M["accent"]),
    add("cyl", (-0.75, -1.1, -0.1), (0.22, 0.22, 0.5), M["hull2"], rot=(math.pi / 2, 0, 0)),
    add("cyl", (0.75, -1.1, -0.1), (0.22, 0.22, 0.5), M["hull2"], rot=(math.pi / 2, 0, 0)),
]
flames = [
    add("cone", (x, -1.9, -0.1), (0.2, 0.2, 1.0), M["flame"], rot=(math.pi / 2, 0, 0))
    for x in (-0.75, 0.75)
] + [add("cone", (0, -2.3, 0), (0.3, 0.3, 1.4), M["flame"], rot=(math.pi / 2, 0, 0))]
cores = [add("sphere", (x, -1.7, -0.1), (0.2, 0.2, 0.2), M["core"]) for x in (-0.75, 0.75)]
for p in parts + flames + cores:
    p.parent = ship
for i in range(1, FR + 1):
    sc.frame_set(i)
    a = TAU * i / FR
    ship.location = (0.5 * math.sin(a), 15, -0.6 + 0.25 * math.sin(2 * a))
    ship.rotation_euler = (0.03 * math.sin(2 * a), 0, 0.08 * math.sin(a))
    ship.keyframe_insert("location", frame=i)
    ship.keyframe_insert("rotation_euler", frame=i)
    rnd = random.Random(i)
    for f in flames:
        k = rnd.uniform(0.8, 1.25)
        f.scale = (0.2 * k, 0.2 * k, 1.0 * k)
        f.keyframe_insert("scale", frame=i)

# ---- stars -------------------------------------------------------------------
rng = random.Random(7)
for n in range(130):
    ang = rng.uniform(0, TAU)
    r = rng.uniform(6, 30)
    k = 1
    y0 = rng.uniform(Y0, Y0 + L)
    warm = rng.random() < 0.12
    ln = 0.5 * k * rng.uniform(0.7, 1.4)
    th = rng.uniform(0.012, 0.028) * (1 + r / 40)
    o = add("cube", (r * math.cos(ang), y0, r * math.sin(ang)), (th, ln, th), M["starw" if warm else "star"])
    o.keyframe_insert("location", frame=1)  # placeholder, overwritten below
    speed = L * k / FR
    for i in range(1, FR + 1):
        y = Y0 + ((y0 - Y0 - speed * (i - 1)) % L)
        s = max(0.0, min(1.0, (Y0 + L - y) / 18.0)) * min(1.0, (y - Y0) / 14.0)
        o.location = (r * math.cos(ang), y, r * math.sin(ang))
        o.scale = (th * s, ln * s, th * s)
        o.keyframe_insert("location", frame=i)
        o.keyframe_insert("scale", frame=i)

# ---- gates (rings rushing toward camera) -------------------------------------
NR, RK = 3, 1
for n in range(NR):
    o = add("torus", (0, 0, 0), (1, 1, 1), M["ringa" if n == 2 else "ring"], rot=(math.pi / 2, 0, 0), major_radius=8.5, minor_radius=0.07)
    y0 = Y0 + L * n / NR
    speed = L * RK / FR
    # spacing L/NR = 24 -> RK*L/NR frames... every ring period divides FR
    for i in range(1, FR + 1):
        y = Y0 + ((y0 - Y0 - speed * (i - 1)) % L)
        s = max(0.0, min(1.0, (Y0 + L - y) / 25.0 * min(1.0, (y - Y0) / 14.0)))
        o.location = (0, y, 0)
        o.scale = (s, s, s)
        o.keyframe_insert("location", frame=i)
        o.keyframe_insert("scale", frame=i)

# ---- lights, camera ------------------------------------------------------------
bpy.ops.object.light_add(type="SUN", location=(3, 0, 6))
sun = bpy.context.active_object
sun.rotation_euler = (math.radians(50), 0, math.radians(20))
sun.data.energy = 2.2
sun.data.color = (0.7, 0.8, 1.0)
bpy.ops.object.light_add(type="POINT", location=(0, 12.5, -0.6))
eng = bpy.context.active_object
eng.data.energy = 900
eng.data.color = (1.0, 0.6, 0.25)

bpy.ops.object.camera_add(location=(0, 0, 0))
cam = bpy.context.active_object
cam.data.lens = 28
sc.camera = cam
for i in range(1, FR + 1):
    a = TAU * i / FR
    cam.location = (0.15 * math.sin(a), 0, 0.1 * math.sin(2 * a))
    cam.rotation_euler = (math.pi / 2 + 0.01 * math.sin(2 * a), 0, 0.012 * math.sin(a))
    cam.keyframe_insert("location", frame=i)
    cam.keyframe_insert("rotation_euler", frame=i)

# linear interpolation for every fcurve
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

if "--" in sys.argv and len(argv) >= 3 or "--render" in argv:
    bpy.ops.render.render(animation=True)
