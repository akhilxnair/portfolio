"""Run after brands.mjs in Blender 5.3.1. Model coordinates are Z-up."""
from pathlib import Path
from math import pi,cos,sin
import bpy as b
import numpy as np
from mathutils import Vector

out=Path(__file__).resolve().parents[1]/'assets-source'
def material(name,hex_color,metal=0):
    m=b.data.materials.new(name)
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=[(v/255)**2.2 for v in bytes.fromhex(hex_color)]+[1]
    shader.inputs['Roughness'].default_value=.32
    shader.inputs['Metallic'].default_value=metal
    return m

def finish(o,name,m,bevel=0):
    o.name=name
    o.data.materials.append(m)
    if bevel:
        mod=o.modifiers.new("Rolled edges","BEVEL")
        mod.width=bevel
        mod.segments=5
        mod.harden_normals=True

def base(name,z,r,h,m):
    b.ops.mesh.primitive_cylinder_add(vertices=80,radius=r,depth=h,location=(0,0,z))
    finish(b.context.object,name,m,min(.045,h*.25))

def plate(name,z,y,w,h,d,m):
    b.ops.mesh.primitive_cube_add(size=1,location=(0,y,z))
    o=b.context.object
    o.dimensions=(w,d,h)
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    finish(o,name,m,min(d*.42,.119))

def simplify(points):
    # Drop subpixel bends in the traced contours.
    if len(points)<3:return points
    x,y=points[0]
    dx,dy=points[-1][0]-x,points[-1][1]-y
    dist,index=max((abs(dx*(b-y)-dy*(a-x)),i) for i,(a,b) in enumerate(points))
    if dist*dist<1.15*(dx*dx+dy*dy) or not 0<index<len(points)-1:
        return [points[0],points[-1]]
    return simplify(points[:index+1])[:-1]+simplify(points[index:])

def outlines(mask):
    # Clockwise inner loops preserve the counters in the wordmarks.
    mask=np.pad(mask,1)
    edges={}
    for dx,dy,x,y,X,Y in [(0,-1,0,0,1,0),(1,0,1,0,1,1),(0,1,1,1,0,1),(-1,0,0,1,0,0)]:
        rows,cols=np.nonzero(mask & ~np.roll(mask,(-dy,-dx),(0,1)))
        for i,j in zip(cols.tolist(),rows.tolist()):
            edges.setdefault((i+x-1,j+y-1),[]).append((i+X-1,j+Y-1))
    while edges:
        start=next(iter(edges))
        points=[start]
        while True:
            last=points[-1]
            points.append(edges[last].pop())
            if not edges[last]:del edges[last]
            if points[-1]==start:break
        if len(points)<14:continue
        mid=len(points)//2
        loop=simplify(points[:mid+1])[:-1]+simplify(points[mid:])[:-1]
        if len(loop)>2:yield loop

def relief(image,width,z,mask,front,back,sides):
    w,h=image.size
    curve=b.data.curves.new('Artwork outline','CURVE')
    curve.dimensions='2D'
    curve.fill_mode='BOTH'
    curve.extrude=(front-back)/2
    for loop in outlines(mask):
        line=curve.splines.new('POLY')
        line.points.add(len(loop)-1)
        for p,(i,j) in zip(line.points,loop):
            p.co=((i-w/2)*width/w,(j-h/2)*width/w,0,1)
        line.use_cyclic_u=True
    o=b.data.objects.new('Raised brand artwork',curve)
    b.context.collection.objects.link(o)
    o.rotation_euler.x=pi/2
    o.location=(0,-(front+back)/2,z)
    b.ops.object.select_all(action='DESELECT')
    b.context.view_layer.objects.active=o
    o.select_set(True)
    b.ops.object.convert(target='MESH')
    data=o.data
    m=material('Enamel','ffffff')
    nodes=m.node_tree.nodes
    tex=nodes.new('ShaderNodeTexImage')
    tex.image=image
    tex.location=(-470,180)
    m.node_tree.links.new(tex.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
    data.materials.append(m)
    data.materials.append(sides)
    while data.uv_layers:
        data.uv_layers.remove(data.uv_layers[0])
    uv=data.uv_layers.new()
    for poly in data.polygons:
        poly.material_index=0 if poly.normal.z>.9 else 1
        for index in poly.loop_indices:
            v=data.vertices[data.loops[index].vertex_index].co
            uv.data[index].uv=(v.x/width+.5,v.y*w/(width*h)+.5)

for brand,accent in [('paypay','e70032'),('zuru','d62027')]:
    b.ops.wm.read_factory_settings(use_empty=True)
    scene=b.context.scene
    ink=material('Midnight','192640',.26)
    snow=material('Porcelain','f9fbff')
    gold=material('Brass','e2b977',.55)
    trim=material('Edge',accent,.21)
    base('Foot',.16,1.48,.22,ink)
    base('Inlay',.287,1.435,.046,gold)
    base('Rotary base',.347,1.4,.08,material('Satin deck','444e71'))
    width={'paypay':2.84,'zuru':3.04}[brand]
    z={'paypay':1.38,'zuru':1.36}[brand]
    if brand=='paypay':
        for x in [-.91,.91]:
            b.ops.mesh.primitive_cylinder_add(vertices=24,radius=.094,depth=.61,location=(x,.08,.64))
            finish(b.context.object,'Brass support',gold,.02)
        plate('Back',z,.065,width+.36,1.31,.29,snow)
        plate('Enamel trim',z,-.015,width+.319,1.27,.259,trim)
        plate('Face',z,-.087,width+.256,1.204,.221,snow)
    elif brand=='zuru':
        for x in [-.8,.8]:
            b.ops.mesh.primitive_cylinder_add(vertices=24,radius=.08,depth=.47,location=(x,0,.58))
            finish(b.context.object,'Brass support',gold,.018)
    image=b.data.images.load(str(out/(brand+'-art.png')))
    image.pack()
    w,h=image.size
    pixels=np.empty(w*h*4,dtype=np.float32)
    image.pixels.foreach_get(pixels)
    rgba=pixels.reshape(h,w,4)
    mask=rgba[:,:,3]>.51
    if brand=='paypay':
        relief(image,width,z,mask,.229,.196,ink)
    else:
        relief(image,width,z,mask,.145,-.145,trim)
    name=brand+'-logo'
    b.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
    b.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_apply=True,export_yup=True)
    scene.render.engine='CYCLES'
    scene.cycles.samples=20
    scene.cycles.max_bounces=2
    scene.cycles.use_denoising=True
    scene.render.film_transparent=True
    scene.render.resolution_x=scene.render.resolution_y=512
    scene.render.resolution_percentage=100
    scene.world=b.data.worlds.new('Sky')
    scene.world.color=(.57,.59,.63)
    scene.view_settings.view_transform='Standard'
    scene.view_settings.exposure=.85
    b.ops.object.light_add(type='SUN',location=(2,-6,10))
    key=b.context.object
    key.rotation_euler=Vector((4,6,-5)).to_track_quat('-Z','Y').to_euler()
    key.data.angle=.55
    key.data.energy=2.05
    b.ops.object.camera_add(location=(2.1,-9,3.53))
    scene.camera=cam=b.context.object
    cam.rotation_euler=(Vector((0,0,1.22))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=87
    scene.render.filepath=str(out/(name+'.png'))
    b.ops.render.render(write_still=True)
