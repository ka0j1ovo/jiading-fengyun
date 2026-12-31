from pathlib import Path
import wave,numpy as np
def read(f):
 with wave.open(str(f)) as a:
  rate=a.getframerate()
  raw=a.readframes(a.getnframes())
  if a.getsampwidth()==3:
   u=np.frombuffer(raw,np.uint8).astype(np.int32).reshape(-1,3)
   x=(u[:,0]+(u[:,1]<<8)+(u[:,2]<<16))<<8
   x=x.astype(float)/2**31
  else:x=np.frombuffer(raw,'<i2').astype(float)/32768
  return x.reshape(-1,a.getnchannels()).mean(axis=1),rate
import json,base64,io
root=Path(__file__).parent
def clip(name,start,end,duration,tail=False):
 x,r=read(root/name)
 s=round(start*r);seg=x[s:round(end*r)]
 onset=np.argmax(abs(seg)>.14*max(abs(seg)))+s
 first=onset+int(r*(.09 if tail else -.002))
 v=x[first:first+round(duration*r)]
 v=np.convolve(v,np.hanning(8)/3.5,'same')[::2]
 v[:64]*=np.linspace(0,1,64)
 v[-3600:]*=np.linspace(1,0,3600)
 b=io.BytesIO()
 with wave.open(b,'wb') as w:
  w.setparams((1,2,48000,0,'NONE',''))
  w.writeframes((v*(30700/max(abs(v)))).astype('<i2').tobytes())
 return base64.b64encode(b.getvalue()).decode()
out=[[base64.b64encode((root/(k+f)).read_bytes()).decode() for f in ['-report-0.wav','-report-1.wav','-tail-0.mp3']] for k in ['p226','mp5']]
out.append([clip('D_32P.wav',0,3,.37),clip('D_32P.wav',4,7,.37),clip('D_24P.wav',0,2,1.28,True)])
(root/'takes.json').write_text(json.dumps(out))

