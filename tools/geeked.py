"""You're so geeked: one command for the whole process.

  ./geeked setup                      install everything (safe to run again)
  ./geeked doctor                     is this computer ready, and how long will a video take?
  ./geeked song FILE                  once: install the background song from a full copy of Voyage Voyage
  ./geeked new NAME                   start an episode (lowercase words and dashes)
  ./geeked next [NAME]                THE ONE TO USE: says exactly what to do next
  ./geeked script NAME                machine check of script.json
  ./geeked voice NAME [IDS]           make the voices, mix them with the song, check every line can be heard
  ./geeked draft NAME                 write a first shots.js that fits the voice, to be rewritten shot by shot
  ./geeked stills NAME                draw one picture per shot and make the sheets for the stills vet
  ./geeked look NAME 3.2,7.5          draw pictures at these seconds (for the maker)
  ./geeked render NAME                draw the video (in the background; run again to see progress)
  ./geeked patch NAME SHOT[,SHOT]     redraw only these shots on the runner and join them back into the film
  ./geeked film NAME                  machine check of the finished film, then the sheets for the last two vets
  ./geeked eyes [CODE]                can this reviewer see pictures?
  ./geeked submit ROLE REVIEW.json NAME   hand in a review (ROLE: script, stills, picture, viewer)
  ./geeked status NAME                every gate at a glance
  ./geeked deliver NAME               copy the film to the vetted folder (only if every gate passed)
  ./geeked post NAME [--at ISO] [--dry-run]   post or schedule a delivered film
  ./geeked park NAME "REASON"         give up on an episode and keep the idea from being reused
"""
import hashlib,json,os,re,secrets,shutil,subprocess,sys,time
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent; PY=sys.executable; LETTERS='ABCDEFGHJKLMNPRTUVWXYZ'; POINTS={'must':1.0,'should':.3,'nit':.1}; MAX_ROUNDS=5; ROLES=('script','stills','picture','viewer')
CFG={'deliver_to':'Finished Videos','samples':0,'render':'auto','seconds':[55,95],'words':[150,240],**(json.loads((ROOT/'autopilot.json').read_text()) if (ROOT/'autopilot.json').exists() else {})}
class Stop(Exception): pass
def load(p,d=None):
    p=Path(p)
    if not p.exists():
        if d is not None: return d
        raise Stop(f'Missing: {p}')
    try: return json.loads(p.read_text(encoding='utf-8-sig'))
    except ValueError as e: raise Stop(f'{p} is not valid JSON: {e}')
def save(p,d): p=Path(p); p.parent.mkdir(parents=True,exist_ok=True); p.write_text(json.dumps(d,indent=1,ensure_ascii=False)+'\n',encoding='utf-8')
def sha(*ps):
    h=hashlib.sha256()
    for p in ps: h.update(Path(p).read_bytes())
    return h.hexdigest()
def ep(n):
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,60}',n or ''): raise Stop('Episode names use only a-z, 0-9 and dashes.')
    return ROOT/'episodes'/n
def film(n): return ROOT/'out'/f'{n}.mp4'
def run(*a,env=None,quiet=False):
    r=subprocess.run([str(x) for x in a],cwd=ROOT,env={**os.environ,**(env or {})},capture_output=quiet,text=True); return r
def need(r,why):
    if r.returncode: raise Stop(why+((': '+(r.stderr or r.stdout)[-600:]) if r.stderr or r.stdout else ''))
    return r
# ---------------------------------------------------------------- gates and their state
def log(n): return load(ep(n)/'vet'/'log.json',{'rounds':[]})
def last(n,role): r=[x for x in log(n)['rounds'] if x['role']==role]; return r[-1] if r else None
def key(n,role):
    """What a review is about. If this changes, the review no longer counts."""
    e=ep(n)
    if role in ('script','stills'): return hashlib.sha256(json.dumps([(l['who'],l['text'],l['cap']) for l in load(e/'script.json')['lines']]).encode()).hexdigest()
    return sha(film(n)) if film(n).exists() else None
def state(n,role):
    r=last(n,role)
    if not r: return 'not done'
    if r['key']!=key(n,role): return 'changed since the last vet'
    return 'passed' if r['passed'] else f"failed, {len(r['open'])} open"
def ok(n,role): return state(n,role)=='passed'
def pict(n): return sha(*[p for p in (ep(n)/'shots.js',ep(n)/'world.js',ep(n)/'timeline.json',*sorted((ROOT/'src').glob('*.js'))) if p.exists()])
# ---------------------------------------------------------------- script
def star(s): return re.sub(r'[^a-z0-9*]','',s.lower().replace('*',''))
def check_script(n):
    e=ep(n); sc=load(e/'script.json'); L=sc.get('lines',[]); bad=[]; words=lambda s:re.findall(r"[^\s]+",s)
    if not L: return ['there are no lines']
    ids=[l.get('id','') for l in L]
    if len(set(ids))<len(ids) or not all(re.fullmatch('[a-z0-9]+',i) for i in ids): bad.append('every line needs its own id, letters and numbers only')
    W=sum(len(words(l['text'])) for l in L); lo,hi=CFG['words']
    if not lo<=W<=hi: bad.append(f'{W} words; it has to be {lo} to {hi}')
    h=L[0]['text']
    if not re.match(r"you're so fucking geeked,",h,re.I) or L[0]['who']!='N': bad.append('line 1 has to be the narrator saying "You\'re so fucking geeked, ..."')
    if len(words(h))>16: bad.append(f'the hook has {len(words(h))} words; the most is 16')
    who={l['who'] for l in L}; cast={'N','Y','M','G','O',*sc.get('cast',{})}
    if who-cast: bad.append(f'no voice in "cast" for {sorted(who-cast)}')
    if 'Y' not in who or len(who)<3: bad.append('it needs the narrator, "you" and at least one other voice')
    if sum(l['who']=='N' for l in L)/len(L)>.8: bad.append('the narrator has more than 80% of the lines; let the others talk')
    short=[l['id'] for l in L if len(words(l['text']))<2]
    if len(short)>1: bad.append(f'one-word lines come out garbled: {short}. Keep at most one')
    for l in L:
        t=' '.join(l['cap']); a=star(re.sub(r'f\*\*k','fuck',re.sub(r'sh\*t','shit',t.lower()))); b=star(l['text'])
        if re.search(r'fuck|shit',t,re.I): bad.append(f"{l['id']}: star the swear on screen (f**k, sh*t)")
        if re.sub(r'[^a-z0-9]','',a)!=re.sub(r'[^a-z0-9]','',b): bad.append(f"{l['id']}: the captions do not say the same words as the text")
        for c in l['cap']:
            if len(words(c))>4 or len(c.replace('*',''))>20: bad.append(f'{l["id"]}: caption "{c}" is too long (4 words, 20 letters)')
        if len(words(l['text']))>14 and l is not L[0]: bad.append(f"{l['id']}: {len(words(l['text']))} words in one line; split it")
    hot=sum(any('*' in re.sub(r'\w\*+\w','',c) for c in l['cap']) for l in L)
    if hot<len(L)*.5: bad.append('too few yellow words: put * before the punch word in at least half the lines')
    pl=sc.get('plant','').lower(); T=[l['text'].lower() for l in L]
    if not pl or not any(pl in t for t in T[:max(3,len(T)//3)]) or not any(pl in t for t in T[-3:]): bad.append('"plant" has to name the small object that is in the first third and comes back in the last three lines')
    if sc.get('twist') not in ids or not .55<=ids.index(sc['twist'])/len(ids)<=.95: bad.append('"twist" has to be the id of the twist line, in the last 45% of the script')
    for f in sorted((ROOT/'episodes').glob('*/script.json')):
        if f.parent!=e and star(load(f)['lines'][0]['text'])==star(h): bad.append(f'the hook is the same as {f.parent.name}')
    return bad
def do_script(n):
    bad=check_script(n)
    if bad: raise Stop('Fix the script first:\n'+'\n'.join('  - '+b for b in bad))
    L=load(ep(n)/'script.json')['lines']; print(f"The script passes the machine check: {sum(len(l['text'].split()) for l in L)} words, {len(L)} lines."); brief(n,'script')
def brief(n,role):
    e=(ep(n)/'vet').relative_to(ROOT); print(f'Next: the {role} vet by a fresh reviewer who did not make this. Give them only this:\n  "Read vetting/{role}.md and do that review for episode {n}. Write {e}/{role}.json, hand it in, and tell me exactly what the tool printed."')
# ---------------------------------------------------------------- voice
def do_voice(n,ids=None):
    if not ok(n,'script'): raise Stop('The script vet has not passed yet.')
    if not (ROOT/'assets/voyage_trending.wav').exists(): raise Stop('No song yet. Run: ./geeked song <full Voyage Voyage file>')
    (ROOT/'out').mkdir(exist_ok=True); e=ep(n); gb=os.sysconf('SC_PHYS_PAGES')*os.sysconf('SC_PAGE_SIZE')/1e9; k=max(1,min(3,int(gb//9),os.cpu_count()//4)); a=['8',ids] if ids else ['4']
    ps=[subprocess.Popen([PY,'tools/voice.py',str(e),str(i),str(k),*a],cwd=ROOT,stdout=subprocess.PIPE,stderr=open(ROOT/'out'/f'voice-{i}.log','w'),text=True) for i in range(k)]; out=[p.communicate()[0] for p in ps]; text=''.join(out)
    for i,p in enumerate(ps):
        if p.returncode: raise Stop(f'The voice step stopped early (worker {i}, code {p.returncode}). Finished lines are kept: run the same command again. Last words:\n'+(ROOT/'out'/f'voice-{i}.log').read_text()[-700:])
    rew=re.findall(r'REWRITE .*',text); print('\n'.join(rew) or 'Every line has a clean take.')
    if rew: raise Stop('Rewrite those lines in script.json so they are longer or simpler, then run the script check, the script vet and voice again.')
    mix(n)
def mix(n):
    e=ep(n)
    for _ in range(3):
        need(run(PY,'tools/build_audio.py',e),'The mix failed'); r=run(PY,'tools/hear.py',e)
        if r.returncode!=3: break
    if r.returncode not in (0,4): raise Stop('The listening check failed to run.')
    d=load(e/'timeline.json')['duration']; lo,hi=CFG['seconds']
    if not lo<=d<=hi: raise Stop(f'The voice runs {d:.1f} s; it has to be {lo} to {hi} s. Cut or add lines.')
    if r.returncode==4: raise Stop('Some lines still cannot be understood (see above). Make new takes: ./geeked voice '+n+' <those ids>, or reword them.')
    print(f'Sound is ready: {d:.1f} s.')
# ---------------------------------------------------------------- pictures
def do_draft(n,force=False):
    e=ep(n); sc=load(e/'script.json'); tl=load(e/'timeline.json'); f=e/'shots.js'
    if f.exists() and not force and 'DRAFT' not in f.read_text(): raise Stop('shots.js is already written. Delete it first if you really want a new draft.')
    who={'Y':'you','N':'you','G':'greg','O':'granny',**{k:v.get('person') for k,v in sc.get('cast',{}).items() if v.get('person')}}; out=[]; i=0; P="d0: 7.2, d1: 6.2"
    for l in tl['lines']:
        cuts=[]; a=l['s']
        for k,w in enumerate(l['w'][1:],1):
            if w-a>=.95 and l['n']-w>=.75: cuts.append(k); a=w
        text=next(x['text'] for x in sc['lines'] if x['id']==l['id']); p=who.get(l['who']) or 'you'; talk=', talk: 1' if l['who'] in who and l['who']!='N' else ''
        for j,c in enumerate([*cuts,None]):
            end=f"n('{l['id']}')" if c is None else f"w('{l['id']}', {c})"; cam=[f'cu(0, 0, u, {{ {P} }})','cu(0, 0, u, { d0: 9.4, d1: 8.6, y: 2.25 })','cu(0, 0, u, { d0: 6.4, d1: 5.5 })'][i%3]; i+=1
            out.append(f"  // DRAFT: {text}\n  add('{l['id']}{j or ''}', {end}, (t, u, lt) => {{ show('{p}', t, {{ lid: .3{talk} }}); return {cam}; }});")
    out[-1]=out[-1].replace(out[-1].split("', ",1)[1].split(', (t',1)[0],'tl.duration + .1',1)
    f.write_text((ROOT/'templates/shots_head.js').read_text()+'\n'.join(out)+"\n  return st.finish({ props: [], sets: { main: MAIN } });\n}\n"); print(f'Wrote {f.relative_to(ROOT)}: {i} shots. Every "DRAFT" shot has to be rewritten so the picture shows what the line says. Read SHOTS.md.')
def sheets(where,role,items,cols,size,head,pack):
    from PIL import Image,ImageDraw,ImageFont
    font=lambda z:ImageFont.load_default(z)
    per=cols*(2 if size[0]>=300 else 3)
    for i in range(0,len(items),per):
        part=items[i:i+per]; rows=-(-len(part)//cols); w,h=size; im=Image.new('RGB',(cols*(w+8)+8,rows*(h+34)+64),'#f2f2f2'); d=ImageDraw.Draw(im); code=''.join(secrets.choice(LETTERS) for _ in range(5)); name=f'{role}_{i//per+1}'
        d.text((12,12),f'{head}  {name}',fill='#111',font=font(28)); d.text((im.width-12,8),code,fill='#1040ff',font=font(40),anchor='ra')
        for k,(label,pic) in enumerate(part):
            x,y=8+(k%cols)*(w+8),60+(k//cols)*(h+34); im.paste((pic if not isinstance(pic,(str,Path)) else Image.open(pic)).convert('RGB').resize(size,Image.LANCZOS),(x,y+28)); d.text((x+2,y),label[:int(w/10)],fill='#111',font=font(17))
        im.save(where/f'{name}.jpg',quality=88); pack['sheets'][name]=hashlib.sha256((pack['salt']+name+code).encode()).hexdigest()
def newpack(n,kind,**x):
    v=ep(n)/'vet'; r=max([int(p.name[1:]) for p in v.glob('r*') if p.name[1:].isdigit()] or [0])+1; w=v/f'r{r}'; w.mkdir(parents=True); return w,{'round':r,'kind':kind,'salt':secrets.token_hex(8),'sheets':{},**x}
def lastpack(n,kind):
    ps=[p for p in sorted((ep(n)/'vet').glob('r*/pack.json'),key=lambda q:int(q.parent.name[1:])) if load(p)['kind']==kind]; return (ps[-1].parent,load(ps[-1])) if ps else (None,None)
def says(n,a,b): return ' '.join(c['t'].replace('*','') if not re.search(r'\w\*+\w',c['t']) else c['t'].lstrip('*') for c in load(ep(n)/'timeline.json')['captions'] if c['s']<b-.03 and c['e']>a+.03)
def drafted(n):
    f=ep(n)/'shots.js'
    if not f.exists(): raise Stop('There is no shots.js yet. Run: ./geeked draft '+n)
    k=f.read_text().count('DRAFT')
    if k: raise Stop(f'{k} shots are still marked DRAFT. Rewrite each one so the picture shows what its line says, then delete its DRAFT comment.')
def check_shots(S,d):
    bad=[]; L=[b-a for a,b,_ in S]
    if max(L)>2.9: bad.append(f'shot "{S[L.index(max(L))][2]}" is {max(L):.1f} s; the most is 2.9 s')
    if min(L)<.25: bad.append(f'shot "{S[L.index(min(L))][2]}" is only {min(L):.2f} s')
    if d/len(S)>1.7: bad.append(f'{len(S)} shots in {d:.0f} s is too slow; it needs at least {int(d/1.7)+1}')
    if S[0][1]>2.5: bad.append(f'the first cut is at {S[0][1]:.1f} s; cut by 2.5 s')
    return bad
def do_stills(n,only=None):
    drafted(n)
    if not (ep(n)/'timeline.json').exists(): raise Stop('Make the voice first (the runner sound job writes timeline.json).')
    S=json.loads(need(run('node','render.mjs','list',env={'EP':n},quiet=True),'The shot list could not be read; fix the error above').stdout)
    bad=check_shots(S,load(ep(n)/'timeline.json')['duration'])
    if bad: raise Stop('Fix the cutting first:\n'+'\n'.join('  - '+b for b in bad))
    names={x for x in (only or '').replace(',',' ').split() if x}; v=ep(n)/'vet'
    prev=[q.parent for q in sorted(v.glob('r*/pack.json'),key=lambda q:int(q.parent.name[1:])) if load(q)['kind']=='stills']
    old=prev[-1] if prev else None; partial=False
    if names and old and all(list(old.glob(f'{i:03d}_*.jpg')) for i in range(len(S))): partial=True
    elif names: raise Stop('No earlier stills round with pictures is here to copy the other shots from. Run stills without names for a full round.')
    d=ROOT/'out'/f'{n}-stills'; shutil.rmtree(d,ignore_errors=True); d.mkdir(parents=True)
    idx=[i for i,s in enumerate(S) if not partial or s[2] in names]
    if partial and not idx: raise Stop('None of those shot names are in the film: '+', '.join(s[2] for s in S))
    td=ROOT/'out'/f'{n}-stills-new'; shutil.rmtree(td,ignore_errors=True)
    env={'EP':n}; env.update({'GEEKED_AUDIT_SHOTS':','.join(S[i][2] for i in idx)} if partial else {})
    need(run('node','render.mjs','stills',','.join(f'{S[i][0]+(S[i][1]-S[i][0])*.6:.3f}' for i in idx),td,'6',env=env),'The pictures did not draw; fix the error above')
    new=sorted(td.glob('*.jpg'))
    if len(new)!=len(idx): raise Stop('The pictures did not all come out.')
    for k,i in enumerate(idx): shutil.copyfile(new[k],d/f'{i:03d}_{S[i][0]+(S[i][1]-S[i][0])*.6:.2f}.jpg')
    if partial:
        for i,s in enumerate(S):
            if i not in idx: shutil.copyfile(next(old.glob(f'{i:03d}_*.jpg')),d/f'{i:03d}_{s[0]+(s[1]-s[0])*.6:.2f}.jpg')
    w,p=newpack(n,'stills',pict=pict(n)); sheets(w,'stills',[(f'{a:.1f} {says(n,a,b)}',f) for (a,b,_),f in zip(S,sorted(d.glob('*.jpg')))],4,(360,640),n,p)
    for f in sorted(d.glob('*.jpg')): shutil.copyfile(f, w/f.name)
    save(w/'pack.json',p)
    print(f"{len(S)} shots on {len(p['sheets'])} sheets in {w.relative_to(ROOT)}"+(f' ({len(idx)} redrawn: {", ".join(S[i][2] for i in idx)})' if partial else '')+". Look at them yourself first and fix what is plainly wrong."); brief(n,'stills')
def do_look(n,ts): d=ROOT/'out'/f'{n}-look'; shutil.rmtree(d,ignore_errors=True); need(run('node','render.mjs','stills',ts,d,'6',env={'EP':n,'GEEKED_AUDIT':'0'}),'The pictures did not draw'); print('\n'.join(str(f) for f in sorted(d.glob('*.jpg'))))
def alive(pid):
    if pid<=0: return False
    try: os.kill(pid,0)
    except OSError: return False
    try: return Path(f'/proc/{pid}/stat').read_text().rsplit(')',1)[1].split()[0]!='Z'  # Linux keeps finished jobs listed
    except OSError: return True
def soft(): return os.environ.get('GEEKED_GL')=='swiftshader' or (sys.platform!='darwin' and not Path('/dev/nvidia0').exists())
def do_render(n):
    for r in ('script','stills'):
        if not ok(n,r): raise Stop(f'The {r} vet has not passed yet.')
    drafted(n); e=ep(n); f=film(n); part=f.with_name(f'{n}.silent.mp4'); lg=f.with_name(f'{n}.log'); st=f.with_name(f'{n}.job.json'); f.parent.mkdir(exist_ok=True); S=str(CFG['samples'] or (8 if soft() else 24)); k=pict(n); job=load(st,{})
    if job.get('key')==k and job.get('done') and f.exists() and part.with_name(f'{n}.silent.shots.json').exists() and job.get('mix')==sha(e/'audio/mix.wav'): print(f'The film is ready: {f.relative_to(ROOT)}'); return
    if CFG['render']=='github': return github(n,S,k,f,part,st)
    if job.get('key')==k and part.exists() and part.with_name(f'{n}.silent.shots.json').exists():
        tmp=f.with_name(f'{n}.tmp.mp4'); need(run('ffmpeg','-v','error','-y','-i',part,'-i',e/'audio/mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',tmp,quiet=True),'Joining sound and picture failed'); tmp.replace(f); save(st,{**job,'done':True,'mix':sha(e/'audio/mix.wav')}); print(f'The film is ready: {f.relative_to(ROOT)}'); return
    if job.get('key')==k and alive(job.get('pid',-1)) and not job.get('done'): print('Still drawing. Last line: '+(lg.read_text().strip().split('\n') or [''])[-1]+f'\nRun ./geeked render {n} again later.'); return
    for x in (part,part.with_name(f'{n}.silent.shots.json')): x.unlink(missing_ok=True)
    p=subprocess.Popen(['node','render.mjs','video',str(part),S],cwd=ROOT,env={**os.environ,'EP':n},stdout=open(lg,'w'),stderr=subprocess.STDOUT,start_new_session=True); save(st,{'key':k,'pid':p.pid}); time.sleep(25); t=lg.read_text().strip()
    if p.poll() not in (None,0): raise Stop('Drawing failed:\n'+t[-800:]+'\nFinished pieces are kept; run it again.')
    if p.poll()==0: return do_render(n)
    print(f'Drawing in the background. {t.splitlines()[-1] if t else ""}\nRun ./geeked render {n} again to see progress. If this computer restarts, the same command carries on where it stopped.')
GH='https://github.com/rbdayq5-oss/geeked-autopilot.git'
def collect_render(n,k,f,part,st,b):
    f.parent.mkdir(exist_ok=True)
    for src,dst in ((f'{n}.mp4',f),(f'{n}.silent.shots.json',part.with_name(f'{n}.silent.shots.json'))):
        data=subprocess.run(['git','show',f'refs/remotes/cloud/{b}:{src}'],cwd=ROOT,capture_output=True,check=True).stdout
        if not data: raise Stop('The branch has an empty '+src)
        dst.write_bytes(data)
    save(st,{'key':k,'remote':True,'branch':b,'done':True,'mix':sha(ep(n)/'audio/mix.wav')})
    print(f'The film is ready: {f.relative_to(ROOT)} (from branch {b})')
def github(n,S,k,f,part,st):
    """Lets GitHub Actions draw the film on many computers at once (voice, sound, stills and the final mix happen there too). The finished film comes back on a branch of the public repository. This machine asks GitHub for the branch; the maker starts the workflow."""
    b=f'render-{n}-{k[:10]}'; run('git','fetch','-q',GH,f'+refs/heads/{b}:refs/remotes/cloud/{b}',quiet=True)
    if run('git','rev-parse','-q','--verify',f'refs/remotes/cloud/{b}',quiet=True).returncode==0: return collect_render(n,k,f,part,st,b)
    job=load(st,{})
    if job.get('remote') and job.get('key')==k: print(f'GitHub is still making the film (branch {b} is not ready). Run ./geeked render {n} again later.'); return
    save(st,{'key':k,'remote':True,'branch':b}); save(ROOT/'jobs'/f'render-{n}.json',{'episode':n,'samples':S,'branch':b,'key':k,'mode':'film'})
    print(f'CLOUD DISPATCH: mode=film episode={n} samples={S} branch={b} key={k}')
def do_patch(n,names):
    drafted(n); e=ep(n); f=film(n); part=f.with_name(f'{n}.silent.mp4'); st=f.with_name(f'{n}.job.json'); job=load(st,{})
    sj=part.with_name(f'{n}.silent.shots.json')
    if not f.exists() or not sj.exists() or not job.get('branch'): raise Stop('There is no finished film to patch yet. Run ./geeked render '+n)
    old=job['branch']; S=load(sj); have=[x[2] for x in S]; want=[x.strip() for x in names.split(',') if x.strip()]
    bad=[x for x in want if x not in have]
    if not want or bad: raise Stop('Name the shots to redraw, comma separated, from: '+', '.join(have)+(f'. Unknown: {bad}' if bad else ''))
    if not (e/'audio/mix.wav').exists(): raise Stop('The sound is not here. Collect the sound branch first.')
    k=pict(n); b=f'render-{n}-{k[:10]}'
    if b==old: raise Stop('The shots or timeline did not change, so there is nothing new to draw. Edit the shot first.')
    run('git','fetch','-q',GH,f'+refs/heads/{b}:refs/remotes/cloud/{b}',quiet=True)
    if run('git','rev-parse','-q','--verify',f'refs/remotes/cloud/{b}',quiet=True).returncode==0: return collect_render(n,k,f,part,st,b)
    save(st,{'key':k,'remote':True,'branch':b,'patch':True})
    save(ROOT/'jobs'/f'render-{n}.json',{'episode':n,'samples':str(CFG['samples'] or (8 if soft() else 24)),'branch':b,'from':old,'shots':','.join(want),'key':k,'mode':'patch'})
    print(f'CLOUD DISPATCH: mode=patch episode={n} branch={b} from={old} shots={",".join(want)} key={k}')
# ---------------------------------------------------------------- the finished film
def read(video,w,h,colour=False):
    import numpy as np
    z=w*h*(3 if colour else 1); p=subprocess.Popen(['ffmpeg','-v','error','-nostdin','-i',str(video),'-vf',f'scale={w}:{h}:flags=area','-f','rawvideo','-pix_fmt','rgb24' if colour else 'gray','-'],stdout=subprocess.PIPE)
    while len(b:=p.stdout.read(z))==z: yield np.frombuffer(b,np.uint8).reshape((h,w,3) if colour else (h,w))
    p.wait()
def check_film(n):
    import numpy as np
    f=film(n); e=ep(n); bad=[]; j=json.loads(need(run('ffprobe','-v','error','-show_entries','stream=codec_name,codec_type,width,height,pix_fmt,r_frame_rate,sample_rate:format=duration','-of','json',f,quiet=True),'The film cannot be read').stdout); v=next(s for s in j['streams'] if s['codec_type']=='video'); a=next((s for s in j['streams'] if s['codec_type']=='audio'),None); D=float(j['format']['duration']); tl=load(e/'timeline.json')
    if (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],v['pix_fmt'])!=(1080,1920,'24/1','h264','yuv420p'): bad.append(f"the picture is {v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']} {v['pix_fmt']}; it has to be 1080x1920, 24 fps, h264, yuv420p")
    if not a or a['codec_name']!='aac': bad.append('the sound is missing or not aac')
    lo,hi=CFG['seconds']
    if not lo<=D<=hi: bad.append(f'the film is {D:.1f} s; it has to be {lo} to {hi} s')
    if abs(D-tl['duration'])>.25: bad.append(f"the film is {D:.1f} s but the sound plan is {tl['duration']:.1f} s; render again")
    g=np.stack(list(read(f,90,160))).astype(np.int16); mv=np.abs(np.diff(g,axis=0)).mean((1,2)); S=load(f.with_name(f'{n}.silent.shots.json')); bad+=check_shots(S,tl['duration'])
    def runs(x,k):
        s=None
        for i,o in enumerate([*x,False]):
            if o and s is None: s=i
            if not o and s is not None:
                if i-s>=k: yield s/24,i/24
                s=None
    bad+=[f'black picture at {x:.1f}-{y:.1f} s' for x,y in runs(g.max((1,2))<24,2)]+[f'the picture is frozen at {x:.1f}-{y:.1f} s' for x,y in runs(mv<.02,12)]
    c=g.reshape(len(g),10,16,9,10).mean((2,4)); cv=np.abs(np.diff(c,axis=0)).mean((1,2))  # big blocks, so camera shake does not count
    bad+=[f'one wrong frame flashes at {i/24:.2f} s' for i in range(1,len(g)-1) if min(cv[i-1],cv[i])>10 and np.abs(c[i+1]-c[i-1]).mean()<.35*min(cv[i-1],cv[i])]
    r=subprocess.run(['ffmpeg','-nostats','-i',str(f),'-af','ebur128=peak=true,silencedetect=n=-45dB:d=0.7','-f','null','-'],capture_output=True,text=True).stderr; I=float(re.findall(r'I:\s*(-?[\d.]+) LUFS',r)[-1]); pk=float(re.findall(r'Peak:\s*(-?[\d.]+) dBFS',r)[-1])
    if not -15.5<=I<=-12.5: bad.append(f'loudness is {I} LUFS; it has to be about -14')
    if pk>-.5: bad.append(f'the sound peaks at {pk} dB')
    bad+=[f'silence at {float(x):.1f} s' for x in re.findall(r'silence_start: ([\d.]+)',r)]; m=load(e/'audio/levels.json')['voice_over_music_db']
    if not 4<=m<=14: bad.append(f'the music is {m} dB under the voice; remove music_db from mix.json to set it automatically')
    c=tl['captions']; gap=[x['e'] for x,y in zip(c,c[1:]) if y['s']-x['e']>.9]
    if gap: bad.append(f'no words on screen after {gap[0]:.1f} s')
    return bad,S,g,D
def do_film(n):
    import numpy as np; from PIL import Image
    f=film(n)
    if not f.exists(): raise Stop('There is no film yet. Run: ./geeked render '+n)
    if load(f.with_name(f'{n}.job.json'),{}).get('key')!=pict(n): raise Stop('The pictures or the voice changed after this film was made. Render again.')
    if load(f.with_name(f'{n}.job.json'),{}).get('mix')!=sha(ep(n)/'audio/mix.wav'): raise Stop('The sound changed after this film was made. Run ./geeked render '+n+' again.')
    bad,S,g,D=check_film(n)
    if bad: raise Stop('The film fails the machine check. Fix these before any reviewer looks:\n'+'\n'.join('  - '+b for b in bad))
    small={nm:g[int(a*24):max(int(a*24)+1,int(b*24))][[0,-1]] if int(b*24)<=len(g) else g[[min(int(a*24),len(g)-1),-1]] for a,b,nm in S}; seen=ep(n)/'vet'/'seen.npz'; old=dict(np.load(seen)) if seen.exists() else {}; lp=last(n,'picture'); hot=[[float(x) for x in re.findall(r'\d+(?:\.\d+)?',o['time'])] for o in (lp or {}).get('open',[])]
    todo=[s for s in S if not lp or s[2] not in old or old[s[2]].shape!=small[s[2]].shape or np.abs(old[s[2]]-small[s[2]]).mean()>.6 or any(h and min(h)<=s[1] and max(h)>=s[0] for h in hot)] or S[:1]
    w,p=newpack(n,'film',key=sha(f),seconds=round(D,2),shots=[x[2] for x in todo]); want={}
    for a,b,nm in todo:
        for t in (a+(b-a)*.35,b-.06): want[min(len(g)-1,int(t*24))]=(a,b,nm)
    half=sorted({min(len(g)-1,round(i*12)) for i in range(int(len(g)/12)+1)}|{5,len(g)-1}); big,tiny={},{}
    for i,fr in enumerate(read(f,360,640,True)):
        if i in want: big[i]=Image.fromarray(fr)
        if i in half: tiny[i]=Image.fromarray(fr).resize((240,426),Image.LANCZOS)
    half=[i for i in half if i in tiny]
    sheets(w,'picture',[(f'{i/24:.1f} {says(n,want[i][0],want[i][1])}',big[i]) for i in sorted(big)],4,(360,640),n,p); sheets(w,'viewer',[(f'{i/24:.1f} s',tiny[i]) for i in half],6,(240,426),n,p); save(w/'pack.json',p); np.savez(w/'small.npz',**small)
    print(f'The film passes the machine check: {D:.1f} s, {len(S)} shots. Sheets are in {w.relative_to(ROOT)} ({len(todo)} of {len(S)} shots need the picture vet).')
    for r in ('picture','viewer'): brief(n,r)
# ---------------------------------------------------------------- reviews
def gaps(rv,D):
    q=rv.get('questions')
    if not isinstance(q,list) or not q: raise Stop('The viewer review needs "questions": [{"from","to","question"}] covering the whole film')
    out=[]; at=0.; m=lambda a,b:{'level':'must','time':f'{a:.1f}-{b:.1f}','problem':'nothing to wait for here','fix':'open a new question before this stretch'}
    for s in sorted(q,key=lambda s:float(s.get('from',0))):
        if len(str(s.get('question','')).split())<3: continue
        if float(s['from'])>at+.3: out.append(m(at,float(s['from'])))
        at=max(at,float(s['to']))
    if at<D-.5: out.append(m(at,D))
    if len(rv.get('weakest',[]))<3: raise Stop('The viewer review needs "weakest": the 3 weakest moments, even when they are fine')
    return out
def do_submit(role,path,n):
    if role not in ROLES: raise Stop(f'ROLE is one of {ROLES}')
    rv=load(path); v=ep(n)/'vet'
    if not isinstance(rv,dict) or rv.get('made_this_video') is not False or not str(rv.get('reviewer','')).strip(): raise Stop('The review needs "reviewer" and "made_this_video": false. Whoever made the video cannot vet it.')
    N=rv.get('notes')
    if not isinstance(N,list): raise Stop('The review needs "notes": a list, empty if nothing needs fixing')
    for x in N:
        if not isinstance(x,dict) or x.get('level') not in POINTS or not all(str(x.get(k,'')).strip() for k in ('time','problem','fix')): raise Stop('Every note needs "level" (must, should or nit), "time" (seconds, or the line id for a script), "problem" and "fix"')
    extra=[]; entry={'role':role,'reviewer':rv['reviewer'],'key':key(n,role)}
    if role=='script':
        bad=check_script(n)
        if bad: raise Stop('The script does not pass the machine check: '+bad[0])
        ids=[l['id'] for l in load(ep(n)/'script.json')['lines']]; ch={c.get('line'):str(c.get('waiting_for','')) for c in rv.get('chain',[]) if isinstance(c,dict)}
        if set(ch)!=set(ids): raise Stop(f'"chain" needs one entry for every line id. Missing: {sorted(set(ids)-set(ch))[:6]}')
        extra+=[{'level':'must','time':i,'problem':'nothing to wait for after this line','fix':'open the next question before this one is answered'} for i in ids[:-1] if len(ch[i].split())<3]
        try: hs=float(rv['hook_seconds'])
        except (KeyError,TypeError,ValueError): raise Stop('The script review needs "hook_seconds": seconds until the story grabs you')
        entry['hook_seconds']=hs
        if hs>3: extra.append({'level':'must','time':ids[0],'problem':f'it takes {hs:g} s to grab you','fix':'put the absurd part within the first 3 seconds'})
    else:
        w,p=lastpack(n,'stills' if role=='stills' else 'film')
        if not p: raise Stop('There are no sheets yet. Run: ./geeked '+('stills ' if role=='stills' else 'film ')+n)
        if (p['pict']!=pict(n)) if role=='stills' else (p['key']!=key(n,role)): raise Stop('The pictures changed after these sheets were made. Make new sheets first.')
        for nm,h in p['sheets'].items():
            if nm.startswith(role) and hashlib.sha256((p['salt']+nm+str(rv.get('codes',{}).get(nm,'')).strip().upper()).encode()).hexdigest()!=h: raise Stop(f'The code for {nm}.jpg is wrong or missing. Open {(w/nm).relative_to(ROOT)}.jpg and read the blue code at the top right. If you cannot see pictures, say so: you cannot do this vet.')
        for x in N:
            if not re.search(r'\d',str(x['time'])): raise Stop('"time" has to be seconds, such as "12.0-15.7"')
        entry['round']=p['round']
        if role=='viewer': extra=gaps(rv,p['seconds']); entry.update(questions=rv['questions'],weakest=rv['weakest'])
        if role in ('picture','viewer'):
            o=last(n,'viewer' if role=='picture' else 'picture')
            if o and o['key']==entry['key'] and o['reviewer']==rv['reviewer']: raise Stop('The picture vet and the viewer vet need two different reviewers.')
    lg=log(n); prev=last(n,role); ans={str(x.get('id')):x.get('status') for x in rv.get('previous',[]) if isinstance(x,dict)}; left=[]
    for o in (prev or {}).get('open',[]):
        if ans.get(o['id']) not in ('fixed','open'): raise Stop(f"Answer the earlier note {o['id']} in \"previous\" with \"fixed\" or \"open\": {o['problem']}")
        if ans[o['id']]=='open': left.append(o)
    turn=sum(r['role']==role for r in lg['rounds'])+1; found=left+[{'id':f'{role}{turn}-{i}',**x} for i,x in enumerate(N+extra,1)]; score=round(max(0,10-sum(POINTS[x['level']] for x in found)),1)
    passed=not any(x['level']=='must' for x in found) and (score>9 if role in ('script','viewer') else not found); entry.update(turn=turn,score=score,passed=passed,open=found); lg['rounds'].append(entry); save(v/'log.json',lg)
    if role=='picture': shutil.copyfile(w/'small.npz',v/'seen.npz')
    print(f"{role} vet, turn {turn}: {'PASS' if passed else 'FAIL'}, {score}/10"); [print(f"  {x['id']} [{x['level']}] {x['time']}: {x['problem']} -> {x['fix']}") for x in found]
    if not passed and turn>=MAX_ROUNDS: print(f'That was turn {turn}. Park this episode (./geeked park {n} "what kept failing") and start a new idea.')
def do_eyes(code=None):
    f=ROOT/'out/eyes.json'
    if not code:
        from PIL import Image
        (ROOT/'out').mkdir(exist_ok=True); p={'salt':secrets.token_hex(8),'sheets':{}}; sheets(ROOT/'out','eyes',[('a red square',Image.new('RGB',(360,360),(220,30,30)))],1,(360,360),'',p); save(f,p); print('Open out/eyes_1.jpg as a picture. Then run: ./geeked eyes CODE with the blue code you see in it.'); return
    p=load(f)
    if hashlib.sha256((p['salt']+'eyes_1'+code.strip().upper()).encode()).hexdigest()!=p['sheets']['eyes_1']: raise Stop('Wrong code. This agent or model cannot see pictures, so it cannot do the stills, picture or viewer vet. Use one that can.')
    print('Right. This agent can see pictures.')
# ---------------------------------------------------------------- what comes next
def do_next(n=None):
    E=ROOT/'episodes'; names=[n] if n else sorted(p.name for p in E.iterdir() if (p/'script.json').exists() and not (p/'vet/parked.json').exists() and not (p/'example').exists() and not (p/'vet/delivered.json').exists())
    if not names: print('No episode is open. Pick a new idea (read SCRIPT.md and ideas/USED.md), then: ./geeked new NAME'); return
    n=names[0]; e=ep(n); print(f'Episode {n}')
    if 'REPLACE' in (e/'script.json').read_text(): print(f'Write episodes/{n}/script.json. Rules: SCRIPT.md. Then: ./geeked script {n}'); return
    bad=check_script(n)
    if bad: print('Fix the script:\n'+'\n'.join('  - '+b for b in bad)); return
    def gate(r):
        s=state(n,r)
        if s=='passed': return False
        l=last(n,r)
        if l and not l['passed'] and l['turn']>=MAX_ROUNDS: print(f'The {r} vet failed {l["turn"]} times. ./geeked park {n} "why", then start a new idea.'); return True
        if s.startswith('failed'): print(f'The {r} vet failed. Fix ALL of these in one go, then have a fresh reviewer look again:'); [print(f"  {x['id']} [{x['level']}] {x['time']}: {x['problem']} -> {x['fix']}") for x in l['open']]
        return True
    if gate('script'): brief(n,'script'); return
    tl=load(e/'timeline.json',{}); T=load(e/'script.json')['lines']
    if [l['id'] for l in tl.get('lines',[])]!=[l['id'] for l in T] or any(not any(load(f,{}).get('line')==l['text'] for f in (e/'audio/takes').glob(l['id']+'_*.json')) for l in T) or load(e/'audio/heard.json',{'unclear':['?']})['unclear']: print(f'Make the sound: ./geeked voice {n}'); return
    try: drafted(n)
    except Stop as x: print(x,'\nRules and examples: SHOTS.md'); return
    w,p=lastpack(n,'stills')
    if gate('stills'):
        if not p or p['pict']!=pict(n): print(f'Make fresh sheets: ./geeked stills {n}')
        else: brief(n,'stills')
        return
    f=film(n); job=load(f.with_name(f'{n}.job.json'),{})
    if not f.exists() or job.get('key')!=pict(n) or job.get('mix')!=sha(e/'audio/mix.wav'): 
        for r in ('picture','viewer'): gate(r) if last(n,r) and not last(n,r)['passed'] else None
        print(f'Draw the film: ./geeked render {n}'); return
    w,p=lastpack(n,'film'); wait=[r for r in ('picture','viewer') if not ok(n,r)]
    if wait:
        if not p or p['key']!=key(n,'picture'): print(f'Check the film and make the sheets: ./geeked film {n}'); return
        nd=[r for r in wait if state(n,r)!='not done' and state(n,r).startswith('failed')]
        if [r for r in wait if r not in nd]: [brief(n,r) for r in wait if r not in nd]; return
        [gate(r) for r in nd]; print(f'After fixing: ./geeked look {n} SECONDS to check, then ./geeked render {n}'); return
    if not (e/'vet/delivered.json').exists(): print(f'Every gate passed. ./geeked deliver {n}'); return
    print('Delivered. '+(f'Post it: ./geeked post {n}' if CFG.get('post',{}).get('on') and not (e/'vet/posted.json').exists() else 'Nothing left to do.'))
def do_status(n):
    print('  machine check:','passed' if not check_script(n) else 'failed'); [print(f'  {r} vet: {state(n,r)}'+(f", {last(n,r)['score']}/10 after {last(n,r)['turn']} round(s)" if last(n,r) else '')) for r in ROLES]
def do_new(n):
    e=ep(n)
    if e.exists(): raise Stop(f'{n} already exists.')
    e.mkdir(); [shutil.copyfile(ROOT/'templates'/f,e/f) for f in ('script.json','mix.json','post.json')]; print(f'Started episodes/{n}. Now write script.json, following SCRIPT.md. Then: ./geeked script {n}')
def used(n,why):
    f=ROOT/'ideas/USED.md'; f.write_text(f.read_text()+f"- {n}: {load(ep(n)/'script.json')['lines'][0]['text']} ({why})\n")
def do_deliver(n):
    left=[f'{r} vet: {state(n,r)}' for r in ROLES if not ok(n,r)]
    if left: raise Stop('NOT DELIVERED. '+'; '.join(left))
    f=film(n); D=(ROOT/CFG['deliver_to']); D.mkdir(parents=True,exist_ok=True); t=D/f'{n}.mp4'
    if t.exists() and sha(t)!=sha(f): raise Stop(f'There is already a different {t.name} in {D}. Nothing was copied.')
    if not t.exists(): shutil.copyfile(f,t)
    first=not (ep(n)/'vet/delivered.json').exists(); save(ep(n)/'vet/delivered.json',{'file':str(t),'sha256':sha(t)}); first and used(n,'made'); print(f'Delivered: {t}')
def do_park(n,why): save(ep(n)/'vet/parked.json',{'why':why}); used(n,'parked: '+why); print(f'{n} is parked. Start a new idea.')
def do_song(f): need(run(PY,'tools/set_music.py',f),'The song could not be installed'); 
def do_doctor():
    bad=[]; say=lambda k,o,x='': (print(f"  {'ok ' if o else 'NO '} {k} {x}"),bad.append(k) if not o else None)
    for c in ('ffmpeg','ffprobe','node'): say(c,shutil.which(c) is not None)
    say('3D library',(ROOT/'node_modules/three').exists()); say('narrator voice clip',(ROOT/'assets/narrator_ref.wav').exists()); M=Path(os.environ.get('KOKORO_DIR',ROOT/'models')); say('side voices',(M/'kokoro-v1.0.onnx').exists() and (M/'voices-v1.0.bin').exists()); say('song',(ROOT/'assets/voyage_trending.wav').exists(),'' if (ROOT/'assets/voyage_trending.wav').exists() else 'run ./geeked song FILE')
    gb=os.sysconf('SC_PHYS_PAGES')*os.sysconf('SC_PAGE_SIZE')/1e9; say('memory',gb>7.5,f'{gb:.0f} GB (the voice needs 8)'); say('disk',shutil.disk_usage(ROOT).free>6e9,f'{shutil.disk_usage(ROOT).free/1e9:.0f} GB free')
    if shutil.which('node') and (ROOT/'node_modules/three').exists():
        x=sorted(p.parent.name for p in (ROOT/'episodes').glob('*/timeline.json')); S=CFG['samples'] or (8 if soft() else 24); r=run('node','render.mjs','stills','5,5.05,26,26.05,40,40.05',ROOT/'out/doctor',S,env={'EP':x[0]},quiet=True) if x else None; m=re.search(r'(\d+) ms each',r.stdout) if r else None; say('drawing',bool(m),'' if m else (r.stdout+r.stderr)[-500:] if r else 'no episode to test with')
        if m: h=int(m[1])*1550/3.6e6; print(f"      about {h*60:.0f} minutes of drawing per video on this computer ({'processor only' if soft() else 'graphics chip'})"); h>6 and print('      That is slow. Set "render": "github" in autopilot.json to let GitHub Actions share the work (see CLOUD.md).')
    if bad: raise Stop('Not ready: '+', '.join(bad))
    print('Ready.')
def main(a):
    if not a or a[0] in ('help','-h','--help'): print(__doc__); return
    c,*r=a
    if c=='post': from post import main as P; return P(r,ROOT,CFG)
    F={'doctor':do_doctor,'song':do_song,'new':do_new,'next':do_next,'script':do_script,'voice':do_voice,'mix':mix,'draft':do_draft,'stills':do_stills,'look':do_look,'render':do_render,'patch':do_patch,'film':do_film,'eyes':do_eyes,'submit':do_submit,'status':do_status,'deliver':do_deliver,'park':do_park}
    if c not in F: raise Stop(f'No command called {c}. ./geeked help')
    if c not in ('doctor','song','new','eyes','submit') and r and not (ep(r[0])/'script.json').exists(): raise Stop(f'No episode called {r[0]}')
    try: F[c](*r)
    except TypeError as x:
        if 'positional argument' in str(x): raise Stop(f'{c} needs other arguments. ./geeked help')
        raise
if __name__=='__main__':
    try: main(sys.argv[1:])
    except Stop as x: print(x); sys.exit(1)
