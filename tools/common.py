"""Shared by the voice and sound tools: picks what this computer can run (Apple chip, graphics card or plain processor)."""
import os,re,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_CAST={'M':{'voice':'af_heart','speed':.98,'fx':'speaker'},'G':{'voice':'am_puck','speed':1.0},'O':{'voice':'bf_alice','speed':1.0,'fx':'old'}}
def cast_of(sc): return {**DEFAULT_CAST,**sc.get('cast',{})}
def device():
    if os.environ.get('GEEKED_DEVICE'): return os.environ['GEEKED_DEVICE']
    import torch
    return 'cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() else 'cpu'
_m=None
def asr(x):
    """x: 16 kHz mono float32. Returns (text, [{w,s,e}])."""
    global _m
    if sys.platform=='darwin' and os.environ.get('GEEKED_ASR')!='faster':
        import mlx_whisper
        t=mlx_whisper.transcribe(x,path_or_hf_repo='mlx-community/whisper-large-v3-turbo',word_timestamps=True,language='en',condition_on_previous_text=False)
        return t['text'],[{'w':w['word'].strip(),'s':float(w['start']),'e':float(w['end'])} for s in t['segments'] for w in s['words']]
    from faster_whisper import WhisperModel
    if _m is None:
        import torch; g=torch.cuda.is_available(); _m=WhisperModel(os.environ.get('GEEKED_WHISPER','large-v3-turbo' if g else 'small.en'),device='cuda' if g else 'cpu',compute_type='float16' if g else 'int8')
    seg=list(_m.transcribe(x,language='en',word_timestamps=True,condition_on_previous_text=False,beam_size=5)[0])
    return ''.join(s.text for s in seg),[{'w':w.word.strip(),'s':float(w.start),'e':float(w.end)} for s in seg for w in s.words]
NUM={str(i):w for i,w in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split())}
NUM.update({str(10*i):w for i,w in zip(range(3,11),'thirty forty fifty sixty seventy eighty ninety hundred'.split())})
def norm(s):
    s=re.sub(r'\d+',lambda m:' '+NUM.get(m[0],m[0])+' ',s.lower().replace('-',' ').replace('’',"'")); return re.sub(r'[^a-z0-9 ]','',s).split()
