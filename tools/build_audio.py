"""Pick the best takes, lay them out, add effects and music, and write timeline.json (line times, mouth shapes, captions).
usage: build_audio.py <episode>"""
import sys,json,glob,os,re,numpy as np,soundfile as sf,librosa
from scipy.signal import butter,sosfilt
from common import cast_of,asr
ep=sys.argv[1]; SR=44100; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sc=json.load(open(f'{ep}/script.json')); cfg=json.load(open(f'{ep}/mix.json')); T=f'{ep}/audio/takes/'
def bp(x,lo,hi,o=4): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lvl(x,db): 
    e=librosa.feature.rms(y=x,frame_length=2048,hop_length=512)[0]; return x*10**((db-20*np.log10(np.percentile(e,80)+1e-9))/20)
def words_of(f,y):
    j=f[:-4]+'.json'
    if os.path.exists(j): return json.load(open(j))
    text,words=asr(librosa.resample(y,orig_sr=SR,target_sr=16000)); d={'text':text,'acc':1,'sim':1,'dur':len(y)/SR,'words':words}; json.dump(d,open(j,'w')); return d
def pick(L):
    f=T+f"{L['id']}_{cfg.get('takes',{}).get(L['id'])}.wav"
    if os.path.exists(f): return f
    best=None
    for f in sorted(glob.glob(T+L['id']+'_?.wav')):
        j=f[:-4]+'.json'
        if not os.path.exists(j): s=0
        else:
            d=json.load(open(j)); wps=len(L['text'].split())/d['dur']; s=3*d['acc']+1.5*d['sim']-.25*max(0,2.6-wps)-.4*max(0,wps-4.6)
        if best is None or s>best[0]: best=(s,f)
    if best is None: sys.exit(f"No voice for line {L['id']}. Run: ./geeked voice")
    return best[1]
FXV={k:v.get('fx') for k,v in cast_of(sc).items()}; t=cfg.get('lead',0); lines=[];caps=[];voice=np.zeros(SR*120)
for i,L in enumerate(sc['lines']):
    f=pick(L); y,_=librosa.load(f,sr=SR); W=words_of(f,y)['words']; y,ix=librosa.effects.trim(y,top_db=35,frame_length=1024,hop_length=128); off=ix[0]/SR
    r=cfg['rate'].get(L['id'],cfg['rate'].get(L['who'],1))
    if FXV.get(L['who'])=='old': y=librosa.effects.pitch_shift(y,sr=SR,n_steps=-2.5); y*=1+.18*np.sin(2*np.pi*5.5*np.arange(len(y))/SR)
    if r!=1: y=librosa.effects.time_stretch(y,rate=r)
    if FXV.get(L['who'])=='speaker' or L['id'] in cfg.get('phone',[]):
        d=int(.011*SR); z=np.zeros(len(y)+d*3); z[:len(y)]+=y; z[d:d+len(y)]+=.45*y; z[2*d:2*d+len(y)]+=.2*y; y=bp(z,380,3400) if L['id'] in cfg.get('phone',[]) else bp(z,170,7500)
    y=lvl(y,-17.5+cfg.get('boost',{}).get(L['id'],0)); n=int(.006*SR); y[:n]*=np.linspace(0,1,n); y[-n:]*=np.linspace(1,0,n)
    s=t; e=s+len(y)/SR; a=int(s*SR); voice[a:a+len(y)]+=y
    m=[]
    for w in W:
        if m and (w['w'].startswith('-') or not re.search(r'\w',w['w'])): m[-1]['e']=w['e']; continue
        m.append(dict(w))
    tok=[c.replace('*','',1) if c.startswith('*') else c for c in L['cap']]; cnt=[len(c.split()) for c in tok]; N=sum(cnt); st=[]; k=0
    if len(m)==N:
        for c in cnt: st.append(s+max(0,(m[k]['s']-off)/r)); k+=c
    else:
        ch=[len(c)+2 for c in tok]; tot=sum(ch)
        for c in ch: st.append(s+(e-s)*k/tot); k+=c
        print('  proportional captions:',L['id'],len(m),N)
    st[0]=s; g=cfg['gap'].get(L['id'],cfg['gap']['_']); nx=e+g
    for c,q,q2 in zip(L['cap'],st,st[1:]+[min(nx,e+.45)]): caps.append({'t':c,'s':round(q,3),'e':round(q2,3)})
    lines.append({'id':L['id'],'who':L['who'],'s':round(s,3),'e':round(e,3),'n':round(nx,3),'w':[round(x,3) for x in st]}); t=nx
dur=round(t*24)/24; n=int(dur*SR); voice=voice[:n]; at={l['id']:l for l in lines}
hop=SR//24; env=librosa.feature.rms(y=voice,frame_length=2048,hop_length=hop)[0]; env=np.clip((env/np.percentile(env[env>.01],92)),0,1.15); env=[round(float(x),3) for x in env]
# ---- synthesized effects
tt=lambda d:np.arange(int(d*SR))/SR; dec=lambda d,k:np.exp(-tt(d)*k); rs=np.random.RandomState(1)
def beep(f=1950,d=.13): return np.sign(np.sin(2*np.pi*f*tt(d)))*.25*np.minimum(1,(d-tt(d))*90)+np.sin(2*np.pi*f*tt(d))*.5
def buzz(): return np.concatenate([np.sign(np.sin(2*np.pi*185*tt(.17)))*.4,np.zeros(int(.07*SR)),np.sign(np.sin(2*np.pi*140*tt(.3)))*.4])
def ding(f=1318,d=.9): return sum(a*np.sin(2*np.pi*f*h*tt(d))*dec(d,k) for a,h,k in [(.6,1,5),(.3,2.01,8),(.15,3.98,14)])
def whoosh(d=.28): x=rs.randn(int(d*SR)); w=np.sin(np.pi*tt(d)/d)**2; return bp(x,500,3800,2)*w*1.3
def pop(): d=.09; return np.sin(2*np.pi*(320+900*tt(d)/d)*tt(d))*dec(d,28)
def thud(): d=.45; return np.sin(2*np.pi*(45*tt(d)+55*(1-np.exp(-tt(d)*22))/22))*dec(d,8)*1.4+bp(rs.randn(int(d*SR)),80,900,2)*dec(d,45)
def ring(): d=.75; return (np.sin(2*np.pi*440*tt(d))+np.sin(2*np.pi*480*tt(d)))*.35*np.minimum(1,np.minimum(tt(d),d-tt(d))*60)
def heartb(): h=np.zeros(int(.55*SR)); q=np.sin(2*np.pi*58*tt(.16))*dec(.16,16); h[:len(q)]+=q; a=int(.2*SR); h[a:a+len(q)]+=.8*q; return h*1.6
def paper(): d=.38; x=bp(rs.randn(int(d*SR)),1800,9000,2); return x*(.5+.5*np.sign(np.sin(2*np.pi*27*tt(d))))*.9
def boing(): d=.42; f=180+260*np.abs(np.sin(2*np.pi*9*tt(d)))*dec(d,5); return np.sin(2*np.pi*np.cumsum(f)/SR)*dec(d,6)
def crunch(): x=np.zeros(int(.3*SR)); [x.__setitem__(slice(a,a+900),x[a:a+900]+bp(rs.randn(900),500,5000,2)*np.exp(-np.arange(900)/200)) for a in (0,2600,5200,8800)]; return x*1.3
def scratch(): d=.34; f=900*np.sin(np.pi*tt(d)/d*1.5); return bp(rs.randn(int(d*SR)),700,4500,2)*np.abs(np.sin(2*np.pi*np.cumsum(f)/SR/9))*1.3
def steps(): x=np.zeros(int(.9*SR)); q=thud()[:4000]; [x.__setitem__(slice(a,a+4000),x[a:a+4000]+q*.7) for a in range(0,int(.72*SR),int(.17*SR))]; return x
FX=dict(beep=beep,buzz=buzz,ding=ding,whoosh=whoosh,pop=pop,thud=thud,ring=ring,heart=heartb,paper=paper,boing=boing,crunch=crunch,scratch=scratch,steps=steps); fx=np.zeros(n)
for name,anchor,dt,db in cfg['sfx']:
    b=at[anchor.split('.')[0]]; p=(b['w'][int(anchor.split('.')[1])] if '.' in anchor else b['s'])+dt; x=FX[name](); x=x/np.abs(x).max()*10**(db/20); a=max(0,int(p*SR)); x=x[:max(0,n-a)]; fx[a:a+len(x)]+=x
# ---- music: the trending part of the song (installed once by set_music.py), dips slightly under speech
song=f'{root}/assets/voyage_trending.wav'
if not os.path.exists(song): sys.exit('No music installed. Run: ./geeked song <full Voyage Voyage song file>')
b,_=sf.read(song); assert len(b)>=n,'episode is longer than the installed music'
b=b[:n].copy(); e=np.interp(np.arange(n)/SR,np.arange(len(env))/24,np.convolve(np.minimum(env,1),np.ones(7)/7,'same')); b*=(10**((cfg.get('music_db',-3.5)-cfg.get('duck',4)*e)/20))[:,None]
for i,d in cfg.get('dip',{}).items():  # extra music dip under single lines that clash with the singing
    q=np.arange(n)/SR; w=np.clip(np.minimum((q-at[i]['s']+.2)/.15,(at[i]['e']+.2-q)/.2),0,1); b*=(10**(-d*w/20))[:,None]
f=int(.35*SR); b[-f:]*=np.linspace(1,.25,f)[:,None]
import subprocess
sp=voice[np.abs(voice)>1e-4]; lev=20*np.log10(np.sqrt((sp**2).mean())/np.sqrt((b.mean(1)**2).mean()))
if 'music_db' not in cfg: b*=10**((lev-4.3)/20); lev=4.3  # same balance as episode 1, whatever the voices came out like
json.dump({'voice_over_music_db':round(float(lev),1)},open(f'{ep}/audio/levels.json','w'))
x=np.tanh(((voice+fx)[:,None]+b)*1.6)/1.6; sf.write(f'{ep}/audio/_mix.wav',x,SR); subprocess.run(['ffmpeg','-v','error','-y','-i',f'{ep}/audio/_mix.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar','44100',f'{ep}/audio/mix.wav'],check=True); os.remove(f'{ep}/audio/_mix.wav')
json.dump({'duration':dur,'lines':lines,'captions':caps,'env':env},open(f'{ep}/timeline.json','w')); print('duration',dur); print(' '.join(f"{l['id']}@{l['s']:.1f}" for l in lines))
