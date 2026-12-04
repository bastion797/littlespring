import subprocess,numpy as np,os,json
SR=44100
def load(p,ch=2):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,dtype=np.float32).reshape(-1,ch).copy()
def save(a,out,br,ch):
    tmp='/tmp/sndwork/t.raw';a.astype(np.float32).tofile(tmp)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac',str(ch),'-ar',str(SR),'-i',tmp,'-codec:a','libmp3lame','-b:a',br,out],check=True)
def rms_db(a):return 20*np.log10(np.sqrt(np.mean(a**2))+1e-9)
def steadiest(a,L):
    # pick the window of length L with the least loudness variation (avoid knocks/thunder spikes)
    w=SR;e=np.sqrt(np.mean(a[:len(a)//w*w].reshape(-1,w,a.shape[1])**2,axis=(1,2)));n=L//w
    best,bi=1e9,0
    for i in range(0,len(e)-n):
        seg=e[i:i+n];v=seg.std()/(seg.mean()+1e-9)+ (seg.max()/(np.median(seg)+1e-9))*.05
        if v<best:best,bi=v,i
    return bi*w
SRC='/tmp/snd/'
loops={'rain':SRC+'funcoder_omarchy-ambient/sounds/rain.ogg','rain-window':SRC+'funcoder_omarchy-ambient/sounds/window.ogg','ocean':SRC+'funcoder_omarchy-ambient/sounds/waves.ogg',
 'forest':SRC+'funcoder_omarchy-ambient/sounds/birds.ogg','stream':SRC+'funcoder_omarchy-ambient/sounds/stream.ogg','wind':SRC+'funcoder_omarchy-ambient/sounds/wind.ogg',
 'crickets':SRC+'funcoder_omarchy-ambient/sounds/crickets.ogg','thunder':SRC+'funcoder_omarchy-ambient/sounds/storm.ogg','light-rain':SRC+'RinvalAi_brown-noise-library/sounds/light-rain-woods.ogg'}
info={}
for k,p in loops.items():
    a=load(p);L=90*SR;X=3*SR
    if len(a)<L+X:L=len(a)-X-SR
    s=steadiest(a,L+X);seg=a[s:s+L+X]
    out=seg[:L].copy();t=np.linspace(0,1,X)[:,None]
    out[:X]=seg[:X]*np.sqrt(t)+seg[L:L+X]*np.sqrt(1-t)   # equal-power crossfade: the end flows into the start
    g=10**((-21-rms_db(out))/20);out*=g;out=np.tanh(out/.7)*.7   # soft limiter: keeps loud moments (thunder, gusts) from clipping
    save(out,f'/home/claude/pwa/snd/{k}.mp3','80k',2);info[k]=dict(sec=round(L/SR,1),start=round(s/SR,1),rms=round(float(rms_db(out)),1))
C=SRC+'harsha-kadekar_citta/citta/assets/sounds/'
bells={'bowl':C+'flat-tibetan-singing-bowl.mp3','bell-tibetan':C+'bright-tibetan-bell.mp3','bell-meditation':C+'bell-meditation.mp3','chime':C+'wind-chime.mp3','bell-temple':C+'temple-bells.mp3','bell-singing':C+'singing-bell.mp3'}
for k,p in bells.items():
    a=load(p,1);thr=np.abs(a).max()*.02;st_=max(0,np.argmax(np.abs(a[:,0])>thr)-int(.01*SR));a=a[st_:]
    a=a[:min(len(a),10*SR)];f=int(min(2.5,len(a)/SR*.35)*SR);a[-f:]*=np.linspace(1,0,f)[:,None]**2
    a*=10**(-4/20)/np.abs(a).max();save(a,f'/home/claude/pwa/snd/{k}.mp3','96k',1);info[k]=dict(sec=round(len(a)/SR,1))
K=SRC+'wyzowl_sfx-kit/sounds/'
sfx={'go':'tones/tone-ding-high','rest':'tones/tone-ding-low','tick':'tones/tone-step-1','done':'notification-success-soft' and 'notifications/notification-success-soft','finish':'logo-stings/sting-warm-short','sparkle':'shimmers/shimmer-short-sparkle','water':'props/props-drip' and 'everyday-props/props-drip','countdown':'time/time-countdown','timer':'time/time-timer','celebrate':'celebration/celebration-confetti'}
for k,p in sfx.items():
    a=load(K+p+'.wav',1);a*=10**(-4/20)/max(np.abs(a).max(),1e-6);save(a,f'/home/claude/pwa/snd/sfx-{k}.mp3','96k',1);info['sfx-'+k]=dict(sec=round(len(a)/SR,2))
json.dump(info,open('/tmp/sndwork/info.json','w'),indent=0);print(json.dumps(info))
