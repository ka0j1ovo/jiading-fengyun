const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
import {acoustics as dispatchSpace} from './acoustics.js'
import {fieldAudio,roadAudio} from './field-audio.js'
window.recheck=async()=>{
 const ok=(x,msg)=>{if(!x)throw Error(msg)}
 await guns.ready
 active=begun=true;reset();$('home').hidden=true;$('hud').hidden=false
 const audio=new OfflineAudioContext(1,96000,48000)
 await guns.init(audio)
 for(let i=0;i<5;i++)ok(guns.buffers[i]?.length>100,'decode '+i)
 for(let i=0;i<3;i++)ok(guns.play(audio,audio.destination,i,.25),'play')
 const buf=await audio.startRendering()
 ok(buf.getChannelData(0).some(v=>Math.abs(v)>.04),'silent')
 const road=new OfflineAudioContext(1,24000,24000)
 const loop=roadAudio(road,{traffic:road.destination,world:road.destination})
 await fieldAudio(road).ready
 ok(Object.keys(fieldAudio(road).clips).length===33,'world clips')
 ok(loop({speed:12},true,true,.8),'engine')
 const sampleRoad=await road.startRendering()
 ok(sampleRoad.getChannelData(0).some(x=>Math.abs(x)>.01),'road silent')
 const soundDemo=[]
 for(let i=0;i<3;i++){
  const offline=new OfflineAudioContext(1,48000,24000)
  const bus=offline.createGain();bus.connect(offline.destination)
  guns.play(offline,bus,i,.52)
  const out=await offline.startRendering()
  soundDemo.push(...out.getChannelData(0))
 }
 window.preview=soundDemo
 const reel=[]
 for(const kind of ['launch','siren','rotor','blast']){
  const d=new OfflineAudioContext(1,kind==='blast'?120000:72000,24000)
  const space=dispatchSpace(d,d.destination)
  await space.ready
  if(kind==='launch'||kind==='blast')guns.play(d,d.destination,kind==='launch'?3:4,.71)
  else{
   const source={x:0,y:15,z:-9}
   space.update(0,-1,{x:0,y:0,z:0},0,kind==='siren'?[{v:{root:{visible:true,position:source}}}]:[],5,()=>false,[],()=>{},kind==='rotor'?source:null)
  }
  const pcm=(await d.startRendering()).getChannelData(0)
  ok(pcm.some(v=>Math.abs(v)>.03),kind+' output')
  for(let i=0;i<pcm.length;i++)reel.push(pcm[i]*Math.min(1,(pcm.length-i)/6500))
 }
 window.dispatchSamples=reel
 const demo=new OfflineAudioContext(1,24000*8,24000)
 await loadFoley(demo,demo.destination)
 const rows=[['pavement0',0],['pavement1',.39],['pavement2',.77],['pavement3',1.16],['mechanism',1.75],['hit_post0',2.6],['crumple_mid0',3.6],['window_burst0',4.7],['hit_tree_mid1',6.18]]
 for(const [id,t] of rows){
  const a=demo.createBufferSource();a.buffer=fieldAudio(demo).clips[id]
  a.connect(demo.destination);a.start(t)
 }
 window.folio=Array.from((await demo.startRendering()).getChannelData(0))
 player.set(98,0,16);camYaw=angle=0;pitch=.18
 const o=walkers[0],m=o.p.root
 m.position.set(98,0,13.3);m.visible=true;o.pause=0;o.offDuty=false
 time=18;request.tick(time,true)
 ok(request.current?.o===o,'ask')
 const money=cash
 const use=()=>{camera(.1);c.updateMatrixWorld();const e=focusTargets().E;ok(e,'no action');e.run()}
 use();ok(request.card.visible,'accept')
 player.copy(request.card.position).setY(0);use();ok(request.current?.phase===2,'find')
 player.set(98,0,16);use();ok(cash===money+20&&!request.current,'return')
 for(const kind of ['phone','drink','bench','bin','locker']){
  o.errand={kind,start:time-1,dest:m.position.clone(),spot:{x:98,z:13.3},yaw:0}
  daily.pose(o,time);daily.pose(o,time+.45);daily.stop(o)
  ok(!o.items.phone.visible&&!o.items.drink.visible,'prop cleanup')
 }
 lighting(player,0,0)
 for(let i=1;i<=20;i++)lighting(player,i*.1,1)
 ok(surface.wind.value>0&&surface.drops===0,'wind first')
 for(let i=21;i<=190;i++)lighting(player,i*.1,1)
 ok(surface.rain.value>.8&&surface.drops>.96,'rain')
 for(let i=191;i<=260;i++)lighting(player,i*.1,0)
 ok(surface.rain.value>.45&&surface.drops<.04,'drying')
 window.streetShot=()=>{
  time=0;lighting(player,0,0);camera(.1);c.updateMatrixWorld();hud()
  const origin=player.clone().add(new V(4,1,-8))
  guns.tracer(origin,player.clone().setY(1.4),0xff6012,135)
  r.render(s,c);harm(8,'test',origin);hud()
  ok(document.querySelector('.wound').style.background.includes('radial'),'damage')
  document.querySelector('.wound').getAnimations()[0].pause()
 }
 return 'audio, weather, lost card, props OK'
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1152,height:720}}),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url)
 console.log(await p.evaluate(()=>recheck()))
 

 function wavOut(path,data){
 const wave=Buffer.alloc(44+data.length*2)
 wave.write('RIFF');wave.writeUInt32LE(wave.length-8,4);wave.write('WAVEfmt ',8)
 wave.writeUInt32LE(16,16);wave.writeUInt16LE(1,20);wave.writeUInt16LE(1,22)
 wave.writeUInt32LE(24000,24);wave.writeUInt32LE(48000,28);wave.writeUInt16LE(2,32)
 wave.writeUInt16LE(16,34);wave.write('data',36);wave.writeUInt32LE(data.length*2,40)
 data.forEach((v,i)=>wave.writeInt16LE(Math.round(Math.min(1,Math.max(-1,v))*32767),44+2*i))
 fs.writeFileSync(path,wave)
 }
 wavOut('预览/发射警笛旋翼爆炸.wav',await p.evaluate(()=>dispatchSamples))
 wavOut('预览/三种枪声.wav',await p.evaluate(()=>preview))
 wavOut('预览/环境音效.wav',await p.evaluate(()=>folio))
 await p.evaluate(()=>streetShot())
 await p.screenshot({path:'预览/受击效果.jpg'})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
