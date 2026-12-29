import bpy,json,os
bpy.ops.wm.read_factory_settings(use_empty=True)
out={}
def part(x,y,z,w,h,d,col,rad=.018):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    o=bpy.context.object
    o.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    m=o.modifiers.new('Rounded edges','BEVEL')
    m.width=min(rad,min(w,h,d)*.38)
    m.segments=2
    mat=bpy.data.materials.new(col)
    mat.diffuse_color=tuple((int(col[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    o.data.materials.append(mat)
    obj=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh=obj.to_mesh()
    mesh.calc_loop_triangles()
    arr=out.setdefault(col,[])
    for t in mesh.loop_triangles:
        for j in t.vertices:
            p=obj.matrix_world@mesh.vertices[j].co
            arr.extend(round(v,4) for v in (p.x,p.z,-p.y))
    obj.to_mesh_clear()
steel='30414b'
for side in [-.74,.74]:
    for z in [-.19,.19]:part(side,.22,z,.072,.44,.072,steel)
    part(side,.406,0,.08,.066,.56,steel)
    part(side,.65,.226,.066,.59,.063,steel)
    part(side,.565,-.15,.055,.26,.055,steel)
    part(side,.69,0,.065,.052,.42,steel)
for i in range(5):part(0,.47,-.23+i*.099,1.78,.065,.09,'b57442' if i%2 else 'ce9256')
for i in range(3):part(0,.645+i*.119,.178,1.78,.107,.058,'bc7948')
part(1.48,.44,0,.58,.88,.48,steel,.06)
part(1.48,.92,0,.62,.09,.53,'72828a')
for i,col in enumerate(['357288','548567']):
    x=1.34+i*.28
    part(x,.43,-.244,.26,.73,.022,col)
    part(x,.68,-.26,.207,.123,.022,'101920')
    part(x,.48,-.26,.12,.035,.012,'ecede3')
with open('street.json','w') as f:json.dump(out,f,separators=(',',':'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('街景.blend'))
