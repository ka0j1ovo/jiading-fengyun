const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const extra=`

window.probe=()=>{
 const check=(v,m)=>{if(!v)throw Error(m)}
 console.log('badges',medals().length)
 const spot=pt(129,34)
 const aim=v=>{player.copy(v);player.y=0;player.z+=3;c.position.copy(player);c.position.y=2;c.lookAt(v.x,v.y+1,v.z);c.updateMatrixWorld();sceneStep(0,'photo')}
 for(let id=0;id<15;id++){
  cleanScene();room=-1;heat=0;player.copy(spot);surface.night.value=1
  const q=life.story={id,step:0,age:0,hold:0,trail:[],shots:[],actor:0}
  const use=()=>sceneStep(0,'use'),step=()=>sceneStep(.04)
  step()
  if(id===0){player.copy(doors[3].p);use();room=3;inside.avatar.root.position.set(3,0,-5);use()}
  if(id===1)aim(double.root.position.copy(pt(129,16)))
  if(id===2||id===12)for(const i of [2,3,0]){player.copy(doors[i].p);use()}
  if(id===3){riding=fleet[4];riding.root.position.copy(spot);step();riding=null}
  if(id===4){player.copy(vaultSite);action();for(let i=0;i<3;i++){raid.t=0;action()}heat=0;alarm=null;player.copy(spot);extras(.04);step()}
  if(id===5){use();sceneStep(181);heat=0;step()}
  if(id===6)aim(folks[q.actor].p.root.position)
  if(id===7){aim(new V().fromArray(q.last));player.z+=45;step()}
  if(id===8){cops[0].v.root.visible=true;aim(cops[0].v.root.position.copy(spot));aim(catList[0].root.position);aim(fleet[7].root.position)}
  if(id===9){player.copy(shore);for(let i=0;i<3;i++){action();fishing.t=-.5;action()}step()}
  if(id===10){catList[0].follow=1;step();player.copy(doors[0].p);use()}
  if(id===11){aim(dish.position);player.set(129,0,16);use()}
  if(id===13){for(let i=0;i<20;i++){player.z-=1.5;step()}player.fromArray(q.trail[0]);use()}
  if(id===14){use();step();for(const x of [126,129,132])aim(pt(x,20));sceneStep(1)}
  check(life.story===null,'unfinished '+id+' '+JSON.stringify(q))
 }
 console.log('15 story outcomes passed')
 room=-1;reset();life.story=null;cleanScene()

 for(let i=0;i<15;i++){cleanScene();life.story={id:i,step:0,age:0,hold:0,trail:[],shots:[],actor:0};sceneStep(.03);sceneStep(.03,'photo')}
 life.story=null;cleanScene();selectQuest(2)
 for(const i of [2,3,0]){player.copy(doors[i].p);action()}
 check(life.done[2],'story')
 writeSave(1)
 const a=JSON.parse(localStorage['jiading.slot1'])
 validate(a);check(a.life.medals[7],'badge')
 const prev=cash;cash=4;loadSave(a);check(cash===prev,'slot restored')
 own.root.position.set(129,0,80);heat=2;unstuck(own);check(heat===2&&dist(own.root.position,pt(129,80))>0&&dist(own.root.position,pt(129,80))<=8.1,'wanted local recovery')
 heat=0;unstuck(own);check(own.root.position.distanceTo(pt(129,80))<=8.1,'short')
 own.damage=95;cut('已被逮捕');tickFilm(4);check(!own.damage&&own.root.position.distanceTo(slots[0][0])<.1,'respawn')
 pause();$('files').click()
 return Object.keys(life.medals)
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1120,height:710}})
 p.setDefaultTimeout(45000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.log(e.message)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url)
 await p.click('#start')
 console.log('fullscreen',await p.evaluate(()=>!!document.fullscreenElement))

 p.on('console',m=>console.log(m.text()))
 console.log(await p.evaluate(()=>probe()))
 await p.screenshot({path:'预览/存档管理.jpg'})
 await p.click('#dismiss');await p.click('#awards')
 await p.screenshot({path:'预览/成就大厅.jpg'})
 assert.equal(errors.length,0)
 }finally{await b.close()}
})()
