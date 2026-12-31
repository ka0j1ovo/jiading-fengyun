import {s,T,V,$} from './campus.js'
import {block,group} from './actors.js'

export function radio(api,print){
 const {player,life,blocked,notify,beep}=api
 const root=group(s)
 for(const [x,z] of [[120,29],[118,24],[118,31],[114,28]]){
  root.position.set(x,0,z)
  if(!blocked(x,z,1.7))break
 }
 const p=root.position,station=group(root)
 block(station,0,.47,0,1.78,.94,.78,0x23565d)
 block(station,0,.97,0,1.98,.08,.9,0xc08e59)
 const title=print(station,['校园广播台','ON AIR'],1.24,.66,.47,'#163646',43,'#ffe598');title.position.z=.41
 for(const d of [-1,1]){
  block(station,d*.73,1.31,0,.39,.62,.41,0x12222d)
  for(const y of [1.2,1.46]){
   const cone=new T.Mesh(new T.CylinderGeometry(.139,.067,.094,24),new T.MeshStandardMaterial({color:0x82949b}))
   cone.position.set(d*.73,y,.22);cone.rotation.x=1.57;station.add(cone)
  }
 }
 block(station,0,1.05,.06,.84,.1,.48,0x273642)
 for(let i=-3;i<=3;i++)block(station,i*.1,1.12,.11+.045*Math.sin(i),.06,.06,.097,i<0?0xfec251:0xd7e7e9)
 block(station,.25,1.32,-.1,.032,.57,.032,0x202329)
 block(station,.25,1.62,-.03,.101,.11,.25,0x475969,.05)
 const lamp=block(station,-.32,1.14,-.08,.18,.06,.07,0x992033)
 lamp.material=new T.MeshBasicMaterial({color:0x88221d})
 const programs=[
 ['寻猫启事','寻猫启事。有只橘猫又钻进操场了。小橘，听见没有？开饭啦！'],
 ['失物招领','失物招领。捡到一只左脚的球鞋。请失主带右脚那只，到广播台核对。'],
 ['河岸提醒','南岸的三处钓台已经开放。上次钓走水桶的同学，请把桶还给保洁阿姨。']
 ]
 let channel=0,remaining=0,speech=null
 const synth=window.speechSynthesis
 function stop(){
  if(speech&&synth)synth.cancel()
  speech=null;remaining=0;lamp.material.color.setHex(0x88221d)
 }
 function air(){
  if(remaining)return stop()
  remaining=12;lamp.material.color.setHex(0xff3929);beep(542,.13)
  const line=programs[channel][1]
  life.news='校园广播 · '+line
  const voice=synth?.getVoices().find(v=>v.localService&&/^zh[-_]CN/i.test(v.lang))
  if(voice&&Number($('vol').value)>0){
   speech=new SpeechSynthesisUtterance(line);speech.lang=voice.lang;speech.voice=voice
   speech.volume=Number($('vol').value)*Number($('ambientVol').value)
   synth.speak(speech)
  }
  api.listen(p,channel)
 }
 function offer(fn){
  if(player.distanceTo(p)>3)return
  fn(p,1.66,.75,3,'切台 · '+programs[channel][0],()=>{stop();channel=(channel+1)%programs.length;notify(programs[channel][0])})
  fn(p,1.66,.75,3,remaining?'停止播音':'开始播音',air,'F')
 }
 function step(dt){
  if(remaining<=0)return
  remaining-=dt
  const distance=player.distanceTo(p)
  if(remaining<=0||distance>35||api.danger()){stop();return}
  if(!speech&&Math.floor(remaining*6)!==Math.floor((remaining+dt)*6))api.chirp(channel,Math.floor(remaining*6),1-distance/35)
  if(channel===0)for(const k of api.cats){
   if(k.dead||k.scared||k.feeding)continue
   const a=k.root.position,d=a.distanceTo(p)
   if(d<1.7||d>32)continue
   const dir=p.clone().sub(a).normalize(),b=a.clone().addScaledVector(dir,dt*3.2)
   if(!blocked(b.x,b.z,.15)){a.copy(b);k.root.rotation.y=Math.atan2(-dir.x,-dir.z)}
  }
 }
 return {p,air,offer,stop,step,label:()=>remaining?'校园广播　'+programs[channel][1]:''}
}
