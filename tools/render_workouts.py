"""Original vector-style exercise animations. Pillow renders an articulated 2D rig.
Run with Python 3 and Pillow. Output includes the 47 prompt-matched GIF filenames.
"""
import math, json, zipfile, html
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parent
SIZE=512
AA=2
FRAMES=64
DURATION=60  # 3.84 seconds, GIF-exact timing
BLUE='#2f5bea'; DARK='#2448bb'; SKIN='#d9a17e'; FARSKIN='#bd8264'
INK='#26364d'; METAL='#aab7c8'; PAD='#536783'; PALE='#edf1f7'

def add(a,b): return (a[0]+b[0],a[1]+b[1])
def sub(a,b): return (a[0]-b[0],a[1]-b[1])
def mul(a,n): return (a[0]*n,a[1]*n)
def mix(a,b,t): return add(mul(a,1-t),mul(b,t))
def unit(a):
    d=math.hypot(*a)
    return mul(a,1/d) if d else (0,-1)
def polar(a,length,angle):
    r=math.radians(angle)
    return add(a,(length*math.cos(r),length*math.sin(r)))
def ik(a,b,l1,l2,side=1):
    v=sub(b,a); raw=math.hypot(*v); d=min(max(raw,.001),l1+l2-.001)
    u=unit(v); x=(l1*l1-l2*l2+d*d)/(2*d)
    h=math.sqrt(max(0,l1*l1-x*x))
    return add(a,add(mul(u,x),mul((-u[1],u[0]),side*h)))
def ease(t): return .5-.5*math.cos(2*math.pi*t)

class Canvas:
    def __init__(self):
        self.im=Image.new('RGB',(SIZE*AA,SIZE*AA),'white'); self.d=ImageDraw.Draw(self.im)
    def p(self,p): return tuple(round(x*AA) for x in p)
    def line(self,pts,color,width):
        self.d.line([self.p(p) for p in pts],fill=color,width=round(width*AA),joint='curve')
    def circle(self,p,r,color):
        x,y=p; self.d.ellipse((round((x-r)*AA),round((y-r)*AA),round((x+r)*AA),round((y+r)*AA)),fill=color)
    def capsule(self,a,b,w,color):
        self.line([a,b],color,w);self.circle(a,w/2,color);self.circle(b,w/2,color)
    def poly(self,p,color): self.d.polygon([self.p(q) for q in p],fill=color)
    def rect(self,box,color,r=0):
        self.d.rounded_rectangle([round(x*AA) for x in box],radius=round(r*AA),fill=color)
    def ellipse(self,box,color): self.d.ellipse([round(x*AA) for x in box],fill=color)
    def floor(self): self.capsule((55,441),(457,441),3,PALE)
    def mat(self,x1=62,x2=450): self.rect((x1,431,x2,440),'#e0e7f2',4)
    def bench(self,x1=155,x2=283,y=348):
        self.capsule((x1+18,y+9),(x1+10,436),9,METAL)
        self.capsule((x2-18,y+9),(x2-10,436),9,METAL)
        self.capsule((x1+1,436),(x1+32,436),7,METAL)
        self.capsule((x2-32,436),(x2-1,436),7,METAL)
        self.rect((x1,y,x2,y+15),PAD,7)
    def incline(self,a,b,base=410):
        self.capsule(mix(a,b,.25),(200,base+20),9,METAL)
        self.capsule(mix(a,b,.75),(350,base+20),9,METAL)
        self.capsule((175,base+20),(375,base+20),8,METAL)
        self.capsule(a,b,21,PAD)
    def wall(self,x=135):
        self.rect((x-12,78,x,439),'#e2e8f1',5)
        self.capsule((x,79),(x,438),3,'#c4cedd')
    def dumbbell(self,p,angle=0,scale=1):
        u=(math.cos(math.radians(angle)),math.sin(math.radians(angle)))
        v=(-u[1],u[0])
        self.capsule(add(p,mul(u,-15*scale)),add(p,mul(u,15*scale)),6*scale,'#8998af')
        for sign in [-1,1]:
            c=add(p,mul(u,sign*15*scale))
            self.capsule(add(c,mul(v,-10*scale)),add(c,mul(v,10*scale)),10*scale,INK)
    def saveframe(self): return self.im.resize((SIZE,SIZE),Image.Resampling.LANCZOS)

def pose(s,h,legs,arms,face=1,front=False,head=None):
    return dict(s=s,h=h,legs=legs,arms=arms,face=face,front=front,head=head,weights=[])

def person(c,p):
    s,h=p['s'],p['h']; axis=unit(sub(s,h)); n=(-axis[1],axis[0]); front=p['front']
    width=(25 if front else 18)+p.get('breath',0)
    def limb_leg(leg,far):
        hip,knee,ankle,*rest=leg
        skin=FARSKIN if far else SKIN; blue=DARK if far else BLUE
        c.capsule(hip,knee,25,skin);c.capsule(knee,ankle,19,skin)
        c.capsule(hip,mix(hip,knee,.56),29,blue)
        foot=rest[0] if rest else add(ankle,(20*p['face'],7))
        c.capsule(mix(ankle,foot,.05),mix(ankle,foot,.3),17,'#f3f6fb')
        c.capsule(add(ankle,(-3,7)),foot,15,INK)
    def limb_arm(arm,far):
        sh,el,wr=arm
        skin=FARSKIN if far else SKIN
        c.capsule(sh,el,17,skin);c.capsule(el,wr,14,skin)
        c.capsule(sh,mix(sh,el,.32),24,DARK if far else BLUE)
        c.circle(wr,8,skin)
    limb_leg(p['legs'][0],True)
    limb_arm(p['arms'][0],True)
    limb_leg(p['legs'][1],False)
    # Shirt silhouette has a slight taper and curved caps at shoulders/hips.
    if 'curve' in p:
        center=[add(mix(s,h,j/32),(0,p['curve']*math.sin(math.pi*j/32))) for j in range(33)]
        c.poly([add(v,(0,-width)) for v in center]+[add(v,(0,width)) for v in reversed(center)],BLUE)
    else:
        c.poly([add(s,mul(n,-width)),add(s,mul(n,width)),add(h,mul(n,16)),add(h,mul(n,-16))],BLUE)
    c.circle(s,width,BLUE);c.circle(h,17,BLUE)
    if 'curve' not in p:c.line([add(mix(s,h,.75),mul(n,-13)),add(mix(s,h,.75),mul(n,13))],'#416bef',2)
    neck=add(s,mul(axis,19)); head=p['head'] or add(s,mul(axis,42))
    if 'head_rotation' in p:
        # Rotate the entire facial profile, including crown, nose and eye.
        angle=math.radians(p['head_rotation']);co,si=math.cos(angle),math.sin(angle)
        def hp(v):return add(head,(v[0]*co-v[1]*si,v[0]*si+v[1]*co))
        def oval(cx,cy,rx,ry,color):
            c.poly([hp((cx+rx*math.cos(i*math.pi/32),cy+ry*math.sin(i*math.pi/32))) for i in range(64)],color)
        c.capsule(s,hp((0,17)),16,SKIN)
        oval(0,0,17,20,SKIN)
        oval(0,-13,17,9,INK)
        c.poly([hp(v) for v in [(-17,-12),(-17,9),(-11,13),(-10,-9)]],INK)
        c.poly([hp(v) for v in [(13,-5),(22,3),(13,7)]],SKIN)
        c.circle(hp((11,-2)),1.5,INK);c.circle(hp((-7,3)),4,SKIN)
        limb_arm(p['arms'][1],False)
        for w in p['weights']:c.dumbbell(*w)
        return
    c.capsule(s,neck,17,SKIN)
    c.ellipse((head[0]-17,head[1]-21,head[0]+17,head[1]+20),SKIN)
    if front:
        c.ellipse((head[0]-17,head[1]-22,head[0]+17,head[1]-5),INK)
        c.circle(add(head,(-6,0)),1.4,INK);c.circle(add(head,(6,0)),1.4,INK)
    else:
        f=p['face']
        c.ellipse((head[0]-17,head[1]-22,head[0]+17,head[1]-4),INK)
        c.poly([add(head,(13*f,-5)),add(head,(22*f,3)),add(head,(13*f,7))],SKIN)
        c.circle(add(head,(11*f,-2)),1.5,INK)
        c.circle(add(head,(-7*f,3)),4,SKIN)
    limb_arm(p['arms'][1],False)
    for w in p['weights']: c.dumbbell(*w)

def standing(x=250,dy=0):
    h=(x,274+dy);s=(x,169+dy)
    legs=[];arms=[]
    for dx in [-9,5]:
        hip=add(h,(dx,0));ank=(x+dx,425+dy)
        legs.append((hip,ik(hip,ank,77,77,-1),ank))
        sh=add(s,(dx*.4,0)); el=add(sh,(2,57));wr=add(el,(1,54));arms.append((sh,el,wr))
    return pose(s,h,legs,arms)

def seated(front=False):
    h=(230,337);s=(230,232)
    legs=[];arms=[]
    for dx in [-9,6]:
        hp=add(h,(dx,0));k=(305+dx,342);a=(314+dx,424)
        legs.append((hp,k,a)); sh=add(s,(dx*.4,0));el=add(sh,(0,57));wr=add(el,(3,54));arms.append((sh,el,wr))
    return pose(s,h,legs,arms,front=front)

def supine(hip=(242,410),shoulder=(130,410),feet=(365,422)):
    legs=[];arms=[]
    for dx in [-7,5]:
        hp=add(hip,(0,dx*.4));a=add(feet,(dx,0));k=ik(hp,a,78,78,-1)
        legs.append((hp,k,a,(a[0]+20,a[1]+7)))
        sh=add(shoulder,(0,dx*.4));el=add(sh,(52,7));wr=add(el,(50,0));arms.append((sh,el,wr))
    p=pose(shoulder,hip,legs,arms,face=1,head=add(shoulder,(-36,4)))
    p['head_rotation']=-90
    return p

def quadruped():
    s=(188,296);h=(301,296)
    legs=[];arms=[]
    for dx in [-7,5]:
        hp=add(h,(dx,0));k=(300+dx,417);a=(377+dx,425)
        legs.append((hp,k,a,(402+dx,427)))
        sh=add(s,(dx,0));el=(185+dx,354);wr=(184+dx,421);arms.append((sh,el,wr))
    return pose(s,h,legs,arms,face=-1,head=(148,288))

def press_pose(incline=False):
    if incline: s=(178,264);h=(270,325)
    else: s=(155,333);h=(266,333)
    legs=[];arms=[]
    for d in [-6,6]:
        hp=add(h,(0,d*.3));k=(338+d,351);a=(346+d,424)
        legs.append((hp,k,a));sh=add(s,(d,0));el=add(sh,(27,48));wr=add(el,(0,-52));arms.append((sh,el,wr))
    p=pose(s,h,legs,arms,face=1)
    p['head_rotation']=math.degrees(math.atan2(s[1]-h[1],s[0]-h[0]))+90
    return p

def bridge_hip(shoulder,ankle,q,start_angle=0):
    # At full extension the torso and femur form one straight segment.
    # Solve that segment against the planted foot, then rotate the rigid torso
    # only as far as that angle. This prevents hip/lumbar overextension.
    top_knee=ik(shoulder,ankle,112+78,78,-1)
    end_angle=math.degrees(math.atan2(top_knee[1]-shoulder[1],top_knee[0]-shoulder[0]))
    return polar(shoulder,112,start_angle+(end_angle-start_angle)*q)

def draw_exercise(name,t):
    c=Canvas();c.floor();q=ease(t);cycle=2*math.pi*t
    if name=='goblet-box-squat':
        c.bench(122,235,346)
        h=mix((264,267),(210,331),q);s=add(h,(26*q,-105+5*q))
        legs=[];arms=[]
        for dx in [-9,6]:
            hp=add(h,(dx,0));a=(284+dx,425);legs.append((hp,ik(hp,a,80,80,-1),a))
            sh=add(s,(dx*.4,0));wr=add(s,(35,18));arms.append((sh,ik(sh,wr,56,50,1),wr))
        p=pose(s,h,legs,arms);p['weights']=[(add(s,(40,10)),90,.8)]
    elif name=='split-squat-hand-on-bench':
        c.bench(333,433,327);c.capsule((351,236),(351,327),15,PAD)
        h=(253,270+58*q);s=add(h,(0,-105))
        legs=[]
        for a,side in [((184,411),-1),((326,423),-1)]:
            legs.append((h,ik(h,a,88,85,side),a,(a[0]+20,432)))
        sh=add(s,(4,0));wr=(351,236)
        arms=[(sh,ik(sh,wr,65,64,1),wr),(s,add(s,(-4,57)),add(s,(0,110)))]
        p=pose(s,h,legs,arms)
    elif name=='bench-step-ups-steady-pace':
        c.bench(273,414,346)
        states=[((218,272),(225,425),(202,425)),((238,272),(315,336),(202,425)),
                ((330,181),(315,336),(348,336)),((238,272),(315,336),(202,425)),
                ((218,272),(225,425),(202,425)),((248,272),(225,425),(315,336)),
                ((330,181),(348,336),(315,336)),((248,272),(225,425),(315,336))]
        phase=t*8;i=int(phase)%8;u=.5-.5*math.cos(math.pi*(phase-int(phase)))
        state=[mix(a,b,u) for a,b in zip(states[i],states[(i+1)%8])]
        h=state[0];s=add(h,(4,-104));legs=[];arms=[]
        for j,d in enumerate([-1,1]):
            a=state[j+1]
            if states[i][j+1]!=states[(i+1)%8][j+1]:a=add(a,(0,-10*math.sin(math.pi*u)))
            hp=add(h,(d*4,0));legs.append((hp,ik(hp,a,79,79,-1),a))
            sh=add(s,(d*4,0));el=polar(sh,56,90+d*18*math.sin(cycle*2));wr=polar(el,52,45);arms.append((sh,el,wr))
        p=pose(s,h,legs,arms)
    elif name=='step-up-onto-bench':
        c.bench(273,414,346)
        # One foot stays on the low bench; the trailing foot steps up and returns.
        h=mix((228,273),(318,180),q);s=add(h,(12*(1-q),-104))
        lead=(316,336);trail=mix((207,424),(351,336),q)
        legs=[(add(h,(-6,0)),ik(add(h,(-6,0)),trail,80,80,-1),trail),
              (add(h,(5,0)),ik(add(h,(5,0)),lead,78,78,-1),lead)]
        arms=[]
        for sign in [-1,1]:
            sh=add(s,(sign*4,0));el=polar(sh,56,90+sign*(25-35*q));wr=polar(el,52,45+sign*(25-35*q));arms.append((sh,el,wr))
        p=pose(s,h,legs,arms)
    elif name=='wall-sit':
        c.wall(177);c.ellipse((190,429,345,441),'#f3f5f9')
        h=(196,343);s=(196,238);p=seated();p['h']=h;p['s']=s
        p['legs']=[((190,343),(272,343),(272,424)),((202,343),(284,343),(284,424))]
        # Isometric hold: only the hands/rib cage move slightly with breathing.
        b=1.2*math.sin(cycle)
        p['arms']=[((193,238),(211,294+b),(261,335)),((201,238),(221,294+b),(280,335))]
    elif name=='dumbbell-calf-raise':
        c.wall(354);p=standing(258,-19*q)
        for i,leg in enumerate(p['legs']):
            hp,k,a=leg;a=(a[0],425-19*q);toe=(a[0]+22,432)
            p['legs'][i]=(hp,ik(hp,a,77,77,-1),a,toe)
        sh=p['arms'][0][0];wr=(352,226);p['arms'][0]=(sh,ik(sh,wr,58,56,1),wr)
        p['weights']=[(p['arms'][1][2],0,.85)]
    elif name in ['seated-leg-extension-band-or-machine','seated-knee-extension-no-weight']:
        c.bench(165,278,348);p=seated()
        if name.endswith('machine'):
            c.capsule((190,258),(190,342),17,PAD)
            c.capsule((195,361),(370,423),9,METAL)
        for i,leg in enumerate(p['legs']):
            hp,k,a=leg
            ang=90-88*q if (i==1 or name.endswith('machine')) else 90
            a=polar(k,80,ang);p['legs'][i]=(hp,k,a,add(a,(18,5)))
        if name.endswith('machine'):
            a=p['legs'][1][2];c.capsule((302,352),a,7,METAL);c.capsule(add(a,(-12,-12)),add(a,(12,-12)),18,PAD)
        p['arms']=[(a[0],add(a[0],(-10,55)),add(a[0],(-5,104))) for a in p['arms']]
    elif name in ['glute-bridge','single-leg-glute-bridge','hamstring-bridge-heels-on-bench','hip-thrust-back-on-bench']:
        c.mat()
        if name=='hamstring-bridge-heels-on-bench':
            c.bench(348,447,336);s=(133,410);feet=(377,330);h=bridge_hip(s,feet,q)
        elif name=='hip-thrust-back-on-bench':
            c.bench(68,182,329);s=(161,322);feet=(371,423);h=bridge_hip(s,feet,q,35)
        else:
            s=(132,410);feet=(338,423);h=bridge_hip(s,feet,q)
        p=supine(h,s,feet)
        # Keep the visible supporting leg on the same solved geometry.
        knee=ik(h,feet,78,78,-1)
        p['legs'][1]=(h,knee,feet,add(feet,(20,7)))
        p['legs'][0]=tuple(add(point,(-4,-2)) for point in p['legs'][1])
        if name=='single-leg-glute-bridge':
            hp=p['legs'][0][0];k=add(hp,(24,-72));a=add(k,(65,42));p['legs'][0]=(hp,k,a,add(a,(18,6)))
        if name=='hip-thrust-back-on-bench':
            p['head']=(125,311);p['head_rotation']=-65
            p['weights']=[(add(h,(0,-22)),0,1)]
            p['arms']=[(s,mix(s,add(h,(0,-22)),.5),add(h,(0,-22)))]*2
    elif name in ['side-lying-leg-raise','clamshell']:
        c.mat();s=(155,387);h=(263,392)
        low=[h,(337,400),(411,412)]
        if name=='side-lying-leg-raise':
            k=polar(h,76,5-35*q);a=polar(k,76,5-35*q);top=[h,k,a]
        else:
            low=[h,(316,347),(377,398)]
            top=[h,(316-6*q,347-44*q),(377,398)]
        arms=[(s,(104,414),(99,376)),(s,(190,418),(231,424))]
        p=pose(s,h,[low,top],arms,face=-1,head=(109,380))
    elif name in ['dumbbell-bench-press','incline-dumbbell-press','neutral-grip-dumbbell-press','lying-triceps-extension']:
        incline=name=='incline-dumbbell-press'
        if incline: c.incline((158,276),(283,351));c.bench(277,317,352)
        else: c.bench(98,307,348)
        p=press_pose(incline)
        for i,arm in enumerate(p['arms']):
            sh=arm[0]
            if name=='lying-triceps-extension':
                el=add(sh,(-10,-57));wr=polar(el,52,-90-100*q)
            else:
                wr=mix(add(sh,(48,-27)),add(sh,(10,-107)),q);el=ik(sh,wr,57,54,1)
            p['arms'][i]=(sh,el,wr)
            p['weights'].append((wr,90 if name=='neutral-grip-dumbbell-press' else 0,.85))
    elif name in ['push-up-hands-on-bench','wall-push-up','plank-on-bench']:
        wall=name=='wall-push-up';hold=name=='plank-on-bench'
        if wall:
            c.wall(385);foot=(199,424);hand=(383,222)
            shoulder=mix((283,211),(336,218),q);hip=mix(foot,shoulder,.51)
        else:
            c.bench(279 if hold else 313,440,330);foot=(91,425);hand=(346,327)
            shoulder=mix((307,229),(324,282),0 if hold else q);hip=mix(foot,shoulder,.51)
        legs=[];arms=[]
        for d in [-5,5]:
            hp=add(hip,(d,0));a=add(foot,(d,0));k=mix(hp,a,.5)
            legs.append((hp,k,a,add(a,(17,5))))
            sh=add(shoulder,(d,0));wr=add(hand,(d,0))
            el=add(hand,(-51,-1)) if hold else ik(sh,wr,59,57,1)
            arms.append((sh,el,wr))
        p=pose(shoulder,hip,legs,arms)
    elif name in ['seated-dumbbell-shoulder-press','seated-lateral-raise','seated-overhead-triceps-extension']:
        c.bench(172,286,348);p=seated()
        if name!='seated-lateral-raise': c.capsule((204,225),(204,342),18,PAD)
        for i,arm in enumerate(p['arms']):
            sh=arm[0];d=-1 if i==0 else 1
            if name=='seated-overhead-triceps-extension':
                el=add(sh,(4,-56));wr=polar(el,52,-90-115*q)
            elif name=='seated-lateral-raise':
                # Three-quarter projection separates the two lateral arm arcs.
                sh=add(p['s'],(d*13,0));el=polar(sh,55,90+d*85*q);wr=polar(el,51,85+d*85*q)
            else:
                wr=mix(add(sh,(d*30,-15)),add(sh,(d*10,-108)),q);el=ik(sh,wr,57,54,d)
            p['arms'][i]=(sh,el,wr)
            if name!='seated-overhead-triceps-extension' or i==1:p['weights'].append((wr,90 if name=='seated-overhead-triceps-extension' else 0,.8))
    elif name in ['chest-supported-row','chest-supported-rear-delt-fly','incline-y-raise']:
        c.incline((190,263),(280,352));s=(211,246);h=(285,325)
        legs=[(h,(338,363),(357,425)),(add(h,(6,0)),(349,364),(368,425))]
        arms=[]
        for i,d in enumerate([-1,1]):
            sh=add(s,(d*7,0))
            if name=='chest-supported-row':
                wr=mix(add(sh,(0,108)),add(sh,(53,44)),q);el=ik(sh,wr,57,54,-1)
            elif name=='chest-supported-rear-delt-fly':
                el=polar(sh,54,90+d*80*q);wr=polar(el,50,95+d*80*q)
            else:
                el=polar(sh,54,90+135*q+d*15*q);wr=polar(el,50,90+135*q+d*15*q)
            arms.append((sh,el,wr))
        p=pose(s,h,legs,arms,face=-1,head=(178,208));p['weights']=[(a[2],0,.8) for a in arms]
    elif name=='single-arm-row-hand-on-bench':
        c.bench(144,340,346);s=(191,242);h=(301,250)
        legs=[(h,(297,336),(371,340),(394,343)),(h,(349,337),(365,425))]
        support=((185,242),(174,294),(166,341));wr=mix((206,351),(273,286),q)
        working=(s,ik(s,wr,60,57,-1),wr)
        p=pose(s,h,legs,[support,working],face=-1,head=(150,229));p['weights']=[(wr,0,.9)]
    elif name=='lat-pulldown':
        c.bench(162,280,348);c.capsule((385,107),(385,434),12,METAL)
        c.capsule((234,98),(385,98),10,METAL);c.circle((280,98),10,PAD)
        p=seated();bar=(230,129+102*q)
        c.line([(280,101),bar],PAD,3);c.capsule(add(bar,(-48,0)),add(bar,(48,0)),7,INK)
        for i,d in enumerate([-1,1]):
            sh=add(p['s'],(d*18,0));wr=add(bar,(d*48,0));p['arms'][i]=(sh,ik(sh,wr,61,60,d),wr)
        c.capsule((276,325),(326,325),19,PAD)
    elif name in ['seated-dumbbell-curl','seated-hammer-curl']:
        c.bench(161,283,348);p=seated()
        for i,a in enumerate(p['arms']):
            sh=a[0];el=add(sh,(6,57));wr=polar(el,54,82-137*q)
            p['arms'][i]=(sh,el,wr);p['weights'].append((wr,90 if name=='seated-hammer-curl' else 0,.85))
    elif name=='dead-bug':
        c.mat();p=supine();s=p['s'];h=p['h']
        for i,d in enumerate([-1,1]):
            amount=ease(t*2) if (t<.5)==(i==0) else 0
            hp=add(h,(0,d*4));k=mix(add(hp,(2,-78)),add(hp,(70,-27)),amount)
            a=mix(add(k,(78,0)),add(k,(76,17)),amount)
            p['legs'][i]=(hp,k,a,add(a,(17,0)))
            sh=add(s,(0,d*4));ang=-90-88*(ease(t*2) if (t<.5)!=(i==0) else 0)
            el=polar(sh,52,ang);wr=polar(el,51,ang);p['arms'][i]=(sh,el,wr)
    elif name=='bird-dog':
        c.mat();p=quadruped()
        # Near arm and far leg extend together; the other pair supports the body.
        sh=p['arms'][1][0];wr=mix(p['arms'][1][2],add(sh,(-111,0)),q)
        p['arms'][1]=(sh,ik(sh,wr,56,56,-1),wr)
        hp=p['legs'][0][0];a=mix(p['legs'][0][2],add(hp,(153,0)),q)
        p['legs'][0]=(hp,ik(hp,a,78,78,1),a,add(a,(20,0)))
    elif name=='side-plank-knees':
        c.mat();s=(179,332);h=(274,364);k=(340,405);a=(392,393)
        p=pose(s,h,[(h,k,a),(add(h,(0,-6)),add(k,(0,-6)),add(a,(0,-6)))],
               [(s,(169,414),(115,423)),(s,(223,343),(270,355))],face=-1,head=(146,298))
    elif name=='suitcase-hold':
        p=standing();p['front']=True
        for i,d in enumerate([-1,1]):
            hp=add(p['h'],(d*13,0));a=(250+d*31,424);p['legs'][i]=(hp,ik(hp,a,77,77,-d),a,add(a,(d*16,7)))
            sh=add(p['s'],(d*22,0));el=add(sh,(d*6,57));wr=add(el,(d*3,53));p['arms'][i]=(sh,el,wr)
        p['weights']=[(p['arms'][1][2],0,1)]
        # Breathing is intentionally subtle; this exercise is a hold.
        p['head']=add(p['s'],(0,-42+math.sin(cycle)*.6))
    elif name in ['brisk-walk','march-in-place','seated-marching']:
        seated_m=name=='seated-marching';walk=name=='brisk-walk'
        if seated_m:c.bench(155,284,348);p=seated()
        else:p=standing(250,-2*math.sin(cycle*2))
        for i,d in enumerate([-1,1]):
            v=math.sin(cycle+i*math.pi);lift=max(0,v)
            hp=p['legs'][i][0]
            if seated_m:
                k=(305+d*7,340-36*lift);a=add(k,(8,80))
            elif walk:
                a=(250+55*v,424-22*lift);k=ik(hp,a,78,78,-1)
            else:
                k=polar(hp,78,90-69*lift);a=polar(k,78,88+20*lift)
            p['legs'][i]=(hp,k,a,add(a,(20,7)))
            sh=p['arms'][i][0];el=polar(sh,57,90+30*v);wr=polar(el,53,35+30*v);p['arms'][i]=(sh,el,wr)
    elif name=='stationary-bike':
        c.ellipse((268,338,370,440),PALE);c.ellipse((281,351,357,427),'#c3cede')
        c.capsule((196,429),(378,429),10,METAL);c.capsule((221,328),(285,393),11,METAL)
        c.capsule((303,391),(368,260),11,METAL);c.capsule((362,265),(337,248),9,INK)
        c.capsule((210,321),(250,321),13,PAD);c.circle((299,389),12,INK)
        h=(232,310);s=(255,211);legs=[];arms=[]
        for i in range(2):
            a=(299+31*math.cos(cycle+i*math.pi),389+31*math.sin(cycle+i*math.pi))
            c.capsule((299,389),a,5,METAL);c.capsule(add(a,(-12,7)),add(a,(12,7)),5,INK)
            legs.append((h,ik(h,a,78,78,-1),a,add(a,(20,6))))
            wr=(340,250);arms.append((s,ik(s,wr,58,54,1),wr))
        p=pose(s,h,legs,arms)
    elif name=='cat-cow':
        c.mat();p=quadruped();b=math.sin(cycle)
        p['head']=(150,287+12*b);p['curve']=-22*b
        person(c,p)
        return c.saveframe()
    elif name=='childs-pose':
        c.mat();b=math.sin(cycle)*1.2
        h=(306,378+b);s=(205,389+b)
        legs=[(h,(286,422),(365,417)),(add(h,(3,0)),(292,422),(371,417))]
        arms=[(s,(151,415),(98,422)),(add(s,(3,-3)),(155,410),(102,417))]
        p=pose(s,h,legs,arms,face=-1,head=(163,403))
    elif name=='knee-to-chest-stretch':
        c.mat();p=supine();h=p['h'];s=p['s']
        p['legs'][0]=(h,(319,413),(397,420))
        k=mix((264,337),(210,339),q);a=add(k,(67,40));p['legs'][1]=(h,k,a,add(a,(18,7)))
        wr=mix((235,366),add(k,(-3,-4)),q)
        p['arms']=[(s,ik(s,wr,58,57,1),wr),(add(s,(0,-5)),ik(add(s,(0,-5)),wr,58,57,1),wr)]
    elif name=='half-kneeling-hip-flexor-stretch':
        c.mat();h=(255+9*q,327);s=add(h,(0,-105))
        backk=(211,421);backa=(141,424);fronta=(356,423);frontk=ik(h,fronta,83,83,-1)
        legs=[(h,backk,backa,(120,427)),(h,frontk,fronta)]
        arms=[]
        for dx in [-5,5]:
            sh=add(s,(dx,0));wr=add(frontk,(-10,-9));arms.append((sh,ik(sh,wr,59,58,1),wr))
        p=pose(s,h,legs,arms)
    elif name=='lying-hamstring-stretch':
        c.mat();p=supine();h=p['h'];s=p['s']
        p['legs'][0]=(h,(319,413),(397,421))
        angle=-58-12*q;k=polar(h,78,angle);a=polar(k,78,angle-4)
        p['legs'][1]=(h,k,a,add(a,(17,-3)));wr=mix(h,k,.77)
        p['arms']=[(s,ik(s,wr,60,58,-1),wr),(add(s,(0,-4)),ik(add(s,(0,-4)),wr,60,58,-1),wr)]
    elif name=='seated-thoracic-rotation':
        c.bench(166,284,348);p=seated();rot=math.sin(cycle)
        # Hips and feet remain still. Shoulder projection changes with upper-body rotation.
        p['s']=(230+5*rot,232);s=p['s'];p['head']=(230+10*rot,190)
        p['arms']=[(add(s,(-8,0)),add(s,(-13+23*rot,42)),add(s,(16,21))),
                   (add(s,(8,0)),add(s,(29+23*rot,42)),add(s,(-4,21)))]
    elif name=='ankle-circles':
        c.bench(163,284,348);p=seated()
        # Two circles, one in each direction, with a smooth reversal halfway.
        aphase=2*math.pi*(2*t if t<.5 else 2-2*t)
        hp,k,_=p['legs'][1];a=(336,396)
        p['legs'][1]=(hp,k,a,(a[0]+21*math.cos(aphase),a[1]+10*math.sin(aphase)))
    elif name=='wrist-and-forearm-stretch':
        p=standing(210);s=p['s'];sh=add(s,(7,0));el=add(sh,(56,10));wr=add(el,(53,0))
        p['arms'][1]=(sh,el,wr)
        tip=add(wr,(9,-22+44*q));other=p['arms'][0][0]
        p['arms'][0]=(other,ik(other,tip,62,61,1),tip)
        person(c,p);c.capsule(wr,tip,11,SKIN)
        return c.saveframe()
    else: raise ValueError(name)
    if name in ['plank-on-bench','side-plank-knees','suitcase-hold','wall-sit']:
        p['breath']=.8*math.sin(cycle)
    person(c,p)
    return c.saveframe()

def get_entries():
    source=ROOT.parent.parent/'upload'/'workout-gif-prompts.zip'
    if not source.exists():return json.loads((ROOT/'manifest.json').read_text())
    with zipfile.ZipFile(source) as z:
        entries=[]
        for name in z.namelist():
            if name.endswith('.txt') and len(Path(name).parts)==3:
                content=z.read(name).decode();entries.append(dict(slug=Path(name).stem,title=content.splitlines()[0],category=Path(name).parts[1],prompt=content))
    return sorted(entries,key=lambda e:(e['category'],e['title']))

def render(selected=None):
    entries=get_entries();(ROOT/'gifs').mkdir(exist_ok=True);(ROOT/'checks').mkdir(exist_ok=True)
    for e in entries:
        name=e['slug']
        if selected and name not in selected:continue
        frames=[draw_exercise(name,i/FRAMES) for i in range(FRAMES)]
        # Shared palette avoids color flicker, no interframe dithering.
        sample=Image.new('RGB',(512,512*4),'white')
        for j in range(4):sample.paste(frames[j*16],(0,512*j))
        palette=sample.quantize(colors=96,method=Image.Quantize.MEDIANCUT)
        frames=[im.quantize(palette=palette,dither=Image.Dither.NONE) for im in frames]
        dest=ROOT/'gifs'/f'{name}.gif'
        frames[0].save(dest,save_all=True,append_images=frames[1:],duration=DURATION,loop=0,optimize=True,disposal=2)
        check=Image.new('RGB',(SIZE*4,SIZE),'white')
        for j in range(4):check.paste(frames[j*16].convert('RGB'),(SIZE*j,0))
        check.resize((1024,256)).save(ROOT/'checks'/f'{name}.png')
        print(f'{name}: {dest.stat().st_size//1024} KiB',flush=True)
    (ROOT/'manifest.json').write_text(json.dumps(entries,indent=2,ensure_ascii=False))

if __name__=='__main__':
    import sys
    render(set(sys.argv[1:]) or None)
