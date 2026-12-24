"""Polished Work sculptures. Blender 5.3.1, Z up."""
from pathlib import Path
from math import pi, sin, cos, exp
import bpy
from mathutils import Vector, Matrix

out = Path(__file__).resolve().parents[1] / 'assets-source'
out.mkdir(exist_ok=True)
tau = 2*pi

def mat(name, rgb, rough=.4, metal=0., glow=0.):
    material = bpy.data.materials.new(name)
    shader = material.node_tree.nodes.get('Principled BSDF')
    color = [(v/255)**2.2 for v in bytes.fromhex(rgb)] + [1]
    shader.inputs['Base Color'].default_value = color
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = rough
    if glow:
        shader.inputs['Emission Color'].default_value = color
        shader.inputs['Emission Strength'].default_value = glow
    return material

def surface(name, rows, material, caps=False, flip=False):
    n = len(rows[0])
    count = len(rows)*n
    faces = [(k+i, k+(i+1)%n, k+n+(i+1)%n, k+n+i)
             for k in range(0,count-n,n) for i in range(n)]
    if caps:
        faces += [tuple(reversed(range(n))),tuple(range(count-n,count))]
    data = bpy.data.meshes.new(name)
    data.from_pydata([p for row in rows for p in row], [],
                     [f[::-1] if flip else f for f in faces])
    data.materials.append(material)
    data.polygons.foreach_set('use_smooth',[True]*len(data.polygons))
    data.set_sharp_from_angle(angle=1.05)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return obj

def turned(name, profile, material, origin=(0,0,0), direction=(0,0,1), n=64):
    basis=Vector(direction).to_track_quat('Z','Y').to_matrix()
    return surface(name, [[Vector(origin)+basis@Vector((r*cos(tau*i/n),r*sin(tau*i/n),z))
                           for i in range(n)] for z,r in profile],material,True)

def stroke(name, pts, radius, material):
    c=bpy.data.curves.new(name,'CURVE')
    c.dimensions='3D'
    c.bevel_depth=radius
    c.bevel_resolution=3
    c.use_fill_caps=True
    spline=c.splines.new('POLY')
    spline.points.add(len(pts)-1)
    for p,v in zip(spline.points,pts):p.co=(*v,1)
    obj=bpy.data.objects.new(name,c)
    bpy.context.collection.objects.link(obj)
    c.materials.append(material)

def dial():
    ink=mat('Night blue','19213a',.29,.24)
    slate=mat('Satin deck','444e71',.54)
    turned('Turntable',[(.018,1.36),(.025,1.41),(.05,1.458),(.092,1.48),(.19,1.48),
           (.228,1.467),(.256,1.433),(.27,1.39)],ink,n=96)
    turned('Light ring',[(.265,1.397),(.274,1.416),(.297,1.416),(.303,1.4)],
           mat('Amber rim','ffbe68',.36,.12,.65),n=96)
    turned('Deck',[(.30,1.403),(.32,1.414),(.348,1.406),(.372,1.38),(.382,1.342)],slate,n=96)

def moxie():
    teal=mat('Turquoise shell','1690a3',.38)
    aqua=mat('Hood','20a0b7',.37)
    dark=mat('Anodized joint','075a6b',.38)
    cuff=mat('Pale turquoise','9ddfeb',.48)
    light=mat('Status light','e7ffff',.4,0,.64)
    turned('Body',[(.382,.477),(.401,.554),(.444,.613),(.492,.636),(.558,.635),
            (.89,.602),(1.19,.57),(1.302,.55),(1.37,.50),(1.403,.444),
            (1.42,.366)],teal)
    turned('Base seam',[(.386,.49),(.396,.55),(.414,.564)],dark)
    turned('Neck',[(1.387,.374),(1.416,.404),(1.51,.398),(1.532,.362)],dark)
    turned('Collar',[(1.414,.398),(1.43,.414),(1.496,.412),(1.509,.389)],teal)
    for side in (-1,1):
        origin=(side*.466,0,1.198)
        axis=(side,.042,.245)
        def arm(part,profile,color):
            turned(part+(' L' if side<0 else ' R'),profile,color,origin,axis,40)
        arm('Shoulder',[(0,.178),(.066,.211),(.135,.227),(.192,.232),(.247,.232)],dark)
        arm('Sleeve',[(.117,.202),(.128,.223),(.179,.236),(.238,.24),
             (.461,.24),(.482,.235)],teal)
        arm('Elbow seam',[(.476,.235),(.493,.235)],dark)
        arm('Forearm',[(.493,.237),(.643,.242),(.68,.232)],aqua)
        arm('Soft end',[(.645,.239),(.692,.248),(.769,.245),(.843,.23),(.881,.207),
             (.903,.169),(.914,.116),(.92,.048),(.921,.003)],cuff)
    line=[(i*.019,-.603+.0003*i*i,1.055+.00016*i*i) for i in range(-11,12)]
    stroke('Chest inset',line,.032,dark)
    stroke('Chest bar',[(x,y-.025,z) for x,y,z in line],.014,light)
    stroke('Heartbeat',[(-.017,-.608,1.002),(0,-.609,.985),(.017,-.608,1.002)],.011,light)
    body=set(bpy.context.scene.objects)
    # Crown and cheek guides in pixel coordinates of the handoff artwork.
    def guide(points,steps=6):
        pts=[Vector(p) for p in points]
        extended=[Vector((-pts[1].x,pts[1].y)),*pts,Vector((-pts[-2].x,pts[-2].y))]
        half=[]
        for j in range(len(pts)-1):
            a,b,c,d=extended[j:j+4]
            for k in range(steps):
                t=k/steps
                v=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
                half.append(v)
        half.append(pts[-1])
        return half+[Vector((-p.x,p.y)) for p in half[-2:0:-1]]
    lip=guide([(0,135),(42,139),(86,149),(116,164),(139,191),(151,226),
               (152,258),(145,290),(131,318),(108,340),(72,356),(32,365),(0,367)])
    shell=guide([(0,35),(39,48),(84,75),(123,110),(153,153),(169,204),
                 (171,245),(160,286),(143,319),(119,342),(79,357),(35,367),(0,369)])
    unit=.00493
    def vertex(x,y,depth):
        return (x*unit,depth,1.455+(369-y)*unit)
    def rim(p):
        return -.448+.231*(abs(p.x)/153)**2+.074*((p.y-250)/117)**2
    # Recessed convex display with a slight moulded swell beneath each eye.
    rows=[]
    uvs=[]
    for j in range(25):
        t=1-j*.9999/24
        row=[]
        for p in lip:
            x=p.x*t
            y=250+(p.y-250)*t
            bulge=exp(-((abs(x)-73)/42)**2-((y-258)/37)**2)
            depth=rim(p)*t*t-.708*(1-t*t)-.018*bulge*(1-t**4)
            row.append(vertex(x,y,depth))
            uvs.append(((258+x)/512,1-y/512))
        rows.append(row)
    face=mat('Moxie display','ffffff',.58)
    shader=face.node_tree.nodes.get('Principled BSDF')
    texture=face.node_tree.nodes.new('ShaderNodeTexImage')
    texture.image=bpy.data.images.load(str(out/'moxie-art.png'))
    texture.image.pack()
    texture.location=(-510,140)
    face.node_tree.links.new(texture.outputs['Color'],shader.inputs['Base Color'])
    face.node_tree.links.new(texture.outputs['Color'],shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value=.24
    screen=surface('Curved face screen',rows,face,False,True)
    uv=screen.data.uv_layers.new()
    for loop in screen.data.loops:uv.data[loop.index].uv=uvs[loop.vertex_index]
    ring=[]
    for t in [0,.035,.1,.22,.4,.6,.8,.93,1]:
        row=[]
        for p,q in zip(lip,shell):
            xy=p.lerp(q,sin(t*pi/2))
            depth=rim(p)+(.068-rim(p))*(1-cos(t*pi/2))
            row.append(vertex(xy.x,xy.y,depth))
        ring.append(row)
    surface('Teardrop hood',ring,aqua)
    back=[ring[-1]]
    for i in range(1,17):
        a=i*(pi/2-.0001)/16
        back.append([vertex(p.x*cos(a),216+(p.y-216)*cos(a),.068+.703*sin(a)) for p in shell])
    surface('Back shell',back,aqua)
    stroke('Display gasket',[vertex(p.x,p.y,rim(p)) for p in lip+[lip[0]]],.009,dark)
    lens=mat('Graphite sensor','363e48',.29,.16)
    hood=turned('Camera module',[(0,.131),(.047,.151),(.089,.142),(.121,.109),
                 (.136,.052),(.138,.002)],lens,(0,-.355,2.59),(0,-1,0),48)
    for v in hood.data.vertices:
        v.co.z=2.59+(v.co.z-2.59)*.73
    for i in range(-4,5):
        turned('Vent',[(0,.012),(.026,.012)],dark,(i*.056,.755-i*i*.0018,2.182),(0,1,0),12)

    # Angle the display toward the exhibit camera, pivoting about the head shell.
    center=Matrix.Translation((0,0,2.17))
    pose=center @ Matrix.Rotation(.14,4,'Z') @ Matrix.Rotation(-.156,4,'X') @ center.inverted()
    bpy.context.view_layer.update()
    for obj in set(bpy.context.scene.objects)-body:
        obj.matrix_world=pose @ obj.matrix_world

def bird():
    # Cubic contours traced from the original FamPay hummingbird. Each piece
    # is a separate enamel solid with a rounded edge and a clean back face.
    amber=mat('Amber enamel','ffac00',.29,.12)
    saffron=mat('Saffron enamel','f99800',.35,.12)
    gold=mat('Champagne gold','d59033',.25,.47)
    turned('Socket',[(.382,.304),(.399,.345),(.444,.34),(.487,.286),(.49,.22)],gold)
    turned('Pin',[(.48,.044),(1.347,.044)],gold,(-.262,.074,0))
    def piece(name,start,segments,material,depth):
        data=bpy.data.curves.new(name,'CURVE')
        data.dimensions='2D'
        data.fill_mode='BOTH'
        data.extrude=depth
        data.bevel_depth=.012
        data.bevel_resolution=5
        data.resolution_u=20
        line=data.splines.new('BEZIER')
        line.bezier_points.add(len(segments)-1)
        def point(xy):return ((xy[0]-428)*.00465,(252-xy[1])*.00465,0)
        for i,(a,b,c) in enumerate(segments):
            p=line.bezier_points[i]
            p.co=point(start if i==0 else segments[i-1][2])
            p.handle_left_type='FREE'
            p.handle_right_type='FREE'
            p.handle_left=point(segments[i-1][1])
            p.handle_right=point(a)
        line.use_cyclic_u=True
        line.use_smooth=True
        o=bpy.data.objects.new(name,data)
        bpy.context.collection.objects.link(o)
        o.rotation_euler.x=pi/2
        o.location=(0,0,1.641)
        data.materials.append(material)
        bpy.context.view_layer.objects.active=o
        bpy.ops.object.select_all(action='DESELECT')
        o.select_set(True)
        bpy.ops.object.convert(target='MESH')
        o.data.set_sharp_from_angle(angle=.69)
    piece('Head',(198,96),[
        ((249,21),(285,36),(366,121)),
        ((329,154),(307,194),(301,237)),
        ((281,154),(242,103),(198,96))],saffron,.094)
    piece('Swept wings',(346,360),[
        ((287,293),(310,174),(414,115)),
        ((472,81),(587,42),(662,7)),
        ((651,120),(538,139),(438,207)),
        ((425,217),(427,225),(441,218)),
        ((490,195),(572,168),(622,143)),
        ((605,263),(411,260),(346,360))],amber,.123)
    piece('Tail',(355,378),[
        ((369,354),(401,329),(433,314)),
        ((435,379),(450,453),(490,498)),
        ((453,476),(397,431),(355,378))],saffron,.087)

def build(name,make):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    dial()
    make()
    # Mesh-only glTF, including the swept chest trim.
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.convert(target='MESH')
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_apply=True,export_yup=True)
    scene.render.engine='CYCLES'
    scene.cycles.samples=18
    scene.cycles.max_bounces=3
    scene.cycles.use_denoising=True
    scene.render.threads_mode='FIXED'
    scene.render.threads=6
    scene.render.film_transparent=True
    scene.render.resolution_x=scene.render.resolution_y=768
    scene.render.resolution_percentage=100
    scene.world=bpy.data.worlds.new('Softbox')
    scene.world.color=(.82,.89,1)
    for position,power,size in [((-3,-4,6),370,4),((3,2,5),440,3),((2,-4,3),125,3)]:
        bpy.ops.object.light_add(type='AREA',location=position)
        lamp=bpy.context.object
        lamp.data.energy=power
        lamp.data.shape='DISK'
        lamp.data.size=size
        lamp.rotation_euler=(Vector((0,0,1.3))-lamp.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=(1.75,-8.6,3.45))
    camera=scene.camera=bpy.context.object
    camera.rotation_euler=(Vector((0,0,1.46))-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.lens=82
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)

build('robot',moxie)
build('fampay-logo',bird)