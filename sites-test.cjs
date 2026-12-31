const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 const result=[]
 life.medals={};$('awards').click()
 const hidden=[...document.querySelectorAll('#cards .medal')].filter(d=>d.textContent.includes('奇遇'))
 check(hidden.length===15&&hidden.every(d=>d.querySelector('h3').textContent==='？？？'&&!d.querySelector('svg')),'spoiler')
 life.medals[67]=Date.now();$('awards').click()
 check($('cards').textContent.includes('我有证据')&&!$('cards').textContent.includes('地球防卫军'),'reveal')
 $('archive').hidden=true
 for(const d of doors){
  player.copy(d.p).addScaledVector(d.normal,2)
  camYaw=angle=Math.atan2(-d.normal.x,d.normal.z)
  keys={KeyW:true}
  for(let i=0;i<110&&room<0;i++){control(1/90);checkEntrance()}
  result.push([d.name,room,blocked(d.p.x,d.p.z,.29),player.distanceTo(d.p)])
  check(room===d.id,'threshold '+d.name)
  if(room>=0)goInside()
  keys={};velocity.setScalar(0)
 }
 check(sites.every((a,i)=>sites.every((b,j)=>i===j||Math.hypot(a.x-b.x,a.z-b.z)>=54)),'overlap')
 for(const kind of ['bin','locker']){
  let a=containers.find(b=>b.kind===kind)
  check(a,kind)
  player.set(a.x,0,a.z+1)
  let size=life.bag.length;beginSearch(a)
  time+=1.95;searchStep();check(life.bag.length===size,'too early')
  time+=.06;searchStep();check(life.bag.length===size+1,'no item')
  beginSearch(a);check(!rummage,'duplicate')
 }
 for(const [id,x,z] of [[1,2,-5],[4,-1.8,-4],[3,-1.8,-4],[2,0,3.33]]){
  room=id;inside.open(id);inside.avatar.root.position.set(x,0,z)
  const t=indoorTargets();result.push(t.E?.label);t.E.run()
  if(id===3)t.F.run()
 }
 check(life.bag.includes('牛肉盖饭')&&quickUse('牛肉盖饭'),'meal')
 check(life.bag.includes('校园观鸟图鉴'),'borrow')
 check(writeSave(),'save')
 const saved=JSON.parse(localStorage['jiading.slot'])
 check(saved.life.searched&&saved.life.bag.includes('校园观鸟图鉴'),'save inventory')
 check(loadSave(saved)!==false,'restore')
 check(Object.keys(life.searched).length>=3,'restore search')
 room=-1;handoff.clear();const d=doors[0]
 player.copy(d.p).addScaledVector(d.normal,5)
 camYaw=angle=Math.PI/2;pitch=.12;hero.root.rotation.y=-angle;hero.pose(0,0)
 lighting(player,335,0);for(let i=0;i<10;i++)camera(.1);r.render(s,c)
 return [result,sites.length,containers.length]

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
 
 await p.screenshot({path:'预览/入口黄框.jpg',quality:91})
 await p.goto(require('url').pathToFileURL(require('path').resolve('校园物件与GTA交互清单.html')).href)
 assert.equal(await p.locator('#mine tr').count(),30)
 assert.equal(await p.locator('#examples tr').count(),20)
 await p.click('#tabs button:has-text("候选")')
 assert.equal(await p.locator('#mine tr').count(),14)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
