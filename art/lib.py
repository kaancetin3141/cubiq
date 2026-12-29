"""Fruit Storm / Cubiq 3B asset üretimi — ortak Blender yardımcıları (bpy, Cycles)."""
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler
TAU = math.tau


def reset(res=384, samples=64, elev=14, ortho=3.0, exposure=0.0, key=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 10
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.film_transparent = True
    s.render.resolution_x = s.render.resolution_y = res
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'
    s.view_settings.exposure = exposure
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    s.collection.objects.link(cam)
    s.camera = cam
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = ortho
    e = math.radians(elev)
    cam.location = (0, -10 * math.cos(e), 10 * math.sin(e))
    aim(cam, (0, 0, 0))
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = (0.80, 0.86, 1, 1); bg.inputs[1].default_value = 0.55
    light((-3.4, -4.2, 5.2), 2.6, 420 * key, (1, .97, .92))      # ana softbox (sol üst)
    light((4.6, -2.0, 1.0), 3.0, 110 * key, (.85, .92, 1))       # dolgu
    light((1.5, 4.5, 4.0), 3.0, 380 * key, (1, .95, .9))         # arka kontur ışığı
    light((0, -3.0, -4.5), 4.0, 60 * key, (1, .85, .8))          # alttan sıcak yansıma
    return s


def aim(o, t):
    o.rotation_euler = (Vector(t) - o.location).to_track_quat('-Z', 'Y').to_euler()


def light(loc, size, power, color=(1, 1, 1)):
    d = bpy.data.lights.new('a', 'AREA'); d.energy = power; d.size = size; d.color = color
    o = bpy.data.objects.new('a', d); bpy.context.scene.collection.objects.link(o)
    o.location = loc; aim(o, (0, 0, 0)); return o


def srgb(h):
    if not isinstance(h, str): return tuple(h) + ((1,) if len(h) == 3 else ())
    h = h.lstrip('#')
    f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)


def mat(color='#ffffff', rough=.3, metal=0, coat=0, sss=0, sssr=(1, .3, .2), trans=0, ior=1.45,
        bump=0, bscale=40, noise=None, nscale=4, emit=0, stretch=None, voronoi=False, coord='Object',
        img=None, bimg=None, bstr=.3, nlo=.42, nhi=.62):
    """Principled malzeme; noise=(ikinci renk) → benek/ton geçişi, bump → yüzey dokusu."""
    m = bpy.data.materials.new('m'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .06
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = sssr
    b.inputs['Subsurface Scale'].default_value = .25
    b.inputs['Transmission Weight'].default_value = trans
    b.inputs['IOR'].default_value = ior
    if emit:
        b.inputs['Emission Color'].default_value = srgb(color); b.inputs['Emission Strength'].default_value = emit
    tc = n.new('ShaderNodeTexCoord'); vec = tc.outputs[coord]
    if stretch:
        mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
        l.new(vec, mp.inputs[0]); svec = mp.outputs[0]
    else: svec = vec
    if noise:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = nscale; t.inputs['Detail'].default_value = 5
        l.new(svec, t.inputs['Vector'])
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = nlo; r.color_ramp.elements[1].position = nhi
        r.color_ramp.elements[0].color = srgb(color); r.color_ramp.elements[1].color = srgb(noise)
        l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    if img is not None:
        i = n.new('ShaderNodeTexImage'); i.image = img; l.new(tc.outputs['UV'], i.inputs[0]); l.new(i.outputs[0], b.inputs['Base Color'])
        if sss: b.inputs['Subsurface Weight'].default_value = sss
    if bump or bimg is not None:
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump or bstr; bp.inputs['Distance'].default_value = .03
        if bimg is not None:
            i = n.new('ShaderNodeTexImage'); i.image = bimg; i.image.colorspace_settings.name = 'Non-Color'
            l.new(tc.outputs['UV'], i.inputs[0]); l.new(i.outputs[0], bp.inputs['Height'])
        else:
            t = n.new('ShaderNodeTexVoronoi' if voronoi else 'ShaderNodeTexNoise'); t.inputs['Scale'].default_value = bscale
            l.new(svec, t.inputs['Vector']); l.new(t.outputs[0], bp.inputs['Height'])
        l.new(bp.outputs[0], b.inputs['Normal'])
    m['bsdf'] = b.name
    return m


def image(arr, name='tex'):
    """numpy HxWx3 (sRGB 0..1, y aşağı) → Blender görseli."""
    h, w = arr.shape[:2]
    im = bpy.data.images.new(name, w, h)
    a = np.ones((h, w, 4), np.float32); a[..., :3] = np.clip(arr[::-1], 0, 1); im.pixels.foreach_set(a.ravel()); im.pack()
    return im


def mesh(verts, faces, material=None, smooth=True, uvs=None):
    me = bpy.data.meshes.new('o'); me.from_pydata([tuple(map(float, v)) for v in verts], [], faces); me.validate(); me.update()
    if uvs is not None:
        u = me.uv_layers.new(name='UVMap')
        for lp in me.loops: u.data[lp.index].uv = uvs[lp.vertex_index]
    o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o)
    if material: me.materials.append(material)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o


def lathe(prof, material=None, n=96, flute=None):
    """prof: [(r,z)...] alttan üste; flute(a,t)→yarıçap çarpanı."""
    prof = spline(prof, 90); v = []; f = []
    for j, (r, z) in enumerate(prof):
        for i in range(n):
            a = TAU * i / n; k = flute(a, j / (len(prof) - 1)) if flute else 1
            v.append((r * k * math.cos(a), r * k * math.sin(a), z))
    for j in range(len(prof) - 1):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n; f.append((a, b, b + n, a + n))
    f.append(tuple(range(n))[::-1]); f.append(tuple((len(prof) - 1) * n + i for i in range(n)))
    return mesh(v, f, material)


def spline(pts, n):
    """Catmull-Rom örnekleme."""
    p = [np.array(q, float) for q in pts]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; out = []
    m = len(p) - 3
    for k in range(n):
        t = k / (n - 1) * m; i = min(int(t), m - 1); t -= i; a, b, c, d = p[i:i + 4]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out


def sweep(pts, rad, material=None, n=24, seg=60, shape=None):
    """Yol boyunca tüp; rad: [r0..rn] boyunca yarıçap."""
    P = spline(pts, seg); R = [float(x[0]) for x in spline([(r,) for r in rad], seg)]
    v = []; f = []; up = Vector((0, 1, 0))
    for j in range(seg):
        t = Vector(P[min(j + 1, seg - 1)] - P[max(j - 1, 0)]).normalized()
        s = t.cross(up)
        s = s.normalized() if s.length > 1e-4 else Vector((1, 0, 0)); u = s.cross(t).normalized()
        for i in range(n):
            a = TAU * i / n; r = max(R[j], 1e-4) * (shape(a) if shape else 1)
            v.append(Vector(P[j]) + s * (math.cos(a) * r) + u * (math.sin(a) * r))
    for j in range(seg - 1):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n; f.append((a, b, b + n, a + n))
    f.append(tuple(range(n))[::-1]); f.append(tuple((seg - 1) * n + i for i in range(n)))
    o = mesh(v, f, material); fixn(o); return o


def fixn(o):
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()


def ball(r=1, loc=(0, 0, 0), material=None, scale=(1, 1, 1), sub=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    o = bpy.context.object; o.scale = scale
    if material: o.data.materials.append(material)
    bpy.ops.object.shade_smooth(); return o


def box(size, loc=(0, 0, 0), material=None, bevel=.1, seg=6, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if material: o.data.materials.append(material)
    if bevel: mod(o, 'BEVEL', width=bevel, segments=seg, limit_method='ANGLE')
    bpy.ops.object.shade_smooth(); return o


def cyl(r, h, loc=(0, 0, 0), material=None, bevel=.03, rot=(0, 0, 0), n=72, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.object
    if material: o.data.materials.append(material)
    if bevel: mod(o, 'BEVEL', width=bevel, segments=4, limit_method='ANGLE')
    bpy.ops.object.shade_smooth(); return o


def torus(R, r, loc=(0, 0, 0), material=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=96, minor_segments=24)
    o = bpy.context.object
    if material: o.data.materials.append(material)
    bpy.ops.object.shade_smooth(); return o


def mod(o, kind, **kw):
    m = o.modifiers.new(kind.lower(), kind)
    for k, v in kw.items(): setattr(m, k, v)
    return m


def displace(o, strength, scale, kind='CLOUDS', mid=.5):
    t = bpy.data.textures.new('t', kind); t.noise_scale = scale
    m = mod(o, 'DISPLACE', strength=strength, mid_level=mid); m.texture = t; m.texture_coords = 'GLOBAL'; return m


def sdf2(ring, X, Y):
    """Çokgene işaretli uzaklık (içeride +)."""
    P = np.array(ring, float); Q = np.roll(P, -1, 0); d = np.full(X.shape, 1e9); ins = np.zeros(X.shape, bool)
    for (ax, ay), (bx, by) in zip(P, Q):
        ex, ey = bx - ax, by - ay; L = ex * ex + ey * ey
        if L < 1e-12: continue
        t = np.clip(((X - ax) * ex + (Y - ay) * ey) / L, 0, 1); d = np.minimum(d, np.hypot(X - ax - t * ex, Y - ay - t * ey))
        c = (ay > Y) != (by > Y)
        if ay != by: ins ^= c & (X < (bx - ax) * (Y - ay) / (by - ay) + ax)
    return np.where(ins, d, -d)


def puffy(pts, depth=.35, bevel=.14, material=None, loc=(0, 0, 0), rot=(0, 0, 0), smooth_pts=False, seg=8, holes=(), res=130):
    """XZ düzleminde 2B kontur → dolgun, yuvarlatılmış 3B ikon (uzaklık alanı + marching cubes)."""
    from skimage.measure import marching_cubes
    sm = lambda ring: [tuple(x) for x in spline(list(ring) + [ring[0]], len(ring) * 10)][:-1] if smooth_pts else ring
    P = np.array(sm(pts)); lo, hi = P.min(0) - .06, P.max(0) + .06; st = max(hi - lo) / res
    xs, ys = np.arange(lo[0], hi[0] + st, st), np.arange(lo[1], hi[1] + st, st); X, Y = np.meshgrid(xs, ys, indexing='ij')
    d = sdf2(P, X, Y)
    for h in holes: d = np.minimum(d, -sdf2(np.array(sm(h)), X, Y))
    for _ in range(3): d = (d + np.roll(d, 1, 0) + np.roll(d, -1, 0) + np.roll(d, 1, 1) + np.roll(d, -1, 1)) / 5   # sırtları yumuşat
    b = min(bevel, d.max()); q = np.clip(d, 0, b); H = depth / 2 - bevel + bevel * np.sqrt(np.maximum(0, 1 - (1 - q / b) ** 2))
    m = int(depth / 2 / st) + 3; zs = np.arange(-m, m + 1) * st
    g = np.minimum(d[..., None], H[..., None] - np.abs(zs)[None, None])
    v, f, _, _ = marching_cubes(g, 0); v = v * st + np.array([lo[0], lo[1], zs[0]])
    o = mesh(np.stack([v[:, 0], v[:, 2], v[:, 1]], 1), [tuple(map(int, t)) for t in f], material); fixn(o)
    mod(o, 'SMOOTH', factor=.5, iterations=6); o.location = loc; o.rotation_euler = rot; return o


def leaf(loc, length=.8, width=.42, rot=(0, 0, 0), color='#3f9a1e', color2='#7fcf3a', curl=.35):
    nx, ny = 22, 40; v = []; f = []; uv = []
    for j in range(ny + 1):
        t = j / ny; w = width * (math.sin(math.pi * t ** .8)) ** .85 * .5
        for i in range(nx + 1):
            s = i / nx * 2 - 1
            z = abs(s) * w * .45 - curl * t * t * length * .6 + .012 * math.sin(abs(s) * 5 - t * 26) * w * 3
            v.append((s * w, t * length, z)); uv.append((i / nx, t))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
    H, W = 256, 128; yy, xx = np.mgrid[0:H, 0:W]; t = 1 - yy / H; s = np.abs(xx / W * 2 - 1)
    vein = np.maximum(np.exp(-(s / .05) ** 2), .55 * np.clip(1 - np.abs(np.sin((t * 11 - s * 1.6) * math.pi)) / .16, 0, 1))
    a, b = [np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]) for c in (color, color2)]
    tex = a + (b - a) * (vein * .75 + .25 * t * (1 - s))[..., None]
    m = mat(rough=.32, coat=.35, sss=.12, sssr=(.3, 1, .2), img=image(tex))
    o = mesh(v, f, m, uvs=uv); mod(o, 'SOLIDIFY', thickness=.025); mod(o, 'SUBSURF', levels=1, render_levels=1)
    o.location = loc; o.rotation_euler = rot; return o


def join_parent(objs, loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    e = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(e)
    for o in objs: o.parent = e
    e.location = loc; e.rotation_euler = rot; e.scale = (scale,) * 3; return e


def render(path):
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
