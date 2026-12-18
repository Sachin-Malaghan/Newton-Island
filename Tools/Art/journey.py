"""Newton Island: individual miniature sets for the 32 new stops. See SETUP.md."""
import json
import math
import os
import sys
from pathlib import Path
import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_sprites as kit
from build_sprites import (cube, cone, sphere, torus, tube, material, cyl,
    CREAM as ivory, TEAL as teal, HONEY as brass, CORAL as red, BLACK as ink,
    JADE as pine, MINT as lime, WOOD_PLANK as wood, BARK as cocoa, YELLOW as sun,
    WHITE as snow, PETAL as pink)

pi = math.pi
blue = material('Denim','#265593')
night = material('Hull','#2b304b')
ice = material('Glacier','#66deff',.27,.3)
mint = material('Sea glass','#35dad0')
violet = material('Plum','#74459c')
clay = material('Terracotta','#bb5544')
rose = material('Rose','#de3470')
wheat = material('Straw','#ffc354')
spruce = material('Spruce','#145361')
glass = material('Reflection','#a6f4fc',.16,.5)


def block(x,z,w,h,m,d=.6,y=0,tilt=0,b=.05):
    return cube((x,y,z),(w,d,h),m,min(b,w*.44,h*.44,d*.44),(0,tilt,0))


def puff(x,z,r,m,y=0,h=1,d=1):
    return sphere((x,y,z),r,m,(1,d,h))


def drum(x,z,r,h,m,r2=None,y=0):
    return cone((x,y,z),r,r if r2 is None else r2,h,m,.018)


def disc(x,z,r,m,y=-.4,d=.12):
    return cyl((x,y,z),r,d,m,(pi/2,0,0))


def hoop(x,z,r,t,m,y=-.4):
    return torus((x,y,z),r,t,m,(pi/2,0,0))


def rod(x,z,u,v,t,m,y=0):
    tube([(x,y,z),(u,y,v)],t,m)


def window(x,z,y,w=.31,h=.45,m=blue):
    block(x,z,w+.09,h+.09,ivory,.08,y)
    block(x,z,w,h,m,.08,y-.05)
    block(x,z,w,.04,ivory,.05,y-.1)
    block(x,z,.04,h,ivory,.05,y-.1)


def blades(x,z,r,n,m,y,ends=False):
    for j in range(n):
        a=2*pi*j/n+.42
        u,v=math.sin(a)*r,math.cos(a)*r
        rod(x,z,x+u,z+v,.038,wood,y)
        if ends:
            puff(x+u,z+v,.126,[sun,m,ivory][j%3],y)
        else:
            block(x+.7*u,z+.7*v,.20,.62*r,m,.1,y-.03,a)
    disc(x,z,.17,brass,y-.1)


def mill():
    drum(0,.86,.65,1.72,ivory,.39)
    drum(0,1.92,.6,.66,red,.035)
    drum(0,.15,.69,.23,clay)
    block(0,.36,.37,.66,teal,.12,-.58)
    for j in [-1,1]:
        window(j*.29,.91,-.44,.16,.25)
    blades(0,1.57,1.07,4,wheat,-.65)


def florists():
    block(0,.56,1.85,1.12,mint,1.1)
    block(0,1.25,2.05,.34,rose,1.34,b=.14)
    window(-.39,.61,-.55,.68,.65)
    block(.48,.44,.47,.87,ivory,.09,-.56)
    for i in range(9):
        puff((i-4)*.224,1.09,.13,ivory if i%2 else pink,-.67)
    for j in range(8):
        a=pi*j/4
        puff(.31*math.sin(a),1.83+.31*math.cos(a),.19,snow)
    puff(0,1.83,.25,sun,-.13)


def bridge():
    for x in [-.87,.87]:
        block(x,.65,.22,1.3,red)
        drum(x,1.36,.19,.17,brass,.08)
    for i in range(13):
        x=(i-6)*.197
        block(x,.53-.21*x*x,.205,.19,wood,.94,0,.38*x)
        block(x,.79-.21*x*x,.075,.57,clay,.075,-.41)
    for y in [-.42,.42]:
        tube([(i*.1,y,1.1-.0021*i*i) for i in range(-12,13)],.064,red)


def depot():
    block(0,.59,2.1,1.18,wheat,1)
    for i in [-1,0,1]:
        window(i*.65,.56,-.5,.4,.78,teal)
    block(0,1.25,2.42,.21,teal,1.3)
    for j in [-1,1]:
        block(j*.6,1.53,1.27,.17,spruce,1.27,0,j*.33)
    disc(0,1.56,.34,brass,-.65)
    disc(0,1.56,.275,ivory,-.72)
    rod(0,1.77,0,1.55,.026,cocoa,-.8)
    rod(0,1.55,.14,1.5,.023,cocoa,-.8)


def beacon():
    for i in range(5):
        drum(0,.19+.38*i,.52-.05*i,.39,ivory if i%2 else red,.47-.05*i)
    drum(0,1.9,.5,.12,night)
    drum(0,2.18,.29,.5,sun)
    for x in [-.25,0,.25]:
        block(x,2.19,.04,.54,night,.04,-.22)
    drum(0,2.59,.45,.36,red,.05)
    puff(0,2.81,.07,brass)
    block(0,.31,.29,.55,night,.12,-.5)


def locomotive():
    block(0,.45,2.26,.33,red,.9)
    block(-.68,1.04,.88,1.13,teal,.94)
    window(-.68,1.14,-.47,.47,.51)
    block(-.68,1.69,1.08,.18,night,1.13)
    cyl((.39,0,.94),.38,1.26,teal,(0,pi/2,0))
    drum(.73,1.44,.125,.48,night,.22)
    drum(.73,1.7,.25,.11,brass)
    puff(1.04,1.01,.16,sun)
    for x,r in [(-.68,.36),(.13,.27),(.8,.27)]:
        disc(x,r,r,night,-.51)
        hoop(x,r,r*.68,.04,red,-.6)
        disc(x,r,r*.29,brass,-.61)
    rod(-.68,.36,.8,.27,.045,ivory,-.71)


def plane():
    puff(0,.78,1.12,sun,h=.31,d=.32)
    for z in [.69,1.42]:
        block(.15,z,.7,.1,red,2.25,b=.04)
    for x in [-.1,.38]:
        for y in [-.82,.82]:
            rod(x,.71,x,1.44,.034,night,y)
    puff(-.91,1,.24,red,h=1.5,d=.26)
    block(-.86,.89,.42,.08,red,1)
    block(1.11,.79,.12,1.32,night,.13,0,.27)
    puff(1.12,.8,.16,ivory)
    rod(.15,.68,.29,.21,.051,night)
    disc(.29,.22,.21,night)
    disc(.29,.22,.11,ivory,-.48)


def wagon():
    for i in range(3):
        block(0,.52+i*.17,2.03,.16,wood,.95)
    for x in [-.65,.65]:
        hoop(x,.39,.34,.075,cocoa,-.51)
        blades(x,.39,.3,6,brass,-.54)
    for x,z in [(-.48,1.37),(.48,1.37),(0,2.11)]:
        disc(x,z,.47,wheat,0,.92)
        for r in [.21,.38]:
            hoop(x,z,r,.026,brass,-.47)


def cactus():
    for x,z,r in [(0,1.09,.24),(-.65,1.33,.16),(.57,.98,.18)]:
        if x:
            rod(0,z-.31,x,z-.31,r,pine)
        block(x,z,2*r,.84 if x else 2.18,pine,r*1.8,b=.18)
        for i in [-1,0,1]:
            block(x+i*r*.45,z,.028,.59 if x else 1.83,lime,.05,-r*.9)
        for i in [-1,0,1]:
            puff(x+i*.091,z+(.47 if x else 1.12)+.07*(1-abs(i)),.093,pink if i else rose,h=1.4)


def clock():
    block(0,1.08,1.13,2.14,clay,1)
    for z in [.18,.91,2.13]:
        block(0,z,1.27,.15,wheat,1.11)
    window(0,.55,-.5,.29,.51)
    drum(0,2.52,.8,.73,teal,.045)
    disc(0,1.57,.49,brass,-.56)
    disc(0,1.57,.4,ivory,-.63)
    for j in range(12):
        a=j*pi/6
        disc(.34*math.sin(a),1.57+.34*math.cos(a),.026,night,-.716,.02)
    rod(0,1.57,-.2,1.76,.033,teal,-.72)
    rod(0,1.57,.24,1.73,.029,teal,-.72)
    puff(0,2.96,.1,brass)


def firs():
    for x,s,y in [(-.64,.69,.4),(.57,.78,.46),(0,1,0)]:
        drum(x,.34,.13,.66,cocoa,y=y)
        for i in range(3):
            for j,m in enumerate([spruce,snow]):
                drum(x,s*(.98+.54*i+.13*j),s*(.78-.12*i-.07*j),s*1.13,m,.02,y)


def igloo():
    drum(0,.51,.98,1.02,ice,.53)
    for i in range(4):
        r=1.03-i*i*.039
        for j in range(12):
            a=(j+i*.5)*pi/6
            o=block(r*math.sin(a),.134+.256*i,.52*r,.245,snow,.23,-r*math.cos(a))
            o.rotation_euler.z=a
    puff(0,1.03,.52,snow,h=.31)
    block(0,.35,.98,.77,glass,.83,-1,b=.28)
    block(0,.26,.63,.54,blue,.17,-1.39,b=.14)


def mushroom():
    for x,s,y in [(0,1,0),(-.94,.49,-.43),(.9,.61,-.37)]:
        drum(x,s*.64,.46*s,1.28*s,ivory,.31*s,y)
        puff(x,1.3*s,s,ivory,y,.15)
        puff(x,1.51*s,s,red if x==0 else rose,y,.61)
        for i in [-1,0,1]:
            puff(x+i*.57*s,s*(1.91-.19*abs(i)),.147*s,ivory,y-.67*s,.81)
    block(0,.42,.48,.83,teal,.11,-.414,b=.055)
    disc(.1,.39,.05,sun,-.5)


def cabin():
    for i in range(6):
        block(0,.12+i*.2,1.79,.208,wood,1.02,b=.092)
    for i in [-1,1]:
        block(i*.52,1.52,1.33,.18,clay,1.39,0,i*.61)
    block(.56,1.79,.27,.87,cocoa,.31)
    window(-.45,.67,-.54,.43,.44,sun)
    block(.33,.47,.56,.94,pine,.11,-.54)
    disc(.49,.51,.058,brass,-.65)


def hive():
    for i in range(7):
        drum(0,.147+.271*i,.97-.058*(i-2)**2,.31,wheat if i%2 else sun)
    disc(0,.74,.29,brass,-.92)
    disc(0,.74,.22,cocoa,-1)
    for x,z in [(-.82,1.94),(.9,1.45)]:
        puff(x,z,.2,brass,-.53,.61)
        for u in [-.07,.06]:
            puff(x+u,z,.044,night,-.61,2.6)
            puff(x+u,z+.138,.097,snow,-.51,1.3)


def crystals():
    for x,s,a,m in [(-.6,1.54,-.37,blue),(.58,1.85,.41,mint),(0,2.53,-.09,ice),(-.25,.97,-.34,violet)]:
        bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=.39,radius2=.27,depth=s,location=(x,0,s*.45))
        obj=bpy.context.object
        obj.data.materials.append(m)
        bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=.27,radius2=0,depth=.48,location=(x,0,s*.95+.24))
        tip=bpy.context.object
        tip.data.materials.append(glass)
        for o in [obj,tip]:
            z=o.location.z
            o.location=(x+(z-s*.45)*math.sin(a),-.4 if s<1 else 0,z*math.cos(a))
            o.rotation_euler.y=a


def lumber():
    for i in range(3):
        for j in range(3-i):
            x=(j-1+i*.5)*.81
            z=.41+i*.69
            disc(x,z,.411,cocoa,0,1.36)
            disc(x,z,.34,wheat,-.68,.05)
            for r in [.13,.24]:
                hoop(x,z,r,.014,wood,-.717)
    for x in [-1.27,1.27]:
        block(x,.61,.16,1.22,wood,.2,-.42)


def magnet():
    hoop(0,1.31,.73,.233,red,0)
    # A solid plinth supports an open, horseshoe-shaped electromagnet.
    block(0,.44,2.27,.88,night,1.02)
    for x in [-.72,.72]:
        block(x,.88,.485,.97,red,.51)
        block(x,.81,.51,.34,glass,.58)
        for j in range(3):
            block(x,1.04+.09*j,.54,.055,brass,.56)
    for i in range(5):
        block((i-2)*.33,.32,.19,.29,mint,.13,-.53,.31)


def frog():
    puff(0,.65,1,lime,h=.68)
    puff(0,.46,.73,ivory,-.51,.61,.7)
    for x in [-.54,.54]:
        puff(x,1.21,.42,lime)
        puff(x,1.28,.32,snow,-.21)
        puff(x,1.29,.185,ink,-.43)
        puff(x-.045,1.38,.071,snow,-.58)
        puff(x*1.48,.16,.39,pine,-.33,.39)
        puff(x*1.29,.84,.125,pink,-.72,.52)
    tube([(-.25,-.96,.86),(0,-1,.79),(.25,-.96,.86)],.035,ink)


def acorn():
    puff(0,1,.86,wood,h=1.15)
    puff(0,1.65,1,cocoa,h=.56)
    drum(0,1.5,1,.15,wheat)
    rod(0,2.06,.21,2.55,.088,cocoa)
    puff(.45,2.36,.34,lime,h=.47,d=.4)
    window(0,.91,-.83,.47,.5,teal)


def festival():
    for x,z,r in [(-.79,.67,.45),(.79,.67,.45),(0,1.19,.69)]:
        disc(x,z,r,red,0,.81)
        disc(x,z,r*.92,ivory,-.41)
        hoop(x,z,r*.92,.045,brass,-.5)
        disc(x,z,.26*r,rose,-.51)
        for j in [-1,1]:
            block(x+j*r*.53,.25,.1,.53,wood,.35)
    for j in [-1,1]:
        rod(j*.21,1.22,-j*.56,2.18,.046,cocoa,-.66)
        puff(-j*.56,2.18,.11,brass,-.66)


def kite():
    for i,m in enumerate([red,ivory,mint,sun]):
        a=i*pi/2
        block(.5*math.sin(a),1.75+.5*math.cos(a),.701,.701,m,.13,0,pi/4)
    for i in [-1,1]:
        rod(i*.99,1.75,0,2.74,.03,wood)
        rod(i*.99,1.75,0,.76,.03,wood)
    tube([(0,0,.79),(.28,0,.45),(.09,0,.05)],.03,teal)
    for j in [-1,1]:
        block(.24+j*.12,.43,.22,.14,rose,.08,0,-j*.41)


def wheel():
    for x in [-.68,.68]:
        rod(x,0,0,1.18,.11,cocoa)
    hoop(0,1.17,1,.115,wood,-.11)
    blades(0,1.17,1,10,teal,-.13)
    for j in range(10):
        a=pi*j/5+.42
        block(1.06*math.sin(a),1.17+1.06*math.cos(a),.42,.14,wood,.6,-.1,a)


def boat():
    block(0,.23,2.21,.45,teal,.94,b=.17)
    block(0,.39,2.31,.1,red,1.01)
    rod(-.11,.43,-.11,2.55,.044,wood)
    for j in range(9):
        w=.95-j*.1
        block(-.03+w/2,.63+j*.21,w,.217,ivory if j%3 else red,.15)
        if j<7:
            block(-.19-w*.46,.63+j*.21,w*.92,.216,wheat,.136)
    for x in [-.65,0,.65]:
        disc(x,.22,.09,ivory,-.46)


def observatory():
    drum(0,.53,.87,1.06,ivory)
    puff(0,1.09,.91,blue)
    drum(0,1.08,.94,.16,brass)
    for i in [-1,0,1]:
        window(.48*i,.6,-.87+.14*abs(i),.23,.42,teal)
    for x,z,r,h,m in [(.57,1.91,.21,1.39,brass),(1.04,2.38,.27,.24,teal)]:
        cyl((x,0,z),r,h,m,(0,.785,0))


def lily():
    puff(0,.18,1.19,pine,h=.17)
    for i in range(10):
        a=pi*i/5
        o=puff(.54*math.cos(a),.56,.246,pink if i%2 else rose,.54*math.sin(a),2.7)
        o.rotation_euler=(0,.94,a)
    puff(0,.72,.44,sun,h=.75)


def pump():
    drum(-.32,.67,.47,1.34,teal)
    for z in [.18,1.28]:
        drum(-.32,z,.56,.19,brass)
    tube([(-.34,0,1.31),(-.34,0,1.68),(.58,0,1.68),(.79,0,1.43),(.79,0,.99)],.155,teal)
    drum(.79,1,.23,.13,brass)
    disc(-.32,.87,.31,red,-.49)
    disc(-.32,.87,.24,ivory,-.58)
    rod(-.32,.84,-.17,.97,.029,night,-.69)
    for i in range(3):
        puff(.79,.19+i*.28,.099,ice,h=1.38)


def aqueduct():
    for x in [-1,0,1]:
        block(x,.61,.35,1.22,clay,.75)
        block(x,.11,.49,.22,wheat,.83)
    for i in [-1,1]:
        for j in range(9):
            a=(j-4)*pi/9
            block(i*.5+.49*math.sin(a),1.16+.49*math.cos(a),.226,.34,wood if j!=4 else wheat,.82,0,a)
    block(0,1.86,2.48,.23,clay,.91)
    block(0,2.01,2.46,.09,ice,.74)


def gondola():
    for x in [-.92,.92]:
        block(x,1.19,.111,2.38,night,.21)
        disc(x,2.33,.17,brass)
    rod(-1.25,2.33,1.25,2.33,.043,ink,-.56)
    rod(0,2.33,0,1.78,.067,night,-.55)
    block(0,1.15,1.44,1.24,red,1,-.51,b=.21)
    block(0,1.35,1.44,.61,blue,1.02,-.51,b=.15)
    window(0,1.35,-1,.54,.43,ice)
    block(0,1.83,1.49,.14,ivory,1.05,-.51)


def pagoda():
    for j in range(3):
        s=1-j*.19
        block(0,.31+j*.76,s*1.49,.62,red,s)
        window(0,.34+j*.76,-s*.5,.4,.32,wheat)
        for i in [-1,1]:
            block(i*.56*s,.67+j*.76,1.22*s,.17,spruce,1.31*s,0,i*.32)
            puff(i*1.13*s,.55+j*.76,.081,brass)
    drum(0,2.54,.12,.56,brass,.016)


def ferris():
    for x in [-.82,.82]:
        rod(x,0,0,1.39,.085,teal)
    hoop(0,1.39,1.09,.055,red,0)
    blades(0,1.39,1.09,10,teal,-.1,True)
    for j in range(10):
        a=pi*j/5+.42
        block(1.09*math.sin(a),1.24+1.09*math.cos(a),.38,.245,[teal,sun,red][j%3],.34,-.14,b=.1)


def palace():
    block(0,.63,2.31,1.26,ivory,1.1)
    for x,h in [(-.88,1.43),(.88,1.43),(0,2.1)]:
        drum(x,h/2,.42,h,wheat,y=.38 if x==0 else 0)
        drum(x,h+.41,.55,.96,blue,.02,y=.38 if x==0 else 0)
        puff(x,h+.95,.089,brass)
        window(x,h-.31,-.4,.181,.34)
    block(0,.53,.69,1.03,teal,.21,-.53,b=.1)


def trolley():
    block(0,.43,1.29,.42,teal,.62,b=.12)
    block(0,.64,1.38,.12,brass,.7)
    for x in [-.43,.43]:
        disc(x,.219,.21,night,-.32)
        disc(x,.219,.132,ivory,-.4)
        disc(x,.219,.066,brass,-.45)


def trampoline():
    for i in range(3):
        torus((0,0,.09+i*.09),.43,.053,brass)
    block(0,.39,1.65,.24,red,.68,b=.115)
    for j in [-1,1]:
        block(j*.61,.393,.137,.25,ivory,.69)


def target():
    drum(0,.09,.65,.18,night)
    drum(0,.205,.59,.11,brass)
    drum(0,.29,.49,.11,mint)


def fir():
    drum(0,.36,.13,.72,cocoa)
    for j,m in enumerate([spruce,pine,lime]):
        drum(0,.97+.52*j,.74-.12*j,1.18,m,.008)


worlds = [[mill,florists,bridge,depot,beacon,locomotive,plane,wagon,cactus,clock],
          [firs,igloo,mushroom,cabin,hive,crystals,lumber,magnet,frog,acorn],
          [festival,kite],
          [wheel,boat,observatory,lily,pump,aqueduct,gondola,pagoda,ferris,palace]]
models = {f'newton.w{w}.{(5,9)[i] if w==3 else i+1:02}':fn
          for w,group in enumerate(worlds,1) for i,fn in enumerate(group)}
environments = json.loads(Path(__file__).with_name('biomes.json').read_text())
assert set(models) == set(environments), 'Every stage needs one environment.'
models.update(trolley=trolley,trampoline=trampoline,target=target,fir=fir)
kit.sc.cycles.samples=18
kit.sc.render.threads_mode='FIXED'
kit.sc.render.threads=5
if os.getenv('JOURNEY_BLEND'):
    # One editable parent per level, arranged on a 6x6 display board.
    for i,(name,build) in enumerate(models.items()):
        before=set(kit.sc.objects)
        build()
        group=bpy.data.objects.new(name+' '+build.__name__,None)
        kit.sc.collection.objects.link(group)
        for o in set(kit.sc.objects)-before-{group}:
            o.parent=group
        group.location=((i%6-2.5)*3.45,0,(2.5-i//6)*3.45)
    kit.cam.location=kit.Vector((0,0,1.35))+kit.BACK*kit.DIST
    kit.cam_d.ortho_scale=21
    kit.sc.render.resolution_x=2100
    kit.sc.render.resolution_y=2000
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.environ['JOURNEY_BLEND']),compress=True)
else:
    manifest=Path(kit.OUT)/'journey.json'
    data=json.loads(manifest.read_text()) if manifest.exists() else {}
    for name,build in models.items():
        if kit.ONLY and name not in kit.ONLY:
            continue
        print('Baking',name,flush=True)
        info,_=kit.render_asset(name,166,build,None)
        data[name]={**info,'model':build.__name__}
        if name in environments:
            colors = environments[name].copy()
            data[name].update(biome=colors.pop('name'), environment=colors)
    manifest.write_text(json.dumps(data,indent=2)+'\n')
    Path(kit.TMP).unlink(missing_ok=True)
