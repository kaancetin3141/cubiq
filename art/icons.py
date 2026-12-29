"""Cubiq'e özel rozet ikonları (ortak ikonlar fruit-storm/art/props.py ile üretildi)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
R = math.radians
gloss = lambda c: mat(c, rough=.18, coat=1, sss=.08)
circ = lambda r, n=10: [(r * math.cos(TAU * i / n), r * math.sin(TAU * i / n)) for i in range(n)]


def brick():
    o = []; b = mat('#d2542f', noise='#b8421f', nscale=5, rough=.6, bump=.35, bscale=24); g = mat('#e9dfd0', rough=.9)
    o.append(box((2.0, .7, 1.62), (0, .05, 0), g, .04))
    for j, z in enumerate((-.56, 0, .56)):
        for x, w in (((-.52, .94), (.52, .94)) if j % 2 == 0 else ((-.80, .42), (0, .94), (.80, .42))): o.append(box((w, .8, .47), (x, 0, z), b, .06))
    join_parent(o, rot=(R(6), 0, R(-26)))
def volcano():
    lathe([(1.25, -1.0), (1.0, -.7), (.62, .1), (.42, .55), (.34, .58), (.28, .45), (.001, .42)], mat('#6b4a44', noise='#4a2f30', nscale=4, rough=.8, bump=.6, bscale=8), flute=lambda a, t: 1 + .05 * math.sin(7 * a) * (1 - t)); l = mat('#ff5a12', rough=.15, coat=1, emit=.9)
    ball(.36, (0, 0, .52), l, (1, 1, .45))
    for a, L in ((-1.7, .9), (-1.1, .55), (-2.4, .5)): sweep([(.3 * math.cos(a), .3 * math.sin(a), .58), (.5 * math.cos(a), .5 * math.sin(a), .3), ((.55 + .45 * L) * math.cos(a), (.55 + .45 * L) * math.sin(a), .5 - L)], [.12, .12, .15], l); 
    for x, z, r in ((0, 1.05, .17), (-.42, .95, .11), (.4, 1.15, .12), (.12, 1.4, .08)): ball(r, (x, 0, z), l, sub=4)
def comet():
    puffy([(1.2, 1.2), (.35, .75), (-.35, .25), (-.95, -.3), (-.75, -.85), (-.1, -.8), (.35, -.1), (.8, .5)], .5, .2, gloss('#ff6a12'), (0, .1, 0), smooth_pts=True)
    puffy([(.7, .75), (.05, .3), (-.6, -.25), (-.5, -.65), (-.05, -.5), (.35, .1)], .5, .18, mat('#ffd02a', rough=.2, coat=1, emit=.3), (0, -.1, 0), smooth_pts=True)
    b = ball(.52, (-.55, -.32, -.52), mat('#7a6a78', noise='#5a4a5c', nscale=3, rough=.8, bump=.5, bscale=6)); displace(b, .14, .3)
def shooting():
    P = [((1 if i % 2 == 0 else .52) * .82 * math.cos(R(105 + i * 36)), (1 if i % 2 == 0 else .52) * .82 * math.sin(R(105 + i * 36))) for i in range(10)]
    puffy(P, .5, .2, gloss('#ffb400'), (-.35, -.15, -.3))
    for (x, z), L, c in (((.2, .5), 1.0, '#7fd4ff'), ((.45, .15), .95, '#b98bff'), ((.0, .8), .6, '#ff8ac0')): sweep([(x, .1, z), (x + L * .5, .1, z + L * .4), (x + L, .1, z + L * .8)], [.12, .09, .01], gloss(c))
def brain():
    m = mat('#ff8fb0', rough=.28, coat=.8, sss=.3, sssr=(1, .4, .4)); rnd = random.Random(3)
    for s in (-1, 1):
        for i in range(9):
            a = rnd.uniform(0, TAU); P = []
            x0, z0 = s * rnd.uniform(.28, .75), rnd.uniform(-.45, .6)
            for k in range(6): x0 += .2 * math.cos(a); z0 += .2 * math.sin(a); a += rnd.uniform(-1.3, 1.3); x0 = s * min(.86, max(.14, s * x0)); z0 = max(-.5, min(.68, z0)); P.append((x0, -.62 * math.sqrt(max(.05, 1 - (x0 / 1.1) ** 2 - (z0 / .95) ** 2)), z0))
            sweep(P, [.12, .15, .15, .15, .15, .12], m, 14, 50)
        ball(.6, (s * .46, 0, .08), m, (.92, 1, 1.12))
    ball(.3, (0, .1, -.72), mat('#e8708f', rough=.3, coat=.6), (.9, .9, 1))
def broom():
    o = [sweep([(0, 0, 1.6), (0, 0, .7), (0, 0, -.2)], [.085, .085, .1], mat('#b06a2c', rough=.4, coat=.5)), lathe([(.16, -.1), (.30, -.2), (.34, -.38)], gloss('#e8123c'))]
    for i in range(46):
        a = TAU * i * .618; r = .3 * math.sqrt(i / 46); o.append(sweep([(r * math.cos(a), r * math.sin(a), -.32), (1.5 * r * math.cos(a), 1.1 * r * math.sin(a), -.75), (2.3 * r * math.cos(a), 1.3 * r * math.sin(a), -1.25)], [.055, .06, .035], mat('#ffcf4a', noise='#e0a020', nscale=4, rough=.6), 8, 14))
    join_parent(o, rot=(0, R(28), 0)); s = gloss('#8fe0ff')
    for x, z, k in ((.85, .75, .3), (.55, 1.15, .18)): puffy([(k * (1 if i % 2 == 0 else .3) * math.cos(R(90 + i * 45)), k * (1 if i % 2 == 0 else .3) * math.sin(R(90 + i * 45))) for i in range(8)], .12, .04, s, (x, -.2, z), res=50)


ALL = dict(brick=brick, volcano=volcano, comet=comet, shooting=shooting, brain=brain, broom=broom)
if __name__ == '__main__':
    for k in sys.argv[2:] or ALL: reset(ortho=3.6, res=384, key=.8, samples=48, elev=12); ALL[k](); render(f'{sys.argv[1]}/{k}.png')
