const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 time=120;lighting(player,time,0);field.step(.01)
 const R=rideStories,car=own
 const advance=(dt)=>{while(dt>.00001){const h=Math.min(.05,dt);time+=h;R.step(h);dt-=h}}
 const key=()=>{if(!R.touch)throw Error('no E '+R.active?.phase);document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',bubbles:true}))}
 const move=(x,z)=>{riding=car;hero.root.visible=false;car.root.position.set(x,0,z);car.root.rotation.y=car.yaw=car.speed=0}
 const until=(phase,seconds=30)=>{for(let i=0;i<seconds*10;i++){if(R.active?.phase===phase)return;advance(.1)}throw Error('expected '+phase+' got '+R.active?.phase)}
 const shot=()=>{camera(.1);R.draw();R.display();r.render(s,c);return R.active?.phase}
 move(-141,-102);advance(.3);riding=null;advance(.1);check(!R.active,"exit");advance(8);move(-141,-102);advance(4);key();until('drive');advance(141);until(undefined);advance(8)
 move(-141,-102);advance(5);key();until('box')
 window.showRide=(part)=>{
 switch(part){
 case '真车':advance(8);break
 case '司机':until('drive');move(211,97);until('wave');advance(3);break
 case '换箱':until('swap');advance(1+Math.max(1.5,dist(new V(212.57,0,96.69),new V(214.36,0,91.24))/4)+1.38);break
 case '遥控器':until('leave');advance(10.3);break
 case '拦车':advance(3);check(life.vignettes[5],'lab');advance(8);move(-139,-296);advance(.1);break
 case '拽下车':move(-139,-290);until('pull');advance(1.35);break
 case '保安':until('point');advance(.5);break
 case '指尾灯':key();advance(.85);break
 case '尾灯':advance(.73);break
 case '落闸':until('chase');riding.root.position.set(130,0,-175);until('barrier',40);advance(1.58);break
 case '钥匙':until('follow');player.set(123,0,-163);advance(7);key();advance(.5);break
 case '结局':advance(7.8);break
 case '完成':advance(4);check(life.vignettes[6],'theft');check(writeSave(0),'save');check(JSON.parse(localStorage.getItem(slotKey(0))).life.vignettes[5],'stored');return 'OK'
 }
 return shot()
 }
 return 'start'
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1600,height:900}}),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url);p.setDefaultTimeout(7000)
 console.log(await p.evaluate(()=>recheck()))
 
 for(const part of ['真车','司机','换箱','遥控器','拦车','拽下车','保安','指尾灯','尾灯','落闸','钥匙','结局','完成']){
 console.log(part,await p.evaluate(part=>showRide(part),part))
 if(part!=='完成')await p.screenshot({path:'预览/校园故事'+part+'.jpg',quality:90})
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
