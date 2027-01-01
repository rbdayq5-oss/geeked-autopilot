"""Posts or schedules a film that passed every gate, through upload-post.com. The key comes from the secret UPLOAD_POST_API_KEY and is never printed.
usage: ./geeked post NAME [--at 2027-01-05T18:00:00] [--dry-run]     without --at it takes the next free slot from autopilot.json"""
import datetime as dt,hashlib,json,os,sys,urllib.error,urllib.parse,urllib.request,uuid
from pathlib import Path
from zoneinfo import ZoneInfo
def call(req):
    try:
        with urllib.request.urlopen(req,timeout=900) as r: return r.status,json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        try: return e.code,json.loads(e.read())
        except ValueError: return e.code,{}
def main(a,ROOT,CFG):
    dry='--dry-run' in a; at=a[a.index('--at')+1] if '--at' in a else None; n=a[0] if a and not a[0].startswith('--') else sys.exit('Which episode?'); e=ROOT/'episodes'/n; P=CFG.get('post',{}); d=e/'vet/delivered.json'; done=e/'vet/posted.json'
    if not d.exists(): sys.exit('Not posted: this film has not been delivered, so it has not passed every gate.')
    D=json.loads(d.read_text()); f=Path(D['file']); raw=f.read_bytes() if f.exists() else b''
    if hashlib.sha256(raw).hexdigest()!=D['sha256']: sys.exit('Not posted: the file is not the one that passed the gates.')
    if done.exists(): sys.exit('Already sent: '+done.read_text())
    if not dry and not P.get('on'): sys.exit('Posting is off. The owner turns it on with "on": true under "post" in autopilot.json.')
    tz=ZoneInfo(P.get('timezone','America/New_York')); now=dt.datetime.now(tz)
    if at: when=dt.datetime.fromisoformat(at).replace(tzinfo=tz)
    else:
        taken={json.loads(x.read_text()).get('at') for x in (ROOT/'episodes').glob('*/vet/posted.json')}; slots=[dt.datetime.combine(now.date()+dt.timedelta(days=i),dt.time.fromisoformat(t),tz) for i in range(365) for t in sorted(P.get('times',['18:00']))]; when=next(s for s in slots if s>now+dt.timedelta(minutes=30) and s.replace(tzinfo=None).isoformat() not in taken)
    w=when.replace(tzinfo=None).isoformat(); c=json.loads((e/'post.json').read_text())
    if 'REPLACE' in c['caption']: sys.exit('Write the caption in post.json first.')
    text=c['caption']+'\n\n'+' '.join(c['hashtags']); F=[('user',P.get('profile','')),*[('platform[]',p) for p in P.get('platforms',[])],('title',text),('description',text),('scheduled_date',w),('timezone',str(tz)),('is_ai_generated','true'),('external_id',n)]
    print(f'{f.name} -> {", ".join(P.get("platforms",[]))} at {w} {tz}, labelled as AI-made\n{text}')
    if dry: print('Dry run: nothing was sent.'); return
    k=os.environ.get('UPLOAD_POST_API_KEY') or sys.exit('The secret UPLOAD_POST_API_KEY is not set.'); base=os.environ.get('UPLOAD_POST_URL','https://api.upload-post.com')
    if not P.get('profile') or not P.get('platforms'): sys.exit('Fill in "profile" and "platforms" under "post" in autopilot.json.')
    b=uuid.uuid4().hex; body=b''.join(f'--{b}\r\nContent-Disposition: form-data; name="{x}"\r\n\r\n{y}\r\n'.encode() for x,y in F)+f'--{b}\r\nContent-Disposition: form-data; name="video"; filename="{n}.mp4"\r\nContent-Type: video/mp4\r\n\r\n'.encode()+raw+f'\r\n--{b}--\r\n'.encode()
    s,r=call(urllib.request.Request(base+'/api/upload',body,{'Authorization':'Apikey '+k,'Content-Type':'multipart/form-data; boundary='+b,'Idempotency-Key':f'geeked-{n}-{D["sha256"][:16]}'}))
    if s not in (200,201,202) or r.get('success') is False: sys.exit(f'The posting service said no ({s}): {json.dumps(r)[:500]}\nThe same command is safe to run again: it cannot post twice.')
    done.write_text(json.dumps({'at':w,'job_id':r.get('job_id'),'request_id':r.get('request_id'),'platforms':P['platforms']})); print('Scheduled. Job:',r.get('job_id') or r.get('request_id'))
