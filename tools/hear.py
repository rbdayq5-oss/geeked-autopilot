"""Listens to the finished mix and checks every line can be understood. Lines the singing covers are raised and the music under them is lowered in mix.json.
usage: hear.py <episode folder>   exit 0: all clear, 3: mix.json was changed (mix again), 4: some lines still unclear"""
import sys,json,difflib,librosa
from common import asr,norm
ep=sys.argv[1]; y=librosa.load(f'{ep}/audio/mix.wav',sr=16000)[0]; text,words=asr(y); T=json.load(open(f'{ep}/timeline.json'))['lines']; sc={l['id']:l for l in json.load(open(f'{ep}/script.json'))['lines']}
bad=[]
for l in T:
    want=norm(sc[l['id']]['text']); got=norm(' '.join(w['w'] for w in words if l['s']-.35<(w['s']+w['e'])/2<l['e']+.35)); alone=norm(asr(y[int(max(0,l['s']-.1)*16000):int((l['e']+.15)*16000)])[0]) if difflib.SequenceMatcher(None,want,got).ratio()<.8 else want
    score=max(sum(b.size for b in difflib.SequenceMatcher(None,want,g).get_matching_blocks())/len(want) for g in (got,alone))
    if score<.6: bad.append((l['id'],round(score,2),' '.join(got)))
cfg=json.load(open(f'{ep}/mix.json')); changed=False
for i,s,g in bad:
    b,d=cfg.setdefault('boost',{}),cfg.setdefault('dip',{}); print(f'unclear: {i} ({s}) heard "{g}"')
    if d.get(i,0)<10: b[i]=4; d[i]=10; changed=True
if changed: json.dump(cfg,open(f'{ep}/mix.json','w'),indent=1); print('Raised those lines in mix.json.'); sys.exit(3)
json.dump({'unclear':[b[0] for b in bad]},open(f'{ep}/audio/heard.json','w')); print('unclear lines left:',[b[0] for b in bad] or 'none'); sys.exit(4 if bad else 0)
