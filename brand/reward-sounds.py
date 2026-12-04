# Littlespring reward sounds, built from CC0 SFX Kit samples
import subprocess,numpy as np
SR=44100;K='/tmp/snd/wyzowl_sfx-kit/sounds/'
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,dtype=np.float32).copy()
def save(out,name,tail=.5):
    f=int(tail*SR);out[-f:]*=np.linspace(1,0,f)**2;out*=10**(-5/20)/np.abs(out).max()
    out.astype(np.float32).tofile('t.raw');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(SR),'-i','t.raw','-b:a','112k',f'/home/claude/pwa/snd/{name}.mp3'],check=True)
M=load(K+'tones/tone-step-1.wav');M0=523.4
B={'G5':load(K+'tones/tone-ding-low.wav'),'C6':load(K+'tones/tone-ding-mid.wav'),'E6':load(K+'tones/tone-ding-high.wav')}
N={'C4':261.63,'G4':392.0,'C5':523.25,'D5':587.33,'E5':659.25,'F5':698.46,'G5':783.99,'A5':880.0,'B5':987.77,'C6':1046.5,'E4':329.63,'G3':196.0,'F4':349.23}
def pitch(f):idx=np.arange(0,len(M)-1,f/M0);return np.interp(idx,np.arange(len(M)),M).astype(np.float32)
def mix(sec,parts):
    out=np.zeros(int(sec*SR),dtype=np.float32)
    for a,t,g in parts:i=int(t*SR);n=min(len(a),len(out)-i);out[i:i+n]+=a[:n]*g
    room=out.copy()
    for d,g in [(.07,.16),(.15,.09),(.27,.05)]:i=int(d*SR);room[i:]+=out[:-i]*g
    return room
# 1) Workout complete: a quick rising "ta-da" run, then a ringing C chord with bells and confetti
e=.11;run=['G4','C5','E5','G5']
parts=[(pitch(N[n]),i*e,.85) for i,n in enumerate(run)]
T=4*e+.06
parts+=[(pitch(N['C6']),T,.95),(pitch(N['E5']),T,.5),(pitch(N['G5']),T,.45),(pitch(N['C4']),T,.6),(pitch(N['G3']),0,.4)]
parts+=[(B['G5'],T,.45),(B['C6'],T+.05,.45),(B['E6'],T+.1,.45),(load(K+'celebration/celebration-confetti.wav'),T-.05,.35),(load(K+'shimmers/shimmer-medium-bright.wav'),T+.1,.3)]
save(mix(3.0,parts),'sfx-workout',.8)
# 2) Badge earned: marimba flourish + bright bell sting + sparkle
save(mix(2.6,[(load(K+'notifications/notification-success-flourish.wav'),0,.9),(load(K+'logo-stings/sting-bright-short.wav'),.18,.55),(load(K+'shimmers/shimmer-short-sparkle.wav'),.35,.35)]),'sfx-badge',.7)
# 3) Level up: a longer climb (C E G C E G C) into a big chord, bells and a long shimmer
e=.085;run=['C5','E5','G5','C6']
parts=[(pitch(N[n]),i*e,.8) for i,n in enumerate(['C4','E4','G4']+run)]
T=7*e+.05
parts+=[(pitch(N['C6']),T,.9),(pitch(N['G5']),T,.5),(pitch(N['E5']),T,.5),(pitch(N['C4']),T,.6),(B['C6'],T,.45),(B['E6'],T+.06,.45),(B['G5'],T+.12,.4),
        (load(K+'logo-stings/sting-warm-long.wav'),T,.35),(load(K+'shimmers/shimmer-long-sparkle.wav'),T+.1,.3),(load(K+'celebration/celebration-popper.wav'),T-.08,.25)]
save(mix(3.6,parts),'sfx-levelup',1.0)
# 4) Daily goal reached: kalimba sparkle up an octave
save(mix(1.6,[(load(K+'notifications/notification-success-sparkle.wav'),0,1)]),'sfx-goal',.4)
# 5) Small task done (habit, meds): soft rolled marimba chord
save(mix(1.3,[(load(K+'notifications/notification-success-warm.wav'),0,1)]),'sfx-task',.35)
print('ok')
