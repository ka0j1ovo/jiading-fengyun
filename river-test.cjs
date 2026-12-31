const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 time=120;lighting(player,time,0);field.step(.01)
 const opts=()=>{const a=[];field.offer((p,h,r,n,label,run)=>a.push({p,label,run}));return a}
 const move=(x,z)=>{player.set(x,0,z);field.step(.01)}
 life.bag=['牛肉盖饭','牛奶','矿泉水','咖啡']
 for(const n of [...life.bag])quickUse(n)
 check(absorb(life,'护盾',20)===0&&life.effects.护盾.value===40,'shield')
 effectsStep(life,31);check(!life.effects.耐力&&life.effects.疾跑,'duration')
 const counts={}
 for(let i=0;i<10000;i++){
  const n=rubbish((i+.5)/10000,((i%5)+.5)/5)
  counts[n]=(counts[n]||0)+1
 }
 check(Object.values(counts).filter(n=>n===1840).length===5,'odds')
 player.copy(field.station.p).add(new V(0,0,1.45))
 check(focusTargets().F?.label==='开始播音','radio prompt')
 focusTargets().F.run();field.step(.2);check(field.station.label().includes('寻猫'),'radio')
 field.station.stop()
 check(rubbish(.99995)==='红宝石戒指','rare')
 const board=props.filter(b=>b.kind==='board')
 for(const b of board){move(b.x,b.z);opts().find(o=>o.label.includes('海报'))?.run()}
 check(life.field.letters===7,'letters '+board.length)
 move(114,18);check(opts().length,'berry');opts()[0].run();check(field.cat,'cat')
 time+=31;field.step(.01);check(!field.cat,'ended')
 for(let i=0;i<13;i++){
  const a=i*2.4,r=1.4+Math.sqrt(i)*1.8
  move(80+Math.cos(a)*r,-39+Math.sin(a)*r);opts().find(o=>o.label.includes('金牌')).run()
 }
 check(life.field.cards===8191,'cards')
 for(let i=0;i<3;i++){
  const x=[-32,0,42][i],bank=244.15+(x+60.7)*75.95/155.46
  for(let j=0;j<2;j++){
   const origin=pt(x,bank-1).setY(1.4),dir=pt(x+(j?4:-4),bank+7+j*4).setY(.34).sub(origin).normalize()
   check(field.hit(new T.Ray(origin,dir),80,origin,()=>false),'drum '+i)
  }
 }
 check(life.field.drums===63,'all barrels')
 const z=244.15+60.7*75.95/155.46
 move(0,z-1.38)
 check(!blocked(player.x,player.z,.33),'pier obstructed')
 const f=opts().find(o=>o.label.includes('垂钓'));check(f,'pier');f.run()
 const update=dt=>{time+=dt;field.step(dt)}
 const render=()=>{hud();hero.pose(0,0);field.draw(hero,camYaw,pitch,0);r.render(s,c);field.fishing.finish()}
 update(1.09);render()
 window.reel=(roll=.79)=>{
  const original=Math.random
  Math.random=()=>roll
  let count=0
  while(!field.fishing.label().includes('咬钩')&&count++<120)update(.05)
  field.fishing.press(true)
  for(let i=0;i<420&&field.fishing.label().includes('张力');i++){
   field.fishing.press(!field.fishing.label().includes('挣扎'));update(.05)
  }
  check(life.field.caught,'catch '+field.fishing.label())
  Math.random=original;update(.85);render();writeSave();return field.fishing.label()
 }
 window.second=()=>{
  update(4);f.run();update(1.1);window.reel(.9)
  check(life.field.goldFish&&life.field.sunkenChest,'specials')
  award();check(life.medals[78]&&life.medals[79],'awards')
 }
 return [life.field,board.length,field.fishing.label()]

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
 
 await p.screenshot({path:'预览/河岸抛竿.jpg',quality:91})
 console.log(await p.evaluate(()=>reel()))
 await p.screenshot({path:'预览/河岸渔获.jpg',quality:91})
 await p.evaluate(()=>second())
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
