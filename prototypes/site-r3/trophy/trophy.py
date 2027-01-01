# Bullshitter Awards statuettes. blender -b -P trophy.py -- OUT KIND SIZE SAMPLES [FRAMES]
import bpy, sys, math, random
from mathutils import Vector
a = sys.argv[sys.argv.index('--')+1:]
OUT, KINDS, SIZE, SPP = a[0], a[1].split(','), int(a[2]), int(a[3]); FRAMES = int(a[4]) if len(a) > 4 else 0
D = bpy.data
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = bpy.context

def mat(name, color, rough=.5, metal=0, **kw):
    m = D.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    return m
def noise(m, scale, c1, c2, bump=0, detail=6):
    t = m.node_tree; b = t.nodes['Principled BSDF']; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
    co = t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'], n.inputs['Vector'])
    r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68
    r.color_ramp.elements[0].color = (*c1, 1); r.color_ramp.elements[1].color = (*c2, 1)
    t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color'])
    if bump:
        u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .05
        t.links.new(n.outputs[0], u.inputs['Height']); t.links.new(u.outputs[0], b.inputs['Normal'])
    return m
DUNG = noise(mat('dung', (.2, .09, .03), .38, 0, Coat_Weight=.32, Coat_Roughness=.12, Subsurface_Weight=.08, Subsurface_Radius=(.3, .12, .05)), 3.2, (.035, .012, .004), (.125, .046, .013), .3)
GOLD = mat('gold', (1, .62, .16), .16, 1); BRASS = mat('brass', (.95, .60, .20), .34, 1)
STONE = noise(mat('stone', (.02, .025, .03), .12, 0, Coat_Weight=.6), 1.6, (.008, .012, .016), (.055, .07, .08), 0, 12)
STEEL = mat('steel', (.38, .42, .45), .38, .8); DARK = mat('dark', (.025, .028, .03), .6); WHITE = mat('white', (.85, .84, .8), .45); RED = mat('red', (.62, .035, .03), .35)
OLIVE = noise(mat('olive', (.1, .11, .05), .75), 5, (.022, .02, .014), (.13, .135, .065), .3); GREY = mat('grey', (.23, .27, .3), .5); LEATHER = noise(mat('leather', (.35, .13, .04), .45), 9, (.27, .09, .03), (.42, .17, .055), .15)
WOOD = noise(mat('wood', (.5, .3, .14), .5), 4, (.36, .19, .08), (.6, .38, .19), .12); YELLOW = mat('yellow', (1, .55, .03), .4); BLUE = mat('blue', (.03, .19, .42), .35); SCREEN = mat('screen', (.28, .4, .27), .2); BUTTON = mat('button', (.55, .56, .55), .5)
WING = mat('wing', (.75, .85, .9), .15, 0, Alpha=.55)
CLOUD = noise(mat('cloud', (.9, .8, .68), .9, 0, Subsurface_Weight=.3), 3, (.75, .33, .12), (.95, .87, .76), .4)

def fin(o, m, parent=None, smooth=True, bevel=0):
    o.data.materials.clear(); o.data.materials.append(m)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
    if smooth and hasattr(o.data, 'polygons'):
        for p in o.data.polygons: p.use_smooth = True
        if bevel: o.modifiers.new('w', 'WEIGHTED_NORMAL')
    if parent: o.parent = parent
    return o
def box(m, loc, size, p=None, rot=(0, 0, 0), bevel=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = C.object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return fin(o, m, p, True, bevel)
def cyl(m, loc, r, h, p=None, rot=(0, 0, 0), r2=None, bevel=.012, v=64):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot); o = C.object
    fin(o, m, p, False, bevel)
    for f in o.data.polygons: f.use_smooth = len(f.vertices) == 4
    return o
def ball(m, loc, r, p=None, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=loc); o = C.object; o.scale = scale; return fin(o, m, p)
def torus(m, loc, R, r, p=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=32, location=loc, rotation=rot); return fin(C.object, m, p)
def empty(loc=(0, 0, 0), rot=(0, 0, 0), p=None, scale=1):
    e = D.objects.new('e', None); S.collection.objects.link(e); e.location = loc; e.rotation_euler = rot; e.scale = (scale,)*3; e.parent = p; return e
def lathe(m, prof, p=None):
    n = 128; vs = [(r*math.cos(2*math.pi*i/n), r*math.sin(2*math.pi*i/n), z) for r, z in prof for i in range(n)]
    fs = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(prof)-1) for i in range(n)] + [tuple(range((len(prof)-1)*n, len(prof)*n))]
    me = D.meshes.new('l'); me.from_pydata(vs, [], fs); me.validate(); o = D.objects.new('l', me); S.collection.objects.link(o); return fin(o, m, p, False, .012)

def pile():
    cu = D.curves.new('pile', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 10; cu.use_fill_caps = True; sp = cu.splines.new('POLY'); N = 460; sp.points.add(N-1); rnd = random.Random(4)
    T = 4.15
    for i in range(N):
        t = i/(N-1); ang = 2*math.pi*T*t + .7; R = .97*(1-t)**.90; tube = .345*(1-t)**.60 + .035
        u = max(0, (t-.20)/.80); z = .27 + 1.72*u**.92; wob = 1+.045*math.sin(ang*2.3)+.03*math.sin(ang*5.1)
        x, y = R*math.cos(ang)*wob, R*math.sin(ang)*wob
        if t > .93: k = (t-.93)/.07; x += .16*k*k; z += .10*k
        if t < .04: tube *= .55+.45*(t/.04)**.5
        sp.points[i].co = (x, y, z, 1); sp.points[i].radius = tube*wob
    o = D.objects.new('pile', cu); S.collection.objects.link(o)
    C.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o = C.object
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=.85, radius2=.05, depth=1.35, location=(0, 0, .72)); core = C.object
    core.select_set(True); o.select_set(True); C.view_layer.objects.active = o; bpy.ops.object.join()
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .022
    s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 5; s.factor = .5
    for sc, st in ((.55, .07), (.16, .022)):
        tx = D.textures.new('t', 'CLOUDS'); tx.noise_scale = sc; d = o.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.strength = st
    bpy.ops.object.select_all(action='DESELECT'); return fin(o, DUNG)

# --- what is stuck in each one. Toys, never people. ---
def jet(p, m=GREY):
    f = cyl(m, (0, 0, 0), .12, 1.0, p, (0, 0, 0)); cyl(m, (0, 0, .68), .12, .36, p, r2=.01); cyl(DARK, (0, 0, -.55), .10, .12, p); ball(BLUE, (0, -.10, .36), .085, p, (1, .8, 2.1))
    def plate(pts, th, axis):
        me = D.meshes.new('w'); n = len(pts); v = [((x, s*th, z) if axis == 'y' else (s*th, x, z)) for s in (-1, 1) for x, z in pts]
        me.from_pydata(v, [], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]); o = D.objects.new('w', me); S.collection.objects.link(o); fin(o, m, p, False, .008)
    for s in (-1, 1): plate([(s*.08, .22), (s*.72, -.26), (s*.72, -.38), (s*.08, -.34)], .018, 'y'); plate([(s*.08, -.40), (s*.36, -.58), (s*.36, -.66), (s*.08, -.62)], .015, 'y')
    for x in (-.11, .11): 
        e = empty((x, 0, 0), p=p); me = [( .04, -.30), (.42, -.58), (.42, -.68), (.04, -.62)]
        q = p; n = 4; v = [(x+s*.013, y, z) for s in (-1, 1) for y, z in me]; mm = D.meshes.new('f'); mm.from_pydata(v, [], [(3, 2, 1, 0), (4, 5, 6, 7)]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]); o = D.objects.new('f', mm); S.collection.objects.link(o); fin(o, m, p, False, .006)
def tank(p):
    box(OLIVE, (0, 0, .20), (1.15, .56, .2), p, bevel=.04)
    for y in (-.36, .36):
        box(DARK, (0, y, .16), (1.22, .18, .28), p, bevel=.12)
        for x in (-.42, -.14, .14, .42): cyl(OLIVE, (x, y+(.10 if y > 0 else -.10), .13), .11, .03, p, (math.pi/2, 0, 0))
    e = empty((-.05, 0, .30), (0, .10, .5), p); cyl(OLIVE, (0, 0, .11), .32, .22, e, r2=.24, bevel=.03); cyl(OLIVE, (.62, 0, .10), .038, .8, e, (0, math.pi/2, 0)); cyl(DARK, (1.0, 0, .10), .055, .12, e, (0, math.pi/2, 0)); cyl(DARK, (-.06, .08, .24), .10, .05, e)
def mushroom(p):
    r = random.Random(2); cyl(CLOUD, (0, 0, .36), .15, .8, p, r2=.12); torus(CLOUD, (0, 0, .42), .20, .06, p)
    for i in range(46):
        an = i*2.39996; h = r.random(); q = .43*math.sqrt(1-(h*.92)**2); ball(CLOUD, (q*math.cos(an), q*math.sin(an), .78+h*.36), .15+.05*r.random(), p)
    for i in range(14): an = i*2*math.pi/14; ball(CLOUD, (.24*math.cos(an), .24*math.sin(an), .03), .10+.03*r.random(), p)
def ring(p):
    torus(WHITE, (0, 0, .50), .40, .135, p, (math.pi/2, 0, 0))
    for k in range(4):
        a0 = k*math.pi/2+math.pi/4
        for j in range(-3, 4): an = a0+j*.055; torus(RED, (.40*math.cos(an), 0, .50+.40*math.sin(an)), .118, .026, p, (0, -an, 0)) if False else None
        bpy.ops.mesh.primitive_torus_add(major_radius=.40, minor_radius=.141, major_segments=96, minor_segments=32, location=(0, 0, .5), rotation=(math.pi/2, 0, 0)); o = C.object
        import bmesh; bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if abs((math.atan2(f.calc_center_median().y, f.calc_center_median().x)-a0+math.pi) % (2*math.pi)-math.pi) > .24], context='FACES'); bm.to_mesh(o.data); bm.free(); fin(o, RED, p)
    torus(WOOD, (0, 0, .50), .555, .022, p, (math.pi/2, 0, 0))
def calculator(p):
    def half(q, lo, hi, scr):
        box(DARK, (0, 0, (lo+hi)/2), (.78, .15, hi-lo), q, bevel=.035)
        if scr: box(SCREEN, (0, -.08, hi-.17), (.62, .02, .2), q, bevel=.01)
        z = hi-(.40 if scr else .10)
        while z > lo+.05:
            for c in range(4): box(YELLOW if c == 3 else BUTTON, (-.26+c*.173, -.085, z), (.125, .05, .10), q, bevel=.015)
            z -= .155
    half(empty((-.10, 0, 0), (0, -.16, 0), p), .02, .54, False); half(empty((.12, 0, .06), (.05, .42, .06), p), .60, 1.16, True)
    for x, z in ((-.3, .62), (.42, .52), (.02, .64)): torus(STEEL, (x, -.02, z), .05, .012, p, (.6, x, 0))
def cupboard(p):
    W, H, T = .92, 1.08, .05
    for x in (-W/2, W/2): box(WOOD, (x, 0, H/2), (T, .40, H), p, bevel=.012)
    for z in (0.02, H*.36, H*.68, H): box(WOOD, (0, 0, z), (W, .40, T), p, bevel=.012)
    box(LEATHER, (0, .19, H/2), (W, .02, H), p)
    for s in (-1, 1): e = empty((s*W/2, -.2, 0), (0, 0, s*1.15), p); box(WOOD, (-s*W/4, 0, H/2), (W/2-.02, .04, H-.03), e, bevel=.012); ball(BRASS, (-s*(W/2-.08), -.045, H/2), .035, e)
    for x in range(5): an = x*math.pi/8; cyl(WHITE, (-.36, -.17, H-.04), .003, .001, p) if False else None
def ship(p):
    me = D.meshes.new('h'); st = [(-1.0, .15, .24), (-.6, .2, .28), (.3, .2, .28), (.72, .13, .22), (1.02, .015, .06)]; v = []
    for x, b, t in st: v += [(x*.93, -b, 0), (x*.93, b, 0), (x, t, .30), (x, -t, .30)]
    f = [(0, 1, 2, 3)[::-1], (16, 17, 18, 19)]
    for i in range(4): f += [(4*i+j, 4*i+(j+1) % 4, 4*i+4+(j+1) % 4, 4*i+4+j) for j in range(4)]
    me.from_pydata(v, [], f); me.validate(); o = D.objects.new('h', me); S.collection.objects.link(o); fin(o, GREY, p, False, .02)
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    box(DARK, (-.05, -.02, .325), (1.9, .62, .05), p, bevel=.02); box(WHITE, (-.05, .05, .353), (1.6, .02, .006), p, bevel=0); box(WHITE, (.35, -.12, .353), (.95, .02, .006), p, (0, 0, .16), bevel=0)
    box(GREY, (.05, -.26, .48), (.32, .12, .28), p, bevel=.02); box(DARK, (.05, -.262, .55), (.33, .125, .05), p, bevel=.005); cyl(STEEL, (.05, -.26, .74), .012, .3, p); box(STEEL, (.05, -.26, .80), (.02, .18, .05), p)
    for x, y in ((-.6, -.18), (-.38, -.2), (-.68, .2)): e = empty((x, y, .40), (math.pi/2, 0, .4), p, .22); jet(e, STEEL)
def beach(p):
    q = empty((-.06, 0, 0), (0, -.24, 0), p); cyl(WHITE, (0, 0, .62), .028, 1.35, q); n = 8
    for k in range(n):
        vs, fs = [], []; R = .82
        for i in range(9):
            for j in range(9):
                an = 2*math.pi*(k+i/8)/n; ph = (j/8)*1.12; rr = R*math.sin(ph)*(1-.03*math.sin(math.pi*i/8)*(j/8)); vs.append((rr*math.cos(an), rr*math.sin(an), .62+R*math.cos(ph)*.82))
        for i in range(8):
            for j in range(8): fs.append((i*9+j, i*9+j+1, (i+1)*9+j+1, (i+1)*9+j))
        me = D.meshes.new('u'); me.from_pydata(vs, [], fs); o = D.objects.new('u', me); S.collection.objects.link(o); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .015; fin(o, RED if k % 2 else WHITE, q)
    ball(YELLOW, (0, 0, 1.31), .04, q)
def suitcase(p):
    box(LEATHER, (0, 0, .42), (1.05, .36, .74), p, bevel=.07); torus(DARK, (0, 0, .83), .13, .028, p, (math.pi/2, 0, 0))
    for x in (-.30, .30): box(DARK, (x, 0, .42), (.075, .385, .765), p, bevel=.02); box(BRASS, (x, -.2, .60), (.12, .02, .09), p, bevel=.01)
    for x in (-.5, .5):
        for z in (.09, .75): ball(BRASS, (x, -.14, z), .055, p)
    box(YELLOW, (-.02, -.185, .30), (.26, .012, .18), p, (0, .2, 0), bevel=.004); cyl(BLUE, (.06, -.186, .53), .09, .012, p, (math.pi/2, 0, 0)); box(WHITE, (.40, -.23, .72), (.12, .01, .2), p, (0, .35, 0), bevel=.004)
PROPS = {  # kind: builder, location, rotation, scale
    'tank': (tank, (.0, -.10, 1.62), (.12, -.30, -.55), .92), 'mushroom': (mushroom, (0, -.05, 1.52), (0, .06, 0), .82), 'jet': (jet, (.10, -.14, 1.92), (2.65, .42, .35), .96),
    'ring': (ring, (0, -.05, 1.50), (-.12, .28, -.25), 1.05), 'calculator': (calculator, (-.05, -.16, 1.48), (-.14, 0, -.28), .98), 'cupboard': (cupboard, (0, 0, 1.45), (-.05, .12, -.35), .92),
    'ship': (ship, (0, -.12, 1.62), (.10, -.36, -.32), .86), 'beach': (beach, (0, 0, 1.55), (0, 0, .2), .92), 'suitcase': (suitcase, (0, -.05, 1.46), (-.08, .20, -.38), .98), 'plain': (None,)}

def plinth():
    lathe(STONE, [(1.42, 0), (1.42, .16), (1.30, .20), (1.24, .26), (1.20, .86), (1.26, .93), (1.40, .98), (1.40, 1.12)]); torus(GOLD, (0, 0, .2), 1.335, .035); torus(GOLD, (0, 0, .945), 1.285, .035); torus(GOLD, (0, 0, 1.12), 1.40, .03)
    box(BRASS, (0, -1.225, .575), (.98, .10, .46), bevel=.03)
    for x in (-.42, .42):
        for z in (.41, .74): ball(GOLD, (x, -1.275, z), .025)
def light(loc, size, power, color, target=(0, 0, 1.9)):
    l = D.lights.new('l', 'AREA'); l.size = size; l.energy = power; l.color = color; o = D.objects.new('l', l); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

def bull(p):
    # Half the statue does the work: seen from behind, tail up.
    V = {'rump': (-.95, 0, 1.55, .47, .50), 'loin': (-.35, 0, 1.50, .46, .52), 'rib': (.35, 0, 1.46, .52, .58), 'hump': (.95, 0, 1.78, .50, .60), 'neck': (1.42, 0, 1.80, .33, .42), 'poll': (1.80, 0, 1.66, .24, .27), 'nose': (2.22, 0, 1.34, .15, .16)}
    E = [('rump', 'loin'), ('loin', 'rib'), ('rib', 'hump'), ('hump', 'neck'), ('neck', 'poll'), ('poll', 'nose')]
    for s in (-1, 1):
        n = str(s); V.update({'hip'+n: (-1.0, s*.30, 1.32, .29, .34), 'hock'+n: (-1.12, s*.33, .74, .125, .15), 'pas'+n: (-1.0, s*.33, .30, .088, .095), 'hoofb'+n: (-.96, s*.33, .07, .12, .13),
          'sho'+n: (.90, s*.32, 1.18, .25, .30), 'knee'+n: (.90, s*.32, .66, .115, .12), 'fet'+n: (.90, s*.32, .28, .082, .09), 'hooff'+n: (.94, s*.32, .07, .12, .13)})
        E += [('rump', 'hip'+n), ('hip'+n, 'hock'+n), ('hock'+n, 'pas'+n), ('pas'+n, 'hoofb'+n), ('hump', 'sho'+n), ('sho'+n, 'knee'+n), ('knee'+n, 'fet'+n), ('fet'+n, 'hooff'+n)]
    vs, fs = [], []; nu, nv = 24, 14
    for x, y in E:
        A, B = V[x], V[y]
        for i in range(13):
            t = i/12; q = [A[c]*(1-t)+B[c]*t for c in range(5)]; b0 = len(vs); vs.append((q[0], q[1], q[2]+q[4]))
            for a in range(1, nv):
                for b in range(nu): vs.append((q[0]+q[3]*math.sin(math.pi*a/nv)*math.cos(2*math.pi*b/nu), q[1]+q[3]*math.sin(math.pi*a/nv)*math.sin(2*math.pi*b/nu), q[2]+q[4]*math.cos(math.pi*a/nv)))
            vs.append((q[0], q[1], q[2]-q[4])); at = lambda a, b: b0+1+(a-1)*nu+b % nu
            fs += [(b0, at(1, b), at(1, b+1)) for b in range(nu)]+[(len(vs)-1, at(nv-1, b+1), at(nv-1, b)) for b in range(nu)]+[(at(a, b), at(a+1, b), at(a+1, b+1), at(a, b+1)) for a in range(1, nv-1) for b in range(nu)]
    me = D.meshes.new('bull'); me.from_pydata(vs, [], fs); o = D.objects.new('bull', me); S.collection.objects.link(o)
    q = o.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = .02; q.use_smooth_shade = True; z = o.modifiers.new('z', 'SMOOTH'); z.iterations = 28; z.factor = .6; me.materials.append(GOLD); o.parent = p
    def tube(pts, rad):
        cu = D.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 8; cu.use_fill_caps = True; sp = cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u = True; sp.order_u = 4; sp.resolution_u = 16
        for a, c, w in zip(sp.points, pts, rad): a.co = (*c, 1); a.radius = w
        t = D.objects.new('t', cu); S.collection.objects.link(t); t.data.materials.append(GOLD); t.parent = p
    tube([(-1.05, 0, 1.80), (-1.70, 0, 2.02), (-1.82, .05, 2.46), (-1.66, .28, 2.78), (-1.40, .52, 2.72)], [.12, .085, .05, .042, .035]); tube([(-1.44, .50, 2.73), (-1.28, .64, 2.74), (-1.12, .72, 2.60), (-1.02, .74, 2.38)], [.03, .11, .12, .004])
    for s in (-1, 1): tube([(1.78, s*.16, 1.84), (1.82, s*.46, 1.90), (1.98, s*.66, 2.06), (2.04, s*.62, 2.34)], [.085, .075, .05, .004]); ball(GOLD, (1.66, s*.38, 1.72), .15, p, (.5, 1.1, .45))

def fly(p):
    ball(DARK, (0, .30, 0), .34, p, (.8, 1.35, .75)); ball(STEEL, (0, -.22, .05), .27, p, (1, 1, .9)); ball(DARK, (0, -.52, .02), .2, p)
    for s in (-1, 1):
        ball(RED, (s*.13, -.60, .07), .13, p); w = ball(WING, (s*.46, .26, .26), .42, p, (.62, 1.25, .04)); w.rotation_euler = (.25, s*-.35, s*.75)
        for k in range(3): cyl(DARK, (s*.34, -.34+k*.26, -.24), .02, .52, p, (0, s*-.85, (k-1)*s*.5))

def scene(kind):
    for o in list(D.objects): D.objects.remove(o, do_unlink=True)
    if kind == 'fly': spin = empty((0, 0, 2.05), (0, 0, 0), scale=1); q = empty((0, 0, 0), (.5, 0, .7), spin, 1.5); pl = empty(); fly(q)
    elif kind == 'bull': plinth(); spin = empty((0, 0, 1.10)); bull(empty((-.02, -.05, -.02), (0, 0, .92), spin, .92)); pl = pile(); pl.location = (-.60, -.86, 1.10); pl.scale = (.33,)*3
    else: plinth(); spin = empty((0, 0, 1.10)); pl = pile(); pl.scale = (1.16, 1.16, 1.10); pl.parent = spin
    if kind in PROPS and PROPS[kind][0]: fn, loc, rot, sc = PROPS[kind]; fn(empty((loc[0], loc[1], loc[2]*1.10+.10), rot, spin, sc*1.28))
    light((-3.6, -4.2, 5.6), 2.6, 520, (1, .93, .84)); light((4.4, 1.6, 4.4), 1.6, 620, (.62, .82, 1)); light((-4.0, 2.6, 2.8), 1.4, 330, (1, .62, .42)); light((2.6, -5, 1.6), 3.2, 130, (1, .96, .9))
    cam = D.cameras.new('c'); cam.lens = 84; o = D.objects.new('c', cam); S.collection.objects.link(o); o.location = (0, -11.2, 4.15); tgt = Vector((0, 0, 1.97)); o.rotation_euler = (tgt-o.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = o
    return spin

W = D.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.55, .62, .7, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .35
S.render.engine = 'CYCLES'; pr = C.preferences.addons['cycles'].preferences if 'cycles' in C.preferences.addons else None
if pr is None: bpy.ops.preferences.addon_enable(module='cycles'); pr = C.preferences.addons['cycles'].preferences
pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
S.cycles.device = 'GPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.render.film_transparent = True; S.render.resolution_x = SIZE; S.render.resolution_y = int(SIZE*1.17); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .3; S.render.use_persistent_data = True
for kind in KINDS:
    spin = scene(kind)
    for f in range(FRAMES or 1):
        spin.rotation_euler = (0, 0, 2*math.pi*f/FRAMES if FRAMES else 0); S.render.filepath = f'{OUT}/{kind}' + (f'-{f:02d}' if FRAMES else '') + '.png'; bpy.ops.render.render(write_still=True)
