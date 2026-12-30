import bpy,json,math,pathlib
from mathutils import Matrix,Vector
base=pathlib.Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
rows=[]
palette={'第一教学楼':('#ad674e','#ffecd1'),'第一食堂':('#30706c','#e4ebe3'),'联合图书馆':('#5a7485','#f0e1c8')}
mats={}
for b in json.loads((base/'jd.json').read_text('utf8'))['buildings']:
 name=b.get('name')
 if name not in palette: continue
 accent,stone=palette[name]
 p=b['g'][0];h=float(b['t']['height']);levels=int(b['t']['building:levels'])
 edges=list(zip(p,p[1:]+p[:1]))
 sign=1 if sum(x*v-z*u for ((x,z),(u,v)) in edges)>0 else -1
 col=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(col)
 verts=[];faces=[];colors=[]
 def box(t,y,out,w,H,d,color):
  center=(x+dx*t+sign*dz*out,-z-dz*t+sign*dx*out,y)
  m=Matrix.Translation(center)@Matrix.Rotation(-angle,4,'Z')@Matrix.Diagonal((w,d,H,1))
  a=len(verts)
  for k in range(8):
   verts.append(tuple(m@Vector([.5 if k&(1<<j) else -.5 for j in range(3)])))
  for f in [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]:
   faces.append(tuple(a+i for i in f));colors.append(color)
  rows.append([round(m.translation.x,4),round(m.translation.z,4),round(-m.translation.y,4),w,H,d,color,angle])
 for (x,z),(u,v) in edges:
  L=math.hypot(u-x,v-z)
  if L<2:continue
  dx,dz=(u-x)/L,(v-z)/L;angle=math.atan2(dz,dx)
  box(L/2,h+.22,0,L,.46,.42,stone);box(L/2,h+.49,0,L+.12,.1,.58,accent)
  for j in range(1,levels):
   box(L/2,h*j/levels,.13,L,.18,.36,stone)
  spans=max(1,round(L/(3.8 if name=='联合图书馆' else 6.3)))
  for k in range(spans+1):
   t=k*L/spans
   box(t,h*.5+.08,.15,.29,h,.38,stone)
   if name=='联合图书馆':
    box(t,h*.54,.42,.105,h*.91,.52,accent)
   elif name=='第一教学楼':
    box(t,h*.54,.37,.18,h*.87,.1,accent)
   if k<spans and name=='第一食堂':
    box(t+L/spans/2,3.35,.58,L/spans,.16,1.28,accent)
    for j in range(3):box(t+L/spans/2,3.55+.17*j,.41,L/spans-.24,.072,.16,stone)
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 obj=bpy.data.objects.new(name,mesh);col.objects.link(obj)
 for color in [accent,stone]:
  mat=bpy.data.materials.new(color);mat.diffuse_color=[(int(color[i:i+2],16)/255)**2.2 for i in (1,3,5)]+[1]
  mesh.materials.append(mat)
 for f,c in zip(mesh.polygons,colors):f.material_index=int(c==stone)
 bevel=obj.modifiers.new('Edge finish','BEVEL');bevel.width=.018;bevel.segments=2
(base/'landmarks.json').write_text(json.dumps(rows,separators=(',',':')))
bpy.ops.wm.save_as_mainfile(filepath=str(base/'地标立面.blend'))
print('Facade pieces',len(rows))
