"""Cubiq blok haritaları: her stil için D (gölgelendirme, beyaz malzeme) ve S (yalnız parlama, siyah malzeme).
Oyun içinde renk = tema rengi × D + S; böylece tek render bütün temalarla çalışır.
Kullanım: python blocks.py <çıktı> [stil...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
R = math.radians


def scene(spec, samples=64):
    s = reset(res=256, samples=samples, ortho=2.0, key=.0)
    for o in list(bpy.data.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o)
    c = s.camera; c.location = (0, 0, 8); c.rotation_euler = (0, 0, 0)          # tam tepeden
    bg = next(n for n in s.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .07 if spec else .30
    light((-1.7, 4.4, 3.3), 2.4, 150 if not spec else 260, (1, 1, 1)); light((2.6, -4.2, 1.8), 2.0, 22 if not spec else 70, (1, 1, 1))
    if spec:                                                                     # yatay pencere yansıması
        w = light((-.30, 1.75, 6.0), 2.7, 130); w.data.shape = 'RECTANGLE'; w.data.size_y = .55
    return s


def plate(prof, material, r=.30, n=200, half=.975, dome=0):
    """Yuvarlak köşeli kare taban + (iç payı, yükseklik) profili."""
    v = []; f = []; ring = []
    def rr(h, rad):
        rad = max(.004, min(rad, h)); out = []
        for k in range(4):
            cx, cy = [(1, 1), (-1, 1), (-1, -1), (1, -1)][k]
            for i in range(n // 4): a = math.pi / 2 * (k + i / (n // 4 - 1)); out.append((cx * (h - rad) + rad * math.cos(a), cy * (h - rad) + rad * math.sin(a)))
        return out
    m = n // 4 * 4
    for ins, z in prof:
        for x, y in rr(half - ins, r * (1 - ins * .62)): v.append((x, y, z))
    for j in range(len(prof) - 1):
        for i in range(m): a, b = j * m + i, j * m + (i + 1) % m; f.append((a, b, b + m, a + m))
    f.append(tuple((len(prof) - 1) * m + i for i in range(m)))
    if dome: v = [(x, y, z + dome * max(0, 1 - (x / half) ** 2) * max(0, 1 - (y / half) ** 2)) for x, y, z in v]
    o = mesh(v, f, material); fixn(o); return o


flat = lambda i0, z0: [(i0 + (.955 - i0) * k / 22, z0) for k in range(1, 23)]
arc = lambda w, h, z0=0, i0=0, n=12, p=1: [(i0 + w * (1 - math.cos(math.pi / 2 * k / n)), z0 + h * math.sin(math.pi / 2 * k / n) ** p) for k in range(n + 1)]


def candy(m):      # yüksek pahlı, ortası hafif bombeli parlak jöle/plastik
    plate([(0, -.5)] + arc(.22, .30) + flat(.22, .30), m, .32, dome=.20)
def gem(m):        # kare zümrüt kesim: keskin fasetler
    h = .97; L = [(h, .0, .30), (.80, .30, .26), (.58, .46, .20)]
    v = []; f = []
    for s, z, c in L:
        for x, y in ((s - c, s), (s, s - c), (s, -s + c), (s - c, -s), (-s + c, -s), (-s, -s + c), (-s, s - c), (-s + c, s)): v.append((x, y, z))
    for j in range(2):
        for i in range(8): a, b = j * 8 + i, j * 8 + (i + 1) % 8; f.append((a, b, b + 8, a + 8))
    f.append(tuple(range(16, 24))); o = mesh(v, f, m, False); fixn(o); mod(o, 'BEVEL', width=.018, segments=2)
    e = plate([(0, -.3), (.0, -.02), (.05, .0)], m, .26)
def wood(m):
    plate([(0, -.5)] + arc(.11, .16) + [(.14, .158), (.17, .135), (.20, .14)] + flat(.20, .14), m, .20, dome=.05)
def marble(m):
    plate([(0, -.5)] + arc(.09, .12, 0, 0) + [(.12, .13), (.22, .22), (.25, .235)] + flat(.25, .235), m, .16, dome=.07)
def well(m):       # tahtadaki oyuk yuva
    p = [(-.2, 0), (.03, 0), (.045, -.006), (.06, -.03), (.075, -.22), (.10, -.27), (.16, -.285)] + flat(.16, -.285)
    plate(p, m, .26, half=1.0, dome=-.04)


def wmat(spec, kind):
    if spec: return mat('#000000', rough={'candy': .10, 'gem': .05, 'wood': .42, 'marble': .07, 'well': .35}[kind], coat={'candy': 1, 'gem': 1, 'wood': .25, 'marble': 1, 'well': 0}[kind], bump=.12 if kind == 'wood' else 0, bscale=9, stretch=(1.2, 9, 1) if kind == 'wood' else None)
    if kind == 'wood':
        m = mat('#9c8468', noise='#ffffff', nscale=1.5, stretch=(.8, 6.5, 1), rough=1, bump=.22, bscale=4, nlo=.34, nhi=.70)
    elif kind == 'marble': m = mat('#ffffff', rough=1)
    else: m = mat('#ffffff', rough=1)
    b = m.node_tree.nodes[m['bsdf']]; b.inputs['Specular IOR Level'].default_value = 0
    if kind == 'marble':                                                         # ince damarlar
        n, l = m.node_tree.nodes, m.node_tree.links; tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = .85; t.inputs['Detail'].default_value = 5; t.inputs['Distortion'].default_value = .9
        l.new(tc.outputs['Object'], t.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .465; e[0].color = (.93, .93, .93, 1); e[1].position = .54; e[1].color = (1, 1, 1, 1); k = e.new(.5); k.color = (.50, .50, .50, 1)
        l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    return m


ALL = dict(candy=candy, gem=gem, wood=wood, marble=marble, well=well)
if __name__ == '__main__':
    out = sys.argv[1]
    for k in sys.argv[2:] or ALL:
        for sp in (0, 1):
            scene(sp); ALL[k](wmat(sp, k)); render(f'{out}/{k}_{"sd"[1 - sp]}.png')
