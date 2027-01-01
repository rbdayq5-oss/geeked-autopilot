"""Install the background song once: saves it from the trending part onward, singing included, as assets/voyage_trending.wav.
usage: set_music.py <full song file> [--at 15.978] [--out file.wav]   (15.978 = where the viral videos start the original recording)"""
import argparse,os,subprocess,numpy as np,soundfile as sf
p=argparse.ArgumentParser(); p.add_argument('song'); p.add_argument('--at',type=float,default=15.978); p.add_argument('--out'); a=p.parse_args()
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out=a.out or f'{root}/assets/voyage_trending.wav'; SR=44100; RMS_DB=-18.2
raw=subprocess.run(['ffmpeg','-v','error','-i',a.song,'-map','0:a:0','-ac','2','-ar',str(SR),'-f','f32le','-'],check=True,capture_output=True).stdout
x=np.frombuffer(raw,np.float32).reshape(-1,2)[int(a.at*SR):][:180*SR].copy(); assert len(x)>60*SR,'need the full song: less than 60 s left after the start point'
x*=10**((RMS_DB-20*np.log10(np.sqrt((x[:60*SR]**2).mean())))/20); f=int(.005*SR); x[:f]*=np.linspace(0,1,f)[:,None]
sf.write(out,x,SR,subtype='FLOAT'); print(f'music starts at {a.at:.2f}s of the song, {len(x)/SR:.0f}s saved to {out}')
