"""Blender 5.3.1. Units are miniature metres, Z up, camera faces north."""
import bpy as b, random, bmesh
from mathutils import Vector
from pathlib import Path
from math import sin,cos,pi
root=Path(__file__).resolve().parents[1]
out=root/'assets-source'
out.mkdir(exist_ok=True)
random.seed(31)
r=random.uniform
pick=random.choice
palette=dict(ink='1a203b',slate='424972',steel='6b7394',mist='adb8cd',snow='fff3dc',pink='e786ac',peach='ffc2cb',rose='ae507f',leaf='305358',wood='683345',red='ee452a',gold='ffac41',lamp='ffdb8c',ice='9adfff',sea='203966',cyan='10bdbe',glass='23335a',orange='ff7814',brass='db9f55',jade='27cf97',ivory='fcdcca',indigo='37499c',lacquer='ae2022',blush='f59ec7',petal='ffdbdf',pine='21685c',aqua='077987',tile='213147',cloud='7e89ac')
def begin():
 global scene,parts,mats,group
 b.ops.wm.read_factory_settings(use_empty=True)
 scene=b.context.scene
 parts={}
 mats={}
 group='EXHIBITS'
 for key,h in palette.items():
  m=b.data.materials.new(key)

  bs=m.node_tree.nodes.get('Principled BSDF')
  rgb=[(v/255)**2.2 for v in bytes.fromhex(h)]+[1]
  bs.inputs['Base Color'].default_value=rgb
  bs.inputs['Roughness'].default_value=.25 if key in ['sea','glass'] else .55
  if key in ['lamp','gold','ice']:
   bs.inputs['Emission Color'].default_value=rgb
   bs.inputs['Emission Strength'].default_value=3 if key!='ice' else .8
  if key in ['steel','brass','mist']:
   bs.inputs['Metallic'].default_value=.32
   bs.inputs['Roughness'].default_value=.32
  mats[key]=m
def mesh(c,v,f):
 vs,fs=parts.setdefault((group,c),([],[]))
 fs.extend(tuple(j+len(vs) for j in face) for face in f)
 vs.extend(v)
def box(c,x,y,z,w,d,h,a=0):
 v=[(x+i*w*cos(a)/2-j*d*sin(a)/2,y+i*w*sin(a)/2+j*d*cos(a)/2,z+k*h/2) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 mesh(c,v,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)])
def rod(c,p,q,t,u=None,n=6):
 if u is None:u=t
 mat=(Vector(q)-Vector(p)).to_track_quat('Z','Y').to_matrix()
 v=[Vector(point)+mat@Vector((rad*cos(i*2*pi/n),rad*sin(i*2*pi/n),0)) for point,rad in [(p,t),(q,u)] for i in range(n)]
 mesh(c,v,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
def disc(c,x,y,z,t,h,u=None,n=24):rod(c,(x,y,z),(x,y,z+h),t,u,n)
def ball(c,x,y,z,w,d,h,n=7):
 m=n//2+1
 v=[(x+w*cos(a)*sin(s),y+d*sin(a)*sin(s),z+h*cos(s)) for s in [pi*j/m for j in range(m+1)] for a in [i*2*pi/n for i in range(n)]]
 mesh(c,v,[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(m) for i in range(n)])
def blossoms():
 # Bake a tileable spray of tiny flowers with light and dark petal tips.
 import numpy as np
 size=256
 tile=np.full((size,size,4),1.,dtype=np.float32)
 tile[:,:,:3]=[.52,.29,.42]
 rng=random.Random(35)
 for j in range(620):
  x,y=rng.randrange(size),rng.randrange(size)
  radius=rng.uniform(3,12)
  k=int(radius)+1
  dy,dx=np.mgrid[-k:k+1,-k:k+1]
  distance=np.sqrt(dx**2+dy**2)/radius
  mask=distance<.84+.16*np.cos(5*np.arctan2(dy,dx)+rng.random()*6)
  brightness=rng.uniform(.48,1.23)
  shade=brightness*(.51+.63*distance[mask,None])
  tile[(dy[mask]+y)%size,(dx[mask]+x)%size,:3]=shade*np.array([1.27,.94,1.03])
 image=b.data.images.new("Sakura petals",size,size,alpha=False)
 image.pixels.foreach_set(tile.clip(0,1).ravel())
 image.pack()
 for key in ['rose','peach','pink','blush']:
  mat=mats[key]
  nodes=mat.node_tree.nodes
  tex=nodes.new('ShaderNodeTexImage')
  tex.image=image
  shader=nodes.get('Principled BSDF')
  color=shader.inputs['Base Color']
  # glTF exports this multiply as texture and constant base-color factor.
  mix=nodes.new('ShaderNodeMixRGB')
  mix.blend_type='MULTIPLY'
  mix.inputs[0].default_value=1
  mix.inputs[2].default_value=tuple(min(1,v*1.38) for v in color.default_value)
  mat.node_tree.links.new(tex.outputs[0],mix.inputs[1])
  mat.node_tree.links.new(mix.outputs[0],color)
  tex.location=(-610,240)
  mix.location=(-310,240)

def finish(name):
 if name=='city':blossoms()
 for (g,c),(v,f) in parts.items():
  col=b.data.collections.get(g)
  if not col:
   col=b.data.collections.new(g)
   scene.collection.children.link(col)
  data=b.data.meshes.new(g+c)
  data.from_pydata(v,[],f)
  # Weld polar seams before calculating smooth normals. Preserve hard creases.
  bm=bmesh.new()
  bm.from_mesh(data)
  bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00001)
  bm.to_mesh(data)
  bm.free()
  data.polygons.foreach_set("use_smooth",[True]*len(data.polygons))
  data.set_sharp_from_angle(angle=1.24)
  if g=='TREES' and c in ['rose','peach','pink','blush']:
   uv=data.uv_layers.new()
   for loop in data.loops:
    x,y,z=data.vertices[loop.vertex_index].co
    uv.data[loop.index].uv=(x*.72+y*.18,z*.74+y*.37)
  ob=b.data.objects.new(g+'_'+c,data)
  col.objects.link(ob)
  data.materials.append(mats[c])
  if name!='city' and g not in ['HEAD','ARM','BODY','DIAL']:
   mod=ob.modifiers.new('Rounded edges','BEVEL')
   mod.width=.013
   mod.harden_normals=True
   mod.angle_limit=.71
   mod.segments=3
 b.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
 b.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_apply=True,export_yup=True)

def skin(c,rings,cap=True):
 # Counterclockwise rings, ordered from bottom to top.
 n=len(rings[0])
 f=[(k+i,k+(i+1)%n,k+n+(i+1)%n,k+n+i) for k in range(0,(len(rings)-1)*n,n) for i in range(n)]
 if cap:f.extend([tuple(reversed(range(n))),tuple(range(n*(len(rings)-1),n*len(rings)))])
 mesh(c,[p for ring in rings for p in ring],f)

def lathe(c,x,y,profile,n=40):
 skin(c,[[(x+t*cos(a*2*pi/n),y+t*sin(a*2*pi/n),z) for a in range(n)] for z,t in profile])

def panel(c,x,y,z,w,d,h,t=.09):
 # Rounded rectangles facing the viewer.
 ring=[]
 for j,(i,k) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
  for l in range(6):
   a=(j+l/5)*pi/2
   ring.append((x+i*(w/2-t)+t*cos(a),z+k*(h/2-t)+t*sin(a)))
 skin(c,[[(X,Y,Z) for X,Z in ring] for Y in [y+d/2,y-d/2]])

def path(c,points,radius,n=6):
 for p,q in zip(points,points[1:]):rod(c,p,q,radius,n=n)

def roof(x,y,z,w,d,h):
 # Hipped kawara roof with sweeping eaves, turned corners and ridge tiles.
 def point(side,u,v):
  a,b1=[(u,-1),(1,u),(-u,1),(-1,-u)][side]
  return (x+a*(w*(1-v)+max(.09,w-d)*v),y+b1*(d*(1-v)+.055*v),z+h*v**1.65+.25*h*(1-v)*(a*b1)**4)
 rings=[[point(j,i/4-1,v) for j in range(4) for i in range(8)] for v in [0,.21,.46,.73,1]]
 skin('tile',rings)
 for j in range(4):
  path('brass',[point(j,i/4-1,0) for i in range(9)],.024,4)
  for i in range(0,8,4):
   path('steel' if i==0 else 'slate',[row[j*8+i] for row in rings],.024 if not i else .012,4)
 rod('tile',(x-max(.15,w-d)-.1,y,z+h),(x+max(.15,w-d)+.1,y,z+h),.069)

def tree(x,y,s=1):
 rng=random.Random(str((x,y)))
 # Bent trunk, tapered boughs and graduated blossom clusters.
 def pos(a,b,c):return (x+s*a,y+s*b,s*c)
 rod('wood',pos(0,0,0),pos(.13,0,.62),s*.11,s*.075)
 for j in range(8):
  a=j*2.4
  radius=.7 if j<5 else .34
  X,Y=cos(a)*radius,sin(a)*radius
  Z=rng.uniform(1.04,1.34)+(j>=5)*.52
  elbow=pos(X*.64,Y*.52,Z*.6)
  rod('wood',pos(.13,0,.6),elbow,.062*s,.046*s)
  rod('wood',elbow,pos(X,Y,Z),.046*s,.012*s)
  ball('rose',*pos(X,Y,Z-.033),s*.49,s*.43,s*.29,7)
  for k in range(5):
   t=k*2.4
   dx,dy=.28*cos(t),.26*sin(t)
   height=Z+rng.uniform(.01,.26)
   ball(rng.choice(['blush','pink','peach']),*pos(X+dx,Y+dy,height),s*rng.uniform(.21,.33),s*.24,s*rng.uniform(.155,.252),6)
   # Small five-petal blossoms in the outer canopy.
   for l in range(2):
    cx=X+dx+rng.uniform(-.21,.21)
    cy=Y+dy-.17
    cz=height+rng.uniform(.035,.235)
    size=rng.uniform(.018,.043)
    v=[pos(cx,cy,cz)]
    for m in range(10):
     u=m*pi/5+l
     t=size*(1 if m%2 else .47)
     v.append(pos(cx+cos(u)*t,cy+sin(u)*t*.54-.025,cz+sin(u)*t))
    mesh(rng.choice(['peach','petal','blush']),v,[(0,m+1,(m+1)%10+1) for m in range(10)])

def block(x,y,w,h,hero=False):
 d=w*.76
 rng=random.Random(str((x,y)))
 if hero and x!=2.2:
  box('wood',x,y,h/2,w,d,h)
  for j in range(12):
   X=x+w*((j+.5)/12-.5)
   box('lamp' if j%4 else 'gold',X,y-d/2,h*.51,w*.068,.03,h*.68)
  for k in range(5):box('wood',x,y-d/2-.018,h*(.2+k*.15),w,.035,.026)
  roof(x,y,h,w*.61,d*.61,.62)
  for side in [-1,1]:
   X=x+side*w*.48
   disc('red',X,y-d/2-.04,0,.062,h)
   ball('orange',X,y-d/2-.14,h*.72,.115,.115,.18,10)
   disc('lamp',X,y-d/2-.14,h*.68,.12,.055,n=10)
  return
 rows=max(2,int(h/.42))
 step=h/rows
 if hero or (h>2.6 and rng.random()<.4):
  R=w*.54
  disc('glass',x,y,0,R,h,n=24)
  for j in range(rows):
   z=j*step
   disc('steel',x,y,z,R+.025,.036,n=24)
   for k in range(14):
    a=(k-7)*pi/14
    if rng.random()<.46 and not hero:continue
    c=rng.choice(['gold','lamp','ivory'] if hero else ['ice','lamp','mist','indigo'])
    # Tangent window panels on cylindrical office towers.
    X=x+R*sin(a)
    Y=y-R*cos(a)
    dx=.084*R*cos(a)
    dy=.084*R*sin(a)
    lo=z+.09
    hi=z+step*.84
    mesh(c,[(X-dx,Y-dy,lo),(X+dx,Y+dy,lo),(X+dx,Y+dy,hi),(X-dx,Y-dy,hi)],[(0,1,2,3)])
  disc('tile',x,y,h,R+.07,.13,n=28)
  disc('brass' if hero else 'steel',x,y,h+.13,R*.75,.12,R*.69,24)
  disc('glass',x,y,h+.25,R*.52,.28,R*.49,24)
  if hero:
   for i in range(16):
    a=i*pi/8
    disc('wood',x+R*cos(a),y+R*sin(a),0,.034,h,n=5)
   disc('lamp',x,y,h+.1,R+.072,.03,n=32)
  return
 body=rng.choice(['steel','slate','tile','glass'])
 box(body,x,y,h/2,w,d,h)
 box('ink',x,y,h,w+.07,d+.06,.1)
 if h<2 and y<5:roof(x,y,h,w*.55,d*.56,.47)
 else:
  for k in range(rng.randint(1,3)):
   box('slate',x,y,h+.15+k*.28,w*(.75-.18*k),d*(.72-.16*k),.3)
  if h>4:
   disc('steel',x,y,h+.3,.022,1,n=5)
   ball('red',x,y,h+1.3,.055,.055,.05,6)
 cols=max(4,int(w/.26))
 for j in range(rows):
  z=(j+.55)*step
  for i in range(cols):
   X=x+((i+.5)/cols-.5)*w
   c=rng.choice(['glass','glass','ice','lamp','gold','glass','slate'])
   a=w/cols*.32
   b1=step*.215
   Y=y-d*.5-.012
   mesh(c,[(X-a,Y,z-b1),(X+a,Y,z-b1),(X+a,Y,z+b1),(X-a,Y,z+b1)],[(0,1,2,3)])
  if j%2==0:box('ink',x,y,z-.17,w+.045,d+.035,.038)

begin()
group='CITY_BASE'
box('slate',0,6,-.36,42,16,.7)
box('ink',0,-1.98,-.27,42,.12,.6)
box('steel',0,-10,-.32,32,4,.65)
for y in (-8,-2):
 for i in range(-24,25):
  x=i*.6
  box('ink',x,y,.19,.038,.04,.42)
  if i%4==0:
   disc('ink',x,y,0,.033,.86)
   ball('lamp',x,y,.88,.075,.075,.105)
 box('steel',0,y,.39,30,.045,.045)
group='WATER'
box('sea',0,-6,-.57,40,11,.15)
for j in range(590):
 x=pick(range(-5,6))*2.4+r(-.4,.4)
 box(pick(['steel','slate','gold','steel','pink']),x,r(-10,-2),-.49,r(.035,.32),.024,.009)
group='SKYLINE'
for y in (6,9,12):
 for i in range(-8,9):
  x=i*2.6+r(-.45,.45)
  block(x,y,r(1.15,2.43),r(2,6.7) if abs(x+4)>2.4 else r(1,2.6))
for i in range(-7,8):block(i*2.4,3,2,r(.8,2.4))
# Irregular snow line, radial gullies and concave flanks on Fuji.
group='FUJI'
ridge=[]
for i in range(96):
 a=2*pi*i/96
 ripple=.14*sin(13*a)+.08*sin(21*a)+.12*sin(36*a)
 edge=6.95+.53*sin(15*a)+.2*sin(29*a)+.28*sin(6*a)
 ridge.append([(8+cos(a)*(radius+ripple*amp),22+sin(a)*(radius+ripple*amp),z) for radius,z,amp in [(17,-2,2),(10,3,2),(5.9,5.7,1.6),(1.12+(9-edge)*1.27,edge,1.1),(1.75,8.42,.65),(.93,9+.055*cos(7*a),.25)]])
rows=list(zip(*ridge))
skin('cloud',rows[:4],False)
skin('petal',rows[3:])
group='LANDMARKS'
X=-4.3
for z,t,Z,T in [(0,1.68,3,.79),(3,.79,5,.39),(5,.39,7,.18)]:
 for i in (-1,1):
  for j in (-1,1):
   p=(X+i*t,4+j*t,z)
   q=(X+i*T,4+j*T,Z)
   rod('orange',p,q,.105,.06)
   rod('gold',(p[0],p[1]-.07,z),(q[0],q[1]-.07,Z),.036)
   for k in range(4):
    a=t+(T-t)*k/4
    u=a+(T-t)/4
    l=z+(Z-z)*k/4
    for sign in (-1,1):
     rod('gold' if k%2 else 'red',(X+i*a,4+j*a,l),(X+sign*i*u,4+j*u,l+(Z-z)/4),.033)
 disc('lamp',X,4,Z,T*1.75,.16,n=8)
 disc('red',X,4,Z+.16,T*1.8,.12,n=8)
for i in range(8):disc('lamp' if i%2 else 'red',X,4,7.2+i*.23,.105-i*.009,.24)
# Five storeys with carved brackets, veranda rails and a ringed finial.
for j in range(5):
 z=j*1.01
 w=1.89-j*.187
 box('lacquer',7,1,z+.45,w,w,.9)
 box('lamp',7,1-w/2,z+.49,w*.93,.03,.45)
 for i in range(9):
  X=7+w*(i/8-.5)
  box('wood',X,.96-w/2,z+.49,.043,.08,.8)
  box('red',X,.82-w/2,z+.24,.05,.05,.32)
 box('red',7,.82-w/2,z+.36,w+.14,.055,.046)
 box('brass',7,1,z+.09,w+.33,w+.33,.045)
 roof(7,1,z+.82,w*.81,w*.81,.53)
disc('brass',7,1,5.3,.07,1.11,.02)
for i in range(8):disc('gold',7,1,5.37+i*.107,.149-i*.012,.028,n=12)
# A vermilion torii at the river steps.
for side in [-1,1]:
 X=-.1+side*.72
 rod('lacquer',(X,-1.48,0),(X-side*.08,-1.48,1.87),.093,.066)
 disc('ink',X,-1.48,0,.117,.28)
box('red',-.1,-1.48,1.39,1.97,.11,.105)
box('red',-.1,-1.48,1.71,2.18,.17,.15)
path('tile',[(i*.12-.1,-1.48,1.81+.16*(i/10)**4) for i in range(-10,11)],.078,8)
box('brass',-.1,-1.58,1.54,.18,.04,.31)
for key,x,y,h in [('WORK',2.2,1,2.85),('LAB',-6,-.4,1.65),('LIFE',-2.55,-.35,1.15),('CONTACT',5.7,-.55,1.28)]:
 group='DISTRICT_'+key
 block(x,y,2.42,h,True)
 if key=='CONTACT':
  box('red',x,-1.7,.46,.43,.35,.85)
  box('ink',x,-1.89,.67,.31,.04,.07)
group='DISTRICT_JOURNEY'
# Rail viaduct over the canal
def rail(x):return -4.65+.18*x
for x in range(-15,16,2):
 disc('slate',x,rail(x),-.54,.302,1.27,.244,14)
 disc('steel',x,rail(x),-.51,.386,.16,.325,14)
 disc('steel',x,rail(x),.55,.26,.31,.52,12)
for z,y,w,h,c in [(.91,0,1.06,.24,'ink'),(1.05,0,1,.06,'steel'),(1.08,-.51,.04,.04,'gold'),(1.33,-.49,.025,.027,'steel')]:
 box(c,0,rail(0)+y,z,34,w,h,.178)
for i in range(-30,31):box('steel',i*.5,rail(i*.5)-.49,1.19,.027,.026,.3)
# Stone arches and lanterns beneath the crossing.
for i in range(-14,15,2):
 pts=[(i+.945*cos(a*pi/14),rail(i+.945*cos(a*pi/14))-.525,.13+.69*sin(a*pi/14)) for a in range(15)]
 path('mist',pts,.087,6)
 path('brass',[(x,y-.04,z-.076) for x,y,z in pts],.026,4)
 disc('ink',i+1,rail(i+1)-.53,1.1,.025,.6,n=6)
 ball('lamp',i+1,rail(i+1)-.53,1.72,.048,.048,.075,7)
group='TRAIN'
for i in range(4):
 x=(i-1.5)*1.85
 box('mist',x,rail(x),1.44,1.8,.62,.68,.178)
 box('red',x,rail(x)-.32,1.26,1.8,.04,.088,.178)
 box('ink',x,rail(x)-.317,1.53,1.79,.04,.31,.178)
 rod('mist',(x-.86,rail(x-.86),1.66),(x+.86,rail(x+.86),1.66),.29,n=16)
 box('steel',x,rail(x),1.95,1.21,.38,.063,.178)
 for side in [-1,1]:
  X=x+.75*side
  ball('ink',X,rail(X)-.29,1.17,.125,.055,.125,10)
  box('mist',X,rail(X)-.37,1.54,.055,.024,.37,.178)
 for j in range(6):
  X=x+(j-2.5)*.27
  box('lamp',X,rail(X)-.34,1.53,.197,.037,.23,.178)
for i in [-1,1]:
 x=i*3.58
 ball('mist',x,rail(x),1.47,.42,.32,.37,16)
 ball('glass',x+i*.12,rail(x)-.05,1.58,.313,.3,.21,14)
 ball('lamp',x+i*.29,rail(x)-.17,1.37,.075,.068,.049,8)
group='TREES'
for x,y,s in [(-9,-1,2),(-7,1,1.4),(-4,-1,1.06),(-1,-1,.77),(4,-1,1),(8,-1,1.4),(10,0,2),(-8,-8,1.7),(-5,-8,1.42),(6,-8,1.46),(8,-8,2),(-3,-9,1),(3,-9,1.24),(-1,2,1.4),(5,2,1.2),(-10,3,2)]:tree(x,y,s)
group='CITY_BASE'
for x in range(-12,13):
 for y in [-9,-10,-11]:
  box('slate',x,y,.018,.975,.975,.02)
 if x%3==0:
  for side in [-1,1]:box('ink',x+side*.55,-8.6,.2,.09,.38,.36)
  box('wood',x,-8.6,.39,1.4,.42,.09)
  box('wood',x,-8.38,.61,1.4,.07,.26)
 if x%3==1:
  disc('ink',x,-8.25,0,.047,1.55)
  disc('lamp',x,-8.25,1.55,.095,.23,.13,8)
  disc('ink',x,-8.25,1.78,.17,.11,.02,8)
for x in [-7,-4,-1,1,4,7]:
 for j in range(20):
  box(pick(['gold','lamp','steel','slate']),x+r(-.18,.18),r(-7.9,-4.6),-.48,r(.07,.29),.032,.01)
# Garden stones, shrubs, and stone lanterns along the promenade.
for i in range(-9,10,3):
 for k in range(7):
  x=i+r(-.62,.62)
  ball(pick(['leaf','pine','slate']),x,r(-10.2,-9.6),.12,r(.19,.46),.28,r(.16,.39),7)
 x=i+.85
 lathe('mist',x,-9.66,[(0,.18),(.13,.135),(.17,.074),(.48,.066),(.55,.17)],10)
 disc('lamp',x,-9.66,.55,.108,.18,n=8)
 lathe('tile',x,-9.66,[(.73,.24),(.79,.14),(.9,.046)],8)
 ball('brass',x,-9.66,.93,.05,.05,.07)
finish('city')
def chip(x,y,z):
 panel('brass',x,y,z,.31,.028,.233,.045)
 for side in (-1,1):
  box('wood',x+side*.068,y-.016,z,.01,.008,.22)
  for k in [-1,1]:box('wood',x+side*.111,y-.016,z+.043*k,.085,.009,.009)

def contactless(x,y,z,c):
 for i in range(3):
  t=.092+.057*i
  path(c,[(x+t*cos(a*.145),y,z+t*sin(a*.145)) for a in range(-5,6)],.014)

def terminal():
 global group
 group='READER'
 panel('ink',.48,.24,1.42,1.39,.72,2.03,.196)
 panel('steel',.48,-.114,1.45,1.32,.085,1.91,.18)
 panel('ink',.48,-.162,1.82,1.15,.05,.89,.127)
 panel('glass',.48,-.201,1.82,1.03,.044,.775,.11)
 contactless(.4,-.231,1.83,'ice')
 panel('tile',.48,-.16,.94,1.16,.048,.787,.086)
 for j in range(4):
  for k in range(3):
   x=.09+j*.26
   z=.72+k*.224
   panel(['red','orange','jade'][k] if j==3 else 'mist',x,-.218,z,.208,.098,.155,.047)
   if j!=3:ball('ink',x,-.269,z,.021,.009,.02,8)
 for i in range(6):panel('ink',.535,.61,1.1+i*.112,.78,.04,.042,.018)
 box('glass',.48,.18,2.427,.94,.13,.025)
 for i in range(4):disc('ink',1.152,.26,.82+i*.204,.044,.1,n=12)
 group='SIGNAL'
 for i in range(4):ball('jade',.27+i*.14,-.18,2.301,.038,.038,.025,12)
 group='CARD'
 panel('snow',-.49,-.68,1.013,1.64,.091,1.035,.115)
 panel('lacquer',-.49,-.731,.753,1.61,.019,.296,.082)
 panel('red',-.18,-.747,.753,.98,.016,.296,.082)
 chip(-.94,-.741,1.204)
 contactless(-.1,-.755,1.214,'lacquer')
 box('ink',-.49,-.63,1.237,1.61,.015,.167)
 group='RECEIPT'
 panel('snow',.48,.18,2.22,.78,.045,.39,.016)
 for i in range(4):box('steel',.44,.147,2.11+i*.071,.52 if i!=1 else .37,.012,.026)

def phone():
 global group
 group='HANDSET'
 panel('mist',-.25,.189,1.599,1.39,.2,2.432,.207)
 panel('ink',-.25,.079,1.599,1.373,.061,2.41,.196)
 panel('glass',-.25,.037,1.599,1.25,.042,2.28,.155)
 panel('ink',-.25,.009,2.621,.37,.027,.085,.04)
 panel('orange',-.25,0,2.051,1.016,.046,.644,.103)
 contactless(-.043,-.028,2.049,'snow')
 for i in range(4):
  x=-.64+i*.26
  ball(['jade','pink','gold','indigo'][i],x,-.008,1.528,.083,.026,.083,14)
  panel('steel',x,-.007,1.373,.184,.025,.031,.015)
 panel('steel',-.259,0,1.071,1.011,.038,.269,.08)
 for j in [-1,1]:panel('steel',-.25+j*.696,.186,2.19,.031,.093,.28,.013)
 for j in range(2):rod('ink',(-.708,.28,2.304+j*.28),(-.708,.34,2.304+j*.28),.121,n=24)
 panel('ink',.431,-.583,.897,1.46,.09,.921,.122)
 chip(.072,-.644,1.038)
 panel('orange',.388,-.636,.687,1.27,.025,.085,.04)
 contactless(.75,-.649,1.04,'gold')
 group='COIN'
 rod('brass',(.848,-.518,1.822),(.848,-.37,1.822),.44,n=48)
 rod('gold',(.848,-.543,1.822),(.848,-.345,1.822),.393,n=48)
 rod('orange',(.848,-.56,1.822),(.848,-.331,1.822),.337,n=48)
 for side in [-1,1]:
  y=-.444+side*.127
  v=[(.848,y,1.822)]
  for j in range(10):
   t=.25 if j%2==0 else .127
   v.append((.848+t*sin(j*pi/5),y,1.822+t*cos(j*pi/5)))
  mesh('lamp',v,[(0,j%10+1,(j+1)%10+1)[::side] for j in range(10)])

def studio():
 global group
 for j in range(2):
  group='LEVEL' if j else 'GROUND'
  z=.436+j*.764
  box('mist',0,0,z,1.93,1.47,.105)
  box('wood',0,0,z+.058,1.892,1.438,.032)
  for x in [-.883,0,.883]:
   for y in [-.65,.65]:box('steel',x,y,z+.38,.069,.069,.761)
  box('ivory',0,.621,z+.39,1.74,.042,.661)
  box('glass',-.862,0,z+.39,.048,1.195,.642)
  for i in range(5):
   box('brass',-.895+i*.094,-.649,z+.39,.037,.052,.653)
   box('lamp',-.736+i*.367,.571,z+.409,.28,.032,.402)
  for k in range(8):
   box('wood',.633,-.506+.141*k,z+.125+k*.091,.394,.159,.052)
  rod('ink',(.426,-.55,z+.32),(.426,.506,z+1.002),.023)
  disc('ink',-.231,-.22,z+.067,.035,.248)
  disc('snow',-.231,-.22,z+.31,.235,.035)
  disc('aqua',-.231,-.22,z+.344,.052,.099)
  for k in range(3):ball('pine',-.23+(k-1)*.05,-.22,z+.454,.052,.054,.084,8)
 group='ROOF'
 box('mist',0,0,1.965,2,1.513,.095)
 for x in [-.868,0,.868]:
  for y in [-.647,.647]:box('steel',x,y,2.249,.044,.044,.536)
  box('steel',x,0,2.525,.053,1.348,.052)
 for y in [-.647,.647]:box('steel',0,y,2.525,1.8,.05,.06)
 group='GROUND'
 for x in [-.79,-.37,.05]:
  disc('orange',x,-.963,.388,.115,.24,.021,12)
  disc('snow',x,-.963,.482,.083,.047,.062,12)
 for k in range(3):box('mist',.69,-.951,.415+k*.067,.47,.257,.056)

for name,make in [('terminal',terminal),('phone',phone),('studio',studio)]:
 begin()
 group='DIAL'
 lathe('ink',0,0,[(.018,1.42),(.056,1.535),(.118,1.555),(.226,1.545),(.261,1.465)],64)
 disc('gold',0,0,.26,1.465,.032,n=64)
 lathe('slate',0,0,[(.292,1.466),(.341,1.453),(.383,1.391)],64)
 for j in range(48):
  a=2*pi*j/48
  box('brass',1.551*cos(a),1.551*sin(a),.151,.014,.023,.071,a)
 make()
 finish(name)
