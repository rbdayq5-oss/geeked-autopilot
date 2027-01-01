"""Voices for every line. usage: voice.py <episode folder> [shard shards] [most takes] [line ids]
Narrator and "you" (N, Y) use the cloned narrator; everyone else uses a Kokoro voice from "cast" in script.json.
Each narrator line gets takes until one is clean. Finished lines are kept, so a stopped run can simply be started again."""
import sys,json,os,difflib,subprocess,numpy as np,soundfile as sf,librosa
from common import ROOT,cast_of,device,asr,norm
ep=sys.argv[1]; sh,n=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (0,1); K=int(sys.argv[4]) if len(sys.argv)>4 else 4
only=set(sys.argv[5].split(',')) if len(sys.argv)>5 else None
out=f'{ep}/audio/takes'; os.makedirs(out,exist_ok=True); sc=json.load(open(f'{ep}/script.json')); cast=cast_of(sc)
def info(L,k):
    f=f"{out}/{L['id']}_{k}.json"
    if not os.path.exists(f) or not os.path.exists(f[:-5]+'.wav'): return None
    d=json.load(open(f)); return d if d.get('line')==L['text'] and d.get('who')==L['who'] else None
good=lambda d:d['acc']>=.97 and d['sim']>=.72 and 2.0<=d['wps']<=4.9
def save(L,k,w,sr,sim):
    w16=librosa.resample(w,orig_sr=sr,target_sr=16000) if sr!=16000 else w; text,words=asr(w16); a,b=norm(L['text']),norm(text); dur=len(w)/sr
    d={'line':L['text'],'who':L['who'],'text':text,'acc':difflib.SequenceMatcher(None,a,b).ratio(),'sim':sim(w16),'dur':dur,'wps':len(a)/dur,'words':words}
    f=f"{out}/{L['id']}_{k}"; sf.write(f+'.wav',w,sr); json.dump(d,open(f+'.json','w')); print(L['id'],k,f"words {d['acc']:.2f} voice {d['sim']:.2f} {dur:.2f}s",text.strip(),flush=True); return d
def want(L): return not only or L['id'] in only
def clear(L):
    for f in os.listdir(out):
        if f.rsplit('_',1)[0]==L['id'] and f.endswith('.json'):
            try: old=json.load(open(f'{out}/{f}')).get('line')!=L['text']
            except ValueError: old=True
            if old or only: os.remove(f'{out}/{f}'); os.path.exists(f'{out}/{f[:-5]}.wav') and os.remove(f'{out}/{f[:-5]}.wav')
side=[L for L in sc['lines'] if L['who'] not in 'NY' and want(L)] if sh==0 else []
side=[L for L in side if only or not info(L,0)]
if side:
    for L in side: clear(L)
    q=[{'file':f"{out}/{L['id']}_0.raw.wav",'text':L['text'],'voice':cast[L['who']]['voice'],'speed':cast[L['who']].get('speed',1.0)} for L in side]
    subprocess.run([f'{ROOT}/.venv-side/bin/python',f'{ROOT}/tools/side.py',os.environ.get('KOKORO_DIR',f'{ROOT}/models')],input=json.dumps(q),text=True,check=True)
    for L,x in zip(side,q): a,sr=sf.read(x['file'],dtype='float32'); os.remove(x['file']); save(L,0,a,sr,lambda w:1.0)
def done(L):
    t=[info(L,k) for k in range(K)]; return any(d and good(d) for d in t) or all(t)
todo=[L for L in [L for L in sc['lines'] if L['who'] in 'NY' and want(L)][sh::n] if only or not done(L)]
if todo:
    import torch; _l=torch.load; torch.load=lambda *a,**q:_l(*a,**{**q,'weights_only':False})
    torch.backends.mkldnn.enabled=False
    from chatterbox.tts import ChatterboxTTS
    ref=f'{ROOT}/assets/narrator_ref.wav'
    try:
        from resemblyzer import VoiceEncoder
        enc=VoiceEncoder('cpu',verbose=False); emb=lambda x:enc.embed_utterance(np.ascontiguousarray(x,dtype=np.float32)); r=emb(librosa.load(ref,sr=16000)[0]); sim=lambda w:float(emb(w/abs(w).max()*.9)@r)
    except ImportError: sim=lambda w:.8
    torch.backends.mkldnn.enabled=True; m=ChatterboxTTS.from_pretrained(device=device())
    for L in todo:
        clear(L); best=None
        for k in range(K):
            d=info(L,k)
            if not d:
                ex,cfg=(.85,.35) if L['who']=='Y' else (.65,.4); torch.manual_seed(100*k+7)
                w=m.generate(L['text'],audio_prompt_path=ref,exaggeration=ex+.1*(k%2),cfg_weight=cfg,temperature=.75).squeeze().cpu().numpy().astype(np.float32)
                w,_=librosa.effects.trim(w,top_db=32,frame_length=1024,hop_length=128); torch.backends.mkldnn.enabled=False; d=save(L,k,w,m.sr,sim); torch.backends.mkldnn.enabled=True
            best=max(best or 0,d['acc'])
            if good(d): break
        if best<.8: print(f"REWRITE {L['id']}: no take says \"{L['text']}\" cleanly. Use a longer or simpler line.",flush=True)
