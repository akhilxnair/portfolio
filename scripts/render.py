import bpy as b
from pathlib import Path
from mathutils import Vector
out=Path(__file__).resolve().parents[1]/'assets-source'
for name in ['terminal','phone','studio','night','day']:
 city=name in ('night','day')
 b.ops.wm.open_mainfile(filepath=str(out/(('city' if city else name)+'.blend')))
 s=b.context.scene
 s.render.engine='CYCLES'
 s.cycles.samples=5 if city else 10
 s.cycles.max_bounces=2
 s.cycles.use_denoising=True
 s.render.threads_mode='FIXED'
 s.render.threads=6
 s.render.film_transparent=True
 s.render.resolution_x=1440 if city else 512
 s.render.resolution_y=1100 if city else 512
 s.render.resolution_percentage=100
 s.world=b.data.worlds.new('Sky')
 s.world.color=(.16,.2,.46) if name=='night' else (.69,.78,1)
 b.ops.object.light_add(type='SUN',location=(2,-6,10))
 b.context.object.rotation_euler=(.57,-.55,-.26)
 b.context.object.data.energy=.85 if name=='night' else 3.1
 b.ops.object.camera_add(location=(0,-23,8.7) if city else (2.6,-8,3.9))
 cam=s.camera=b.context.object
 cam.rotation_euler=(Vector((0,0,2.1 if city else 1.34))-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.lens=37 if city else 83
 s.render.filepath=str(out/(name+'.png'))
 b.ops.render.render(write_still=True)
