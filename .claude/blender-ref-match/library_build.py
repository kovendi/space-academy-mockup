import bpy, math, random
from mathutils import Vector, Matrix, Euler

# Starship library: astronauts read books / tablets. Loop = 144 frames @ 24 fps (6 s).
# Astronaut front is -Y (camera sits at -Y). Static-ish poses, periodic micro-motion.
NAME = "Library"
FR = 144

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
    m = bpy.data.materials.new(f"LB_{name}")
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
    "floor": mat("floor", (0.05, 0.06, 0.085), 0.4, 0.5),
    "rug": mat("rug", (0.08, 0.14, 0.3), 0.9),
    "rug2": mat("rug2", (0.9, 0.4, 0.1), 0.8, 0, (0.9, 0.4, 0.1), 0.6),
    "wall": mat("wall", (0.07, 0.09, 0.13), 0.5, 0.7),
    "frame": mat("frame", (0.14, 0.17, 0.23), 0.35, 0.85),
    "wood": mat("wood", (0.22, 0.13, 0.08), 0.6, 0.1),
    "dark": mat("dark", (0.03, 0.035, 0.045), 0.5, 0.6),
    "suit": mat("suit", (0.85, 0.87, 0.92), 0.55),
    "suit2": mat("suit2", (0.55, 0.58, 0.68), 0.6),
    "visor": mat("visor", (0.01, 0.03, 0.08), 0.04, 0.3),
    "a_orange": mat("a_orange", (0.9, 0.35, 0.08), 0.5),
    "a_teal": mat("a_teal", (0.05, 0.6, 0.6), 0.5),
    "a_yellow": mat("a_yellow", (0.95, 0.75, 0.1), 0.5),
    "a_red": mat("a_red", (0.8, 0.12, 0.15), 0.5),
    "a_violet": mat("a_violet", (0.45, 0.3, 0.9), 0.5),
    "pouf": mat("pouf", (0.12, 0.2, 0.4), 0.85),
    "paper": mat("paper", (0.9, 0.88, 0.8), 0.9, 0, (0.9, 0.88, 0.8), 0.25),
    "cover": mat("cover", (0.7, 0.18, 0.12), 0.6),
    "screen": mat("screen", (0.5, 0.8, 1), 0.3, 0, (0.45, 0.8, 1.0), 4.0),
    "line": mat("line", (1, 1, 1), 0.5, 0, (1, 1, 1), 9),
    "holo": mat("holo", (0.3, 0.9, 1), 0.5, 0, (0.3, 0.9, 1.0), 5),
    "lamp": mat("lamp", (1, 0.8, 0.5), 0.5, 0, (1.0, 0.75, 0.4), 8),
    "star": mat("star", (1, 1, 1), 0.5, 0, (1, 1, 1), 18),
    "ocean": mat("ocean", (0.05, 0.25, 0.8), 0.6, 0, (0.08, 0.3, 0.95), 3.2),
    "land": mat("land", (0.25, 0.5, 0.2), 0.6, 0, (0.2, 0.5, 0.2), 2.0),
    "cloud": mat("cloud", (1, 1, 1), 0.8, 0, (0.8, 0.85, 1), 1.0),
    "b1": mat("b1", (0.55, 0.12, 0.1), 0.7),
    "b2": mat("b2", (0.1, 0.3, 0.5), 0.7),
    "b3": mat("b3", (0.75, 0.55, 0.12), 0.7),
    "b4": mat("b4", (0.15, 0.4, 0.3), 0.7),
    "b5": mat("b5", (0.35, 0.2, 0.5), 0.7),
    "b6": mat("b6", (0.75, 0.72, 0.65), 0.7),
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


def limb(name, r, m):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=1, vertices=12)
    o = bpy.context.active_object
    o.name = name
    for v in o.data.vertices:
        v.co.z += 0.5
    o.rotation_mode = "QUATERNION"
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
    o.matrix_parent_inverse = Matrix.Identity(4)
    return o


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


# ---------------------------------------------------------------- environment
WY = 6.5  # back wall plane
box("Floor", (0, 2, -0.1), (30, 20, 0.2), "floor")
cyl("Rug", (0, 2.0, 0.005), 4.2, 0.01, "rug", verts=64)
cyl("RugRing", (0, 2.0, 0.008), 4.0, 0.01, "rug2", verts=64)
cyl("RugIn", (0, 2.0, 0.011), 3.9, 0.01, "rug", verts=64)
# back wall with a window in the middle (Earth behind)
WX0, WX1, WZ0, WZ1 = -2.0, 2.0, 0.8, 3.9
box("WallL", (-6.5, WY, 2.5), (9.0, 0.4, 5.0), "wall")
box("WallR", (6.5, WY, 2.5), (9.0, 0.4, 5.0), "wall")
box("WallBot", (0, WY, WZ0 / 2), (4.0, 0.4, WZ0), "wall")
box("WallTop", (0, WY, (WZ1 + 5.0) / 2), (4.0, 0.4, 5.0 - WZ1), "wall")
for x in (WX0, WX1):
    box(f"WinFrameV{x}", (x, WY - 0.12, (WZ0 + WZ1) / 2), (0.16, 0.3, WZ1 - WZ0 + 0.16), "frame")
for z in (WZ0, WZ1):
    box(f"WinFrameH{z}", (0, WY - 0.12, z), (4.16, 0.3, 0.16), "frame")
box("WinMull", (0, WY - 0.1, (WZ0 + WZ1) / 2), (0.1, 0.26, WZ1 - WZ0), "frame")
# Earth + stars behind the window
earth_piv = empty("EarthPivot", loc=(0, 17, -5.2))
E = sph("Earth", (0, 17, -5.2), 10.0, "ocean", seg=64)
adopt(E, earth_piv); E.location = (0, 0, 0)
rr = random.Random(5)
for i in range(46):
    az = rr.uniform(0, 6.283); el = rr.uniform(-0.2, 1.1)
    d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    o = sph(f"Blob{i}", d * 10.02, rr.uniform(0.7, 1.5), "land" if i % 2 else "cloud", (1, 1, 0.12), seg=16)
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    adopt(o, earth_piv)
for i in range(120):
    x = rr.uniform(-12, 12); z = rr.uniform(-1, 14)
    if x * x + (z + 5.2) ** 2 < 10.5 ** 2 and z < 5:
        continue
    sph(f"Star{i}", (x, 40, z), rr.uniform(0.05, 0.13), "star", seg=6)

# bookshelves on both sides of the window
BK = ["b1", "b2", "b3", "b4", "b5", "b6"]
for side in (-1, 1):
    x0 = 2.4 if side == 1 else -2.4
    for row in range(5):
        z0 = 0.25 + row * 0.98
        box(f"Board{side}{row}", (side * 5.8, WY - 0.28, z0), (7.6, 0.45, 0.07), "wood")
        x = 0.0
        k = 0
        while x < 7.2:
            w = rr.uniform(0.1, 0.2)
            h = rr.uniform(0.55, 0.82)
            if rr.random() < 0.1:
                x += w * 2
                continue
            tilt = rr.uniform(-0.25, 0.25) if rr.random() < 0.06 else 0
            box(f"Bk{side}{row}_{k}", (side * (2.45 + x + w / 2), WY - 0.3, z0 + 0.04 + h / 2),
                (w, 0.34, h), BK[rr.randrange(6)], rot=(0, tilt, 0))
            x += w + 0.01
            k += 1
    box(f"ShelfSide{side}", (side * 9.65, WY - 0.28, 2.5), (0.1, 0.45, 5.0), "wood")
# ceiling + warm lamp strips
box("Ceiling", (0, 2, 5.0), (30, 20, 0.2), "wall")
for i in range(-3, 4):
    box(f"Rib{i}", (i * 3.4, 2, 4.85), (0.25, 14, 0.25), "frame")
    box(f"RibLamp{i}", (i * 3.4 + 1.7, 3.0, 4.74), (0.7, 3.0, 0.04), "lamp")
# side reading booths hint (walls)
box("SideL", (-11, 2, 2.5), (0.3, 14, 5.0), "wall")
box("SideR", (11, 2, 2.5), (0.3, 14, 5.0), "wall")

# ---------------------------------------------------------------- astronaut builder
class Astro:
    def __init__(self, idx, acc, origin, yaw, pose, scale=1.0, floatamp=0.0, ph=0.0):
        self.i, self.acc, self.o, self.yaw, self.pose, self.s = idx, acc, Vector(origin), yaw, pose, scale
        self.floatamp, self.ph = floatamp, ph
        self.hz = 0.55 if pose == "sit" else 0.62
        hz = self.hz
        self.root = empty(f"A{idx}", loc=origin)
        r = self.root
        r.rotation_euler = (0, 0, yaw)
        r.scale = (scale, scale, scale)
        for p in (
            sph(f"A{idx}Torso", (0, 0, hz + 0.38), 0.23, "suit", (1.0, 0.72, 1.2)),
            sph(f"A{idx}Belly", (0, -0.01, hz + 0.1), 0.2, "suit2", (1.0, 0.75, 0.7)),
            sph(f"A{idx}Pack", (0, 0.2, hz + 0.4), 0.19, "suit2", (0.95, 0.55, 1.15)),
            box(f"A{idx}Chest", (0, -0.14, hz + 0.42), (0.2, 0.05, 0.14), acc),
        ):
            adopt(p, r)
        self.torso = r.children[0]
        self.head = empty(f"A{idx}Head", r, (0, 0, hz + 0.65))
        for p, loc in (
            (sph(f"A{idx}Helmet", (0, 0, 0), 0.23, "suit", seg=32), (0, -0.02, 0.17)),
            (sph(f"A{idx}Visor", (0, 0, 0), 0.185, "visor", (0.95, 0.65, 0.8), seg=32), (0, -0.14, 0.17)),
            (cyl(f"A{idx}Collar", (0, 0, 0), 0.15, 0.07, acc), (0, 0, 0.0)),
        ):
            adopt(p, self.head); p.location = loc
        self.limbs = {}
        for side in "LR":
            self.limbs[side] = dict(
                th=limb(f"A{idx}Th{side}", 0.085, "suit"), sh=limb(f"A{idx}Sh{side}", 0.075, "suit2"),
                knee=sph(f"A{idx}Knee{side}", (0, 0, 0), 0.08, "suit2", seg=10),
                boot=sph(f"A{idx}Boot{side}", (0, 0, 0), 0.1, acc, (0.9, 1.5, 0.7), seg=12),
                ua=limb(f"A{idx}Ua{side}", 0.06, "suit"), fa=limb(f"A{idx}Fa{side}", 0.055, "suit2"),
                el=sph(f"A{idx}El{side}", (0, 0, 0), 0.06, "suit", seg=10),
                hand=sph(f"A{idx}Hand{side}", (0, 0, 0), 0.06, acc, seg=10))

    def pos(self, f):
        u = 2 * math.pi * (f % FR) / FR
        return self.o + Vector((0, 0, self.floatamp * math.sin(u + self.ph)))

    def W(self, p, f):  # local -> world
        m = Matrix.Translation(self.pos(f)) @ Matrix.Rotation(self.yaw, 4, "Z") @ Matrix.Scale(self.s, 4)
        return m @ Vector(p)

    def key_body(self, f, nod=0.0, yawh=0.0):
        t = 2 * math.pi * (f % FR) / FR
        self.root.location = self.pos(f)
        self.root.keyframe_insert("location", frame=f)
        if self.floatamp:
            self.root.rotation_euler = (0.03 * math.sin(t + self.ph + 1), 0.04 * math.sin(t + self.ph + 2), self.yaw + 0.06 * math.sin(t + self.ph))
        else:
            self.root.rotation_euler = (0, 0, self.yaw)
        self.root.keyframe_insert("rotation_euler", frame=f)
        br = 0.022 * math.sin(2 * t + self.ph)
        self.torso.scale = (1 + br, 1 + br, 1.2 * (1 + 1.5 * br))
        self.torso.keyframe_insert("scale", frame=f)
        self.head.rotation_euler = (nod, 0, yawh)
        self.head.keyframe_insert("rotation_euler", frame=f)

    def key_legs(self, f):
        hz = self.hz
        for side, sx in (("L", -1), ("R", 1)):
            Lm = self.limbs[side]
            hip = self.W((sx * 0.11, 0, hz), f)
            if self.pose == "sit":
                foot = self.W((sx * 0.15, -0.5, 0.1), f)
                pole = Vector((0, -1, 1.2)) @ Matrix.Rotation(self.yaw, 3, "Z").transposed().transposed()
            else:  # cross-legged float
                foot = self.W((-sx * 0.17, -0.3 - 0.05 * (sx > 0), hz - 0.17), f)
                pole = Matrix.Rotation(self.yaw, 3, "Z") @ Vector((sx * 1.0, -0.35, 0.3))
            if self.pose == "sit":
                pole = Matrix.Rotation(self.yaw, 3, "Z") @ Vector((0, -0.3, 1.0))
            kn = ik(hip, foot, 0.46 * self.s, 0.44 * self.s, pole)
            place(Lm["th"], hip, kn, f); place(Lm["sh"], kn, foot, f)
            for k, v in (("knee", kn), ("boot", foot)):
                Lm[k].location = v; Lm[k].keyframe_insert("location", frame=f)
            # keep boots oriented with the body yaw
            Lm["boot"].rotation_euler = (0, 0, self.yaw); Lm["boot"].keyframe_insert("rotation_euler", frame=f)

    def key_arms(self, f, hands):  # hands: {"L": world pos, "R": world pos}
        hz = self.hz
        for side, sx in (("L", -1), ("R", 1)):
            Lm = self.limbs[side]
            sh = self.W((sx * 0.27, 0, hz + 0.55), f)
            hd = hands[side]
            pole = Matrix.Rotation(self.yaw, 3, "Z") @ Vector((sx * 0.7, 0.4, -1.0))
            el = ik(sh, hd, 0.3 * self.s, 0.28 * self.s, pole)
            place(Lm["ua"], sh, el, f); place(Lm["fa"], el, hd, f)
            for k, v in (("el", el), ("hand", hd)):
                Lm[k].location = v; Lm[k].keyframe_insert("location", frame=f)


def book_matrix(center, normal_to):
    # pages in local XY, spine along local Y (points up), normal +Z toward the reader
    d = (normal_to - center).normalized()
    q = d.to_track_quat("Z", "Y")
    return Matrix.Translation(center) @ q.to_matrix().to_4x4()


def make_book(name, cover="cover"):
    root = empty(name)
    parts = [
        box(f"{name}CovL", (-0.095, 0, -0.012), (0.19, 0.27, 0.014), cover),
        box(f"{name}CovR", (0.095, 0, -0.012), (0.19, 0.27, 0.014), cover),
        box(f"{name}PgL", (-0.09, 0, 0.0), (0.17, 0.25, 0.014), "paper"),
        box(f"{name}PgR", (0.09, 0, 0.0), (0.17, 0.25, 0.014), "paper"),
    ]
    for l in range(5):
        parts.append(box(f"{name}TxL{l}", (-0.09, 0.08 - l * 0.045, 0.009), (0.12, 0.008, 0.002), "dark"))
        parts.append(box(f"{name}TxR{l}", (0.09, 0.08 - l * 0.045, 0.009), (0.12, 0.008, 0.002), "dark"))
    for p in parts:
        adopt(p, root)
    pivot = empty(f"{name}Pivot", root)
    pg = box(f"{name}Turn", (0.09, 0, 0.012), (0.17, 0.25, 0.006), "paper")
    adopt(pg, pivot)
    pg.location = (0.09, 0, 0.012)
    return root, pivot, pg


def make_tablet(name):
    root = empty(name)
    body = box(f"{name}Body", (0, 0, 0), (0.30, 0.21, 0.014), "dark")
    scr = box(f"{name}Scr", (0, 0, 0.008), (0.28, 0.19, 0.002), "screen")
    adopt(body, root); adopt(scr, root)
    lines = []
    for l in range(5):
        ln = box(f"{name}Ln{l}", (-0.03 + 0.0, 0.065 - l * 0.03, 0.01), (0.16 - 0.02 * (l % 3), 0.008, 0.002), "line")
        adopt(ln, root)
        lines.append(ln)
    img = box(f"{name}Img", (0.095, 0.03, 0.01), (0.07, 0.07, 0.002), "holo")
    adopt(img, root)
    return root, lines


# ---------------------------------------------------------------- astronauts
# A: sitting on a pouf, left, reading an open book, page turns twice per loop
A = Astro(0, "a_orange", (-2.0, 2.0, 0.0), -0.35, "sit")
cyl("PoufA", (-2.0, 2.0, 0.24), 0.4, 0.48, "pouf", verts=32)
bookA, pivA, pgA = make_book("BookA", "cover")
# B: floating cross-legged in the middle, tablet + orbiting holo panels
B = Astro(1, "a_teal", (0.15, 3.0, 1.2), 0.1, "float", floatamp=0.13, ph=0.6)
tabB, linesB = make_tablet("TabB")
holos = []
for k in range(4):
    h = box(f"HoloP{k}", (0, 0, 0), (0.2, 0.012, 0.13), "holo")
    holos.append(h)
# C: sitting on a stool at a desk (right), writing in a notebook + tablet on the desk
C = Astro(2, "a_yellow", (2.2, 2.0, 0.0), 0.4, "sit")
cyl("StoolC", (2.2, 2.0, 0.26), 0.25, 0.52, "pouf", verts=32)
def CW(p):
    return Vector((2.2, 2.0, 0.0)) + Matrix.Rotation(0.4, 3, "Z") @ Vector(p)


box("DeskTop", CW((0.0, -0.85, 0.86)), (1.4, 0.8, 0.06), "wood", rot=(0, 0, 0.4))
box("DeskLegA", CW((0.55, -1.1, 0.42)), (0.06, 0.06, 0.84), "frame")
box("DeskLegB", CW((-0.55, -1.1, 0.42)), (0.06, 0.06, 0.84), "frame")
box("DeskLegC", CW((0.55, -0.6, 0.42)), (0.06, 0.06, 0.84), "frame")
tabC, linesC = make_tablet("TabC")
tabC.location = CW((-0.3, -0.62, 0.92)); tabC.rotation_euler = (-0.25, 0, 0.4)
note = box("NoteC", CW((0.1, -0.55, 0.9)), (0.24, 0.32, 0.012), "paper", rot=(0, 0, 0.4))
box("PenHolder", CW((0.5, -1.05, 0.95)), (0.07, 0.07, 0.15), "frame")
cyl("DeskLampBase", CW((0.55, -0.72, 0.9)), 0.08, 0.03, "frame")
cyl("DeskLampArm", CW((0.55, -0.72, 1.15)), 0.015, 0.5, "frame")
sph("DeskLampHead", CW((0.5, -0.78, 1.42)), 0.09, "lamp", (1, 1, 0.6), seg=16)
# D: small floating reader far back, left of the window
D = Astro(3, "a_violet", (-3.4, 4.2, 1.7), 0.35, "float", scale=0.95, floatamp=0.1, ph=2.2)
bookD, pivD, pgD = make_book("BookD", "b2")
# E: far back right, standing at the shelf with a book
E_ = Astro(4, "a_red", (3.6, 4.3, 1.7), -0.45, "float", scale=0.95, floatamp=0.09, ph=4.0)
bookE, pivE, pgE = make_book("BookE", "b3")
# floating loose books + pencils
loose = []
for k in range(5):
    b, _, _ = make_book(f"LooseBook{k}", BK[k + 1] if False else ["b1", "b3", "b4", "b5", "b2"][k])
    b.scale = (0.9, 0.9, 0.9)
    loose.append(b)
LOOSE = [  # cx, cy, cz, ax, az, cycles, phase
    (-0.9, 2.0, 2.0, 0.35, 0.2, 1, 0.0),
    (1.4, 3.4, 2.4, 0.25, 0.22, 1, 1.4),
    (-3.2, 3.2, 2.6, 0.3, 0.2, 1, 2.6),
    (3.6, 2.8, 2.3, 0.3, 0.18, 1, 3.9),
    (0.6, 5.0, 3.0, 0.3, 0.15, 1, 5.0),
]

_UNUSED = Vector((0, 0, 0.35))  # where the page normal points relative to the head


def hold_book(astro, book, pivot, pg, f, turn_period, turn_off, bob=0.0):
    t = 2 * math.pi * (f % FR) / FR
    hz = astro.hz
    c = astro.W((0, -0.38, hz + 0.42 + 0.01 * math.sin(2 * t + astro.ph)), f)
    head = astro.W((0, -0.03, hz + 0.82), f)
    m = book_matrix(c, head)
    book.matrix_world = m
    book.keyframe_insert("location", frame=f)
    book.keyframe_insert("rotation_euler", frame=f)
    book.keyframe_insert("scale", frame=f)
    hands = {"L": m @ Vector((-0.2, 0.0, -0.02)), "R": m @ Vector((0.2, 0.0, -0.02))}
    # page turn
    ph = ((f - 1 + turn_off) % turn_period) / turn_period
    dur = 0.22
    if ph < dur:
        a = ph / dur
        ang = math.pi * (0.5 - 0.5 * math.cos(math.pi * a))
        pivot.rotation_euler = (0, -ang, 0)
        pg.scale = (0.17, 0.25, 0.006)
        hands["R"] = m @ Vector((0.2 - 0.34 * math.sin(math.pi * a) * 0.0 - 0.18 * a, 0.11 * math.sin(math.pi * a), 0.05 * math.sin(math.pi * a)))
    else:
        pivot.rotation_euler = (0, 0, 0)
        pg.scale = (0.17, 0.25, 0.0001)
    pivot.keyframe_insert("rotation_euler", frame=f)
    pg.keyframe_insert("scale", frame=f)
    return hands


LB = {o.name: tuple(o.scale) for o in sc.objects if o.name.startswith(("TabBLn", "TabCLn"))}
for f in range(1, FR + 1):
    t = 2 * math.pi * (f % FR) / FR
    # A reads, turning a page every 72 frames
    A.key_body(f, nod=0.12 + 0.03 * math.sin(2 * t), yawh=0.12 * math.sin(3 * t))
    A.key_legs(f)
    A.key_arms(f, hold_book(A, bookA, pivA, pgA, f, 72, 10))
    # D / E read too (slower page turns)
    D.key_body(f, nod=0.12, yawh=0.1 * math.sin(3 * t + 1)); D.key_legs(f)
    D.key_arms(f, hold_book(D, bookD, pivD, pgD, f, 144, 60))
    E_.key_body(f, nod=0.1, yawh=0.1 * math.sin(3 * t + 2)); E_.key_legs(f)
    E_.key_arms(f, hold_book(E_, bookE, pivE, pgE, f, 144, 120))
    # B floats with a tablet; right hand swipes
    B.key_body(f, nod=0.14 + 0.03 * math.sin(2 * t), yawh=0.1 * math.sin(2 * t + 1))
    B.key_legs(f)
    hz = B.hz
    c = B.W((0, -0.36, hz + 0.45), f)
    m = book_matrix(c, B.W((0, -0.03, hz + 0.85), f))
    tabB.matrix_world = m
    tabB.keyframe_insert("location", frame=f); tabB.keyframe_insert("rotation_euler", frame=f); tabB.keyframe_insert("scale", frame=f)
    sw = 0.5 + 0.5 * math.sin(t * 3)
    handL = m @ Vector((-0.18, 0.0, -0.02))
    handR = m @ Vector((0.1 + 0.08 * math.sin(3 * t), -0.05 + 0.09 * sw, 0.06 + 0.02 * sw))
    B.key_arms(f, {"L": handL, "R": handR})
    for l, ln in enumerate(linesB):  # text lines scroll / blink
        k = 0.5 + 0.5 * math.sin(t * 3 + l * 0.9)
        ln.scale = (LB[ln.name][0] * (0.4 + 0.6 * k), LB[ln.name][1], LB[ln.name][2]); ln.keyframe_insert("scale", frame=f)
    # orbiting holo panels around B
    for k, h in enumerate(holos):
        a = t + k * math.pi / 2
        h.location = B.pos(f) + Vector((0.95 * math.sin(a), -0.35 + 0.45 * math.cos(a), 0.7 + 0.45 * math.sin(a * 2 + k)))
        h.rotation_euler = (0, 0, -a + 0.3)
        h.scale = (0.2, 0.012, 0.13 * (0.7 + 0.3 * math.sin(a * 2 + k)))
        for kk in ("location", "rotation_euler", "scale"):
            h.keyframe_insert(kk, frame=f)
    # C writes in the notebook, tablet on the desk glows
    C.key_body(f, nod=0.35 + 0.03 * math.sin(2 * t), yawh=0.1 * math.sin(3 * t + 3))
    C.key_legs(f)
    pen = C.W((0.1 + 0.06 * math.sin(6 * t), -0.5 + 0.03 * math.sin(12 * t), 0.93), f)
    C.key_arms(f, {"L": C.W((-0.25, -0.48, 0.95), f), "R": pen})
    for l, ln in enumerate(linesC):
        k = 0.5 + 0.5 * math.sin(t * 2 + l)
        ln.scale = (LB[ln.name][0] * (0.5 + 0.5 * k), LB[ln.name][1], LB[ln.name][2]); ln.keyframe_insert("scale", frame=f)
    # loose books drifting
    for b, (cx, cy, cz, ax, az, n, p) in zip(loose, LOOSE):
        a = t * n + p
        b.location = (cx + ax * math.sin(a), cy + 0.1 * math.sin(2 * a), cz + az * math.cos(a))
        b.rotation_euler = (0.4 * math.sin(a + 1), 0.5 * math.sin(a + 2), 0.9 * math.sin(a))
        b.keyframe_insert("location", frame=f); b.keyframe_insert("rotation_euler", frame=f)
    earth_piv.rotation_euler = (0, 0, -t * 0.25); earth_piv.keyframe_insert("rotation_euler", frame=f)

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

# ---------------------------------------------------------------- world / lights / camera
w = bpy.data.worlds.new("LB_World")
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


light("Top1", "AREA", (-2.5, 2.5, 4.6), 320, (1.0, 0.85, 0.65), (0, 0, 0), 4)
light("Top2", "AREA", (2.5, 2.5, 4.6), 320, (1.0, 0.85, 0.65), (0, 0, 0), 4)
light("Fill", "AREA", (0, -4, 3.0), 220, (0.6, 0.72, 1.0), (math.radians(75), 0, 0), 8)
light("EarthGlow", "AREA", (0, 5.6, 2.3), 400, (0.3, 0.55, 1.0), (math.radians(90), 0, 0), 3)
light("TabletB", "POINT", (0.15, 2.4, 1.7), 25, (0.5, 0.8, 1.0))
light("DeskLamp", "POINT", tuple(CW((0.5, -0.78, 1.4))), 50, (1.0, 0.75, 0.45))
light("ShelfL", "AREA", (-5.8, 5.0, 3.0), 90, (1.0, 0.7, 0.45), (math.radians(90), 0, 0), 4)
light("ShelfR", "AREA", (5.8, 5.0, 3.0), 90, (1.0, 0.7, 0.45), (math.radians(90), 0, 0), 4)

cd = bpy.data.cameras.new("LB_Cam")
cd.lens = 28
cam = bpy.data.objects.new("LB_Cam", cd)
coll.objects.link(cam)
cam.location = (0, -8.0, 1.8)
tgt = Vector((0, 3.0, 1.9))
cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
sc.camera = cam
bpy.context.view_layer.update()
print("built", len(sc.objects))
