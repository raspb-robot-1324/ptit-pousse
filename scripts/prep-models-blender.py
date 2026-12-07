import bpy, bmesh, math, sys
from mathutils import Matrix
D="/Users/wuyuchen/Downloads/"
OUT=sys.argv[sys.argv.index("--")+1]
SEAT=7.8  # pot shoulder (z18.8) on reservoir rim (z26.6)
bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(f):
    bpy.ops.wm.stl_import(filepath=D+f); return bpy.context.selected_objects[0]
def simplify(o, angle):
    bpy.context.view_layer.objects.active=o
    m=o.modifiers.new("d","DECIMATE"); m.decimate_type='DISSOLVE'; m.angle_limit=math.radians(angle)
    bpy.ops.object.modifier_apply(modifier="d")
    t=o.modifiers.new("t","TRIANGULATE"); bpy.ops.object.modifier_apply(modifier="t")
    tgt=TARGET.get(o.name.split('.')[0]+'',None)
    n=len(o.data.polygons)
    if tgt and n>tgt:
        c=o.modifiers.new("c","DECIMATE"); c.decimate_type='COLLAPSE'; c.ratio=tgt/n; c.use_collapse_triangulate=True
        bpy.ops.object.modifier_apply(modifier="c")
def export(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active
    o.data.transform(Matrix.Scale(0.001,4)); 
    bpy.ops.wm.stl_export(filepath=OUT+"/"+name, export_selected_objects=True, ascii_format=False, apply_modifiers=True)
    print("OUT",name,len(o.data.polygons))
    bpy.ops.object.delete()
TARGET={"PP_B6_reservoir":10000,"PP_B7_pot":24000,"PP_B8_pot":24000}
ANG=float(sys.argv[-1])
r=imp("PP_B6_reservoir.stl"); simplify(r,ANG); export([r],"pp-reservoir-b6.stl")
p=imp("PP_B7_pot.stl"); p.data.transform(Matrix.Translation((0,0,SEAT))); simplify(p,ANG); export([p],"pp-pot-b7.stl")
p=imp("PP_B8_pot.stl"); p.data.transform(Matrix.Translation((0,0,SEAT)))
f=imp("PP_B8_faceplate.stl")
# print frame -> pot frame: u=67.45-zp, v=yp-31.8, z=xp+23 ; world x=-u, y=-v
M=Matrix(((0,0,1,-67.45),(0,-1,0,31.8),(1,0,0,23+SEAT),(0,0,0,1)))
f.data.transform(M)
simplify(p,ANG); simplify(f,ANG)
export([p,f],"pp-pot-b8-lipo.stl")
