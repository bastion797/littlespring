"""Alternate (front / close-up) views for exercises that read poorly from the side.
Uses the same 2D rig and palette as render_workouts.py."""
import math,sys
from pathlib import Path
from PIL import Image
from render_workouts import *

OUT=Path(__file__).resolve().parent/'front';OUT.mkdir(exist_ok=True)
CX=256

def front_head(c,head,look=0):
    c.ellipse((head[0]-18,head[1]-21,head[0]+18,head[1]+21),SKIN)
    c.ellipse((head[0]-19,head[1]-24,head[0]+19,head[1]-6),INK)
    c.circle(add(head,(-7+look,1)),1.8,INK);c.circle(add(head,(7+look,1)),1.8,INK)
    c.capsule(add(head,(-3+look,11)),add(head,(3+look,11)),2,'#b9775a')

def front_torso(c,sl,sr,hl,hr):
    c.poly([sl,sr,hr,hl],BLUE);c.circle(sl,13,BLUE);c.circle(sr,13,BLUE)
    c.capsule(hl,hr,18,BLUE)

def front_arm(c,sh,el,wr,far=False):
    sk=FARSKIN if far else SKIN
    c.capsule(sh,el,17,sk);c.capsule(el,wr,14,sk);c.capsule(sh,mix(sh,el,.35),24,DARK if far else BLUE);c.circle(wr,8,sk)

def seated_legs_front(c,hy=330):
    for d in [-1,1]:
        hp=(CX+d*18,hy);k=(CX+d*30,hy+22);a=(CX+d*34,424)
        c.capsule(k,a,19,SKIN);c.capsule(hp,k,30,BLUE);c.capsule(add(a,(-10,6)),add(a,(10,6)),15,INK)

def standing_legs_front(c,hy=318,spread=40):
    for d in [-1,1]:
        hp=(CX+d*15,hy);a=(CX+d*spread,424);k=mix(hp,a,.5)
        c.capsule(hp,k,25,SKIN);c.capsule(k,a,20,SKIN);c.capsule(hp,mix(hp,k,.6),29,BLUE);c.capsule(add(a,(-10,6)),add(a,(10,6)),15,INK)

def bench_front(c,y=336):
    for d in [-1,1]:c.capsule((CX+d*64,y+10),(CX+d*66,436),9,METAL);c.capsule((CX+d*80,436),(CX+d*52,436),7,METAL)
    c.rect((CX-82,y,CX+82,y+16),PAD,7)

def seated_upper(c,sw=36,sy=212,hy=322,look=0,shift=0):
    sl=(CX-sw+shift,sy);sr=(CX+sw+shift,sy);hl=(CX-20,hy);hr=(CX+20,hy)
    c.capsule((CX+shift*.6,sy-6),(CX+shift*.6,sy-30),17,SKIN);front_torso(c,sl,sr,hl,hr);front_head(c,(CX+shift*.8,sy-46),look)
    return sl,sr

def draw_front(name,t):
    c=Canvas();c.floor();q=ease(t);cyc=2*math.pi*t
    if name in ['seated-lateral-raise','seated-dumbbell-shoulder-press','seated-dumbbell-curl','seated-hammer-curl']:
        if name=='seated-dumbbell-shoulder-press':c.rect((CX-46,150,CX+46,330),PAD,10)
        bench_front(c);seated_legs_front(c);sl,sr=seated_upper(c)
        for d,sh in [(-1,sl),(1,sr)]:
            if name=='seated-lateral-raise':
                ang=90-d*82*q;el=polar(sh,56,ang);wr=polar(el,51,ang-d*6);front_arm(c,sh,el,wr);c.dumbbell(wr,90,.8)
            elif name=='seated-dumbbell-shoulder-press':
                wr=mix(add(sh,(d*44,-50)),add(sh,(d*12,-112)),q);el=ik(sh,wr,57,54,-d);front_arm(c,sh,el,wr);c.dumbbell(add(wr,(0,-4)),0,.85)
            else:
                el=add(sh,(d*6,58));th=math.radians(150*q);wr=add(el,(d*4*math.sin(th),52*math.cos(th)))
                front_arm(c,sh,el,wr);c.dumbbell(wr,90 if name=='seated-hammer-curl' else 0,.85)
    elif name=='lat-pulldown':
        c.capsule((CX,60),(CX,140),8,METAL);c.capsule((CX-150,58),(CX+150,58),10,METAL)
        for d in [-1,1]:c.capsule((CX+d*150,58),(CX+d*150,436),12,METAL)
        bench_front(c);seated_legs_front(c);c.rect((CX-70,340,CX+70,356),PAD,7)
        by=92+88*q;c.line([(CX,62),(CX,by)],PAD,3);c.capsule((CX-112,by),(CX+112,by),7,INK)
        sl,sr=seated_upper(c)
        for d,sh in [(-1,sl),(1,sr)]:
            wr=(CX+d*96,by);el=ik(sh,wr,61,60,d);front_arm(c,sh,el,wr)
    elif name=='seated-thoracic-rotation':
        bench_front(c);seated_legs_front(c);rot=math.sin(cyc)
        sw=36*(1-.38*abs(rot));sh=rot*9
        sl,sr=seated_upper(c,sw=sw,look=10*rot,shift=sh)
        # arms crossed over chest; near shoulder drawn larger as it turns toward viewer
        cl=(CX+sh,236)
        front_arm(c,sr,add(cl,(-28,10)),add(sl,(4,22)),far=True)
        front_arm(c,sl,add(cl,(28,22)),add(sr,(-4,34)))
        for k in range(5):
            a=math.radians(200+k*28);r=105
            if (rot>0)==(k<3):pass
        # motion arc above the head
        pts=[(CX+70*math.cos(math.radians(a)),120+18*math.sin(math.radians(a))) for a in range(200,341,10)]
        c.line(pts,'#c7d3ea',4);tip=pts[-1] if rot>=0 else pts[0];c.circle(tip,6,'#c7d3ea')
    elif name in ['chest-supported-rear-delt-fly','incline-y-raise']:
        c.rect((CX-48,190,CX+48,330),PAD,12);c.capsule((CX,330),(CX,420),9,METAL);c.capsule((CX-90,428),(CX+90,428),8,METAL)
        standing_legs_front(c,318,58)
        sl=(CX-36,262);sr=(CX+36,262);front_torso(c,sl,sr,(CX-20,316),(CX+20,316))
        c.capsule((CX,256),(CX,234),17,SKIN);front_head(c,(CX,220))
        for d,sh in [(-1,sl),(1,sr)]:
            if name=='chest-supported-rear-delt-fly':
                ang=90-d*80*q;el=polar(sh,54,ang);wr=polar(el,50,ang-d*8)
            else:
                ang=90-d*148*q;el=polar(sh,54,ang);wr=polar(el,50,ang)
            front_arm(c,sh,el,wr);c.dumbbell(wr,0 if name=='incline-y-raise' and q>.5 else 90,.75)
    elif name=='side-plank-knees':
        c.mat()
        el=(150,414);s=(168,330);knee=(342,412);hl=mix(s,knee,.6);h=mix((hl[0],404),hl,q)
        foot=(396,402)
        for off in [(0,-5),(0,0)]:
            c.capsule(add(knee,off),add(foot,off),19,FARSKIN if off[1] else SKIN);c.capsule(add(h,off),add(knee,off),26,DARK if off[1] else BLUE)
        n=unit(sub(s,h));p=(-n[1],n[0])
        c.poly([add(s,mul(p,26)),add(s,mul(p,-26)),add(h,mul(p,-18)),add(h,mul(p,18))],BLUE);c.circle(s,26,BLUE);c.circle(h,18,BLUE)
        front_arm(c,s,el,(222,420),far=True)
        head=add(s,mul(n,46));c.capsule(s,add(s,mul(n,22)),17,SKIN);front_head(c,head)
        top=add(s,mul(p,-14));front_arm(c,top,mix(top,h,.45),add(h,(4,-16)))
    elif name=='clamshell':
        c.mat();s=(150,392);h=(262,398);head=(104,382)
        lowk=(318,352);ft=(380,400);topk=(318-10*q,352-78*q)
        c.capsule(h,lowk,26,DARK);c.capsule(lowk,ft,19,FARSKIN)
        p=pose(s,h,[(h,lowk,ft),(h,topk,ft)],[(s,(104,414),(99,376)),(s,(196,416),(236,424))],face=-1,head=head)
        person(c,p)
        # arc showing the knee opening
        pts=[(318+80*math.cos(math.radians(a)),352+80*math.sin(math.radians(a))) for a in range(-115,-75,4)]
        c.line(pts,'#c7d3ea',4)
    elif name=='ankle-circles':
        c=Canvas();c.rect((40,150,300,178),PAD,10);c.capsule((60,178),(60,440),10,METAL)
        knee=(250,170);ank=(330,330);c.capsule((90,160),knee,46,BLUE);c.capsule(knee,ank,40,SKIN)
        ph=2*math.pi*(2*t if t<.5 else 2-2*t)
        toe=add(ank,(74+42*math.cos(ph),8+44*math.sin(ph)))
        trail=[add(ank,(74+42*math.cos(a/24*2*math.pi),8+44*math.sin(a/24*2*math.pi))) for a in range(25)]
        c.line(trail,'#dde5f3',5)
        c.capsule(add(ank,(-6,8)),toe,36,INK);c.capsule(ank,mix(ank,toe,.35),28,'#f3f6fb')
        c.circle(ank,20,SKIN)
    else:raise ValueError(name)
    return c.saveframe()

ALT=['seated-lateral-raise','seated-dumbbell-shoulder-press','seated-dumbbell-curl','seated-hammer-curl','lat-pulldown','seated-thoracic-rotation','chest-supported-rear-delt-fly','incline-y-raise','side-plank-knees','clamshell','ankle-circles']
def render(sel=None):
    for name in ALT:
        if sel and name not in sel:continue
        frames=[draw_front(name,i/FRAMES) for i in range(FRAMES)]
        sample=Image.new('RGB',(512,512*4),'white')
        for j in range(4):sample.paste(frames[j*16],(0,512*j))
        pal=sample.quantize(colors=96,method=Image.Quantize.MEDIANCUT)
        fr=[im.quantize(palette=pal,dither=Image.Dither.NONE) for im in frames]
        fr[0].save(OUT/f'{name}.gif',save_all=True,append_images=fr[1:],duration=DURATION,loop=0,optimize=True,disposal=2)
        print(name,(OUT/f'{name}.gif').stat().st_size//1024,'KiB',flush=True)
if __name__=='__main__':render(set(sys.argv[1:]) or None)
