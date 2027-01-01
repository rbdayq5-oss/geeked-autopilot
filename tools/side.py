"""Side characters' voices (Kokoro). Runs in its own small environment. stdin: [{file,text,voice,speed}]"""
import json,shutil,sys,tempfile,espeakng_loader,soundfile as sf
from kokoro_onnx import Kokoro,EspeakConfig
M=sys.argv[1]; d=tempfile.mkdtemp(prefix='es')  # the speech data must sit at a short path: long ones are cut off and fail, and links are followed
try:
    shutil.copytree(espeakng_loader.get_data_path(),d+'/d'); k=Kokoro(f'{M}/kokoro-v1.0.onnx',f'{M}/voices-v1.0.bin',espeak_config=EspeakConfig(lib_path=espeakng_loader.get_library_path(),data_path=d+'/d'))
    for x in json.load(sys.stdin): a,sr=k.create(x['text'],voice=x['voice'],speed=x['speed'],lang='en-gb' if x['voice'][0]=='b' else 'en-us'); sf.write(x['file'],a,sr)
finally: shutil.rmtree(d,ignore_errors=True)
