# Littlespring startup song: ~4 s, C major, marimba melody + marimba bass + small-bell finish + sparkle (all CC0 samples from SFX Kit)
import subprocess,numpy as np
SR=44100;K='/tmp/snd/wyzowl_sfx-kit/sounds/'
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,dtype=np.float32).copy()
M=load(K+'tones/tone-step-1.wav');M0=523.4                     # marimba C5
B={'G5':load(K+'tones/tone-ding-low.wav'),'C6':load(K+'tones/tone-ding-mid.wav'),'E6':load(K+'tones/tone-ding-high.wav')}
SH=load(K+'shimmers/shimmer-short-soft.wav')
NOTE={'F3':174.61,'G3':196.0,'A3':220.0,'C4':261.63,'E4':329.63,'C5':523.25,'D5':587.33,'E5':659.25,'G5':783.99,'A5':880.0,'C6':1046.5}
def pitch(a,f):  # resample the marimba hit to a new pitch
    r=f/M0;idx=np.arange(0,len(a)-1,r);return np.interp(idx,np.arange(len(a)),a).astype(np.float32)
out=np.zeros(int(4.4*SR),dtype=np.float32)
def put(a,t,g):
    i=int(t*SR);n=min(len(a),len(out)-i);out[i:i+n]+=a[:n]*g
e=.19  # one eighth note
mel=[('C5',0),('E5',1),('G5',2),('C6',3),('A5',4.5),('G5',5.5),('E5',6.5),('G5',7.5),('A5',8.5),('D5',9.5)]
for n,b in mel:put(pitch(M,NOTE[n]),b*e,.9)
bass=[('C4',0),('A3',4.5),('F3',6.5),('G3',8.5),('C4',10.5)]
for n,b in bass:put(pitch(M,NOTE[n]),b*e,.55)
put(pitch(M,NOTE['E4']),10.5*e,.35)
for k,(n,dt) in enumerate([('G5',0),('C6',.05),('E6',.10)]):put(B[n],10.5*e+dt,.5)   # gentle bell strum on the final chord
put(pitch(M,NOTE['C5']),10.5*e,.6)
put(SH,10.5*e+.08,.35)
# soft room: two short echoes so the notes feel like one warm space
room=out.copy();
for d,g in [(.075,.18),(.16,.1),(.29,.05)]:i=int(d*SR);room[i:]+=out[:-i]*g
out=room;f=int(1.0*SR);out[-f:]*=np.linspace(1,0,f)**2
out*=10**(-6/20)/np.abs(out).max()
out.tofile('t.raw');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(SR),'-i','t.raw','-b:a','112k','/home/claude/pwa/snd/sfx-splash.mp3'],check=True)
print('length',round(len(out)/SR,2),'s')
