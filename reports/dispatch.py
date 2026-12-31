from pathlib import Path
import numpy as np, wave, io, base64, json
root=Path(__file__).parent
rate=24000
def read(i,start,end):
 x=np.fromfile(root/(str(i)+'.pcm'),dtype='<i2')[round(rate*start):round(rate*end)].astype(float)/32768
 return x-x.mean()
def render(x,loop=0,fade=.18):
 if loop:
  n=int(rate*loop)
  f=np.linspace(0,1,n)
  x[:n]=x[:n]*np.sqrt(f)+x[-n:]*np.sqrt(1-f)
  x=x[:-n]
 else:
  x[:48]*=np.linspace(0,1,48)
  n=int(rate*fade)
  x[-n:]*=np.linspace(1,0,n)
 raw=io.BytesIO()
 with wave.open(raw,'wb') as w:
  w.setparams((1,2,rate,0,'NONE',''))
  w.writeframes((x*28500/max(abs(x))).astype('<i2').tobytes())
 return base64.b64encode(raw.getvalue()).decode()
out={
 'lift':render(read(182794,.578,1.88),fade=.55),
 'lift2':render(read(182794,7.264,8.6),fade=.48),
 'crack':render(read(162261,0,1.165)),
 'debris':render(read(475780,.041,4.6),fade=2.45),
 'rotor':render(read(184412,0,6),.16),
 'siren':render(read(882916,.03,4.31),.21),
 'alert':render(read(536773,0,.91))}
(root/'dispatch.json').write_text(json.dumps(out))

