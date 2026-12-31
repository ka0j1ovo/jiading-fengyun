const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 player.set(125,0,36);camYaw=angle=0;pitch=.32
 time=335;weather=0;hero.pose(0,0);hero.root.rotation.y=0
 lighting(player,time,weather)
 const cat=catList[0],npc=walkers[0]
 cat.root.position.set(125.54,0,34.32);cat.root.visible=true
 life.bag=['饭团','旧瓶','废书']
 interact(cat,'cat')
 if(!cat.feeding||life.bag.length!==2)throw Error('feed')
 for(let i=0;i<12;i++)camera(.12)
 window.testDraw=(t,fp=false)=>{
  time=t;first=fp;camera(.1)
  const gesture=handoff.sample(false)
  guns.view(0,fp,.02,0,0,{gesture,focus:0,hand:0,stage:0,punch:0,step:0,stride:0,time,color:outfits[style],show:true})
  hero.root.visible=!fp
  handoff.draw(hero,s,fp?guns.palm:null);r.render(s,c);handoff.finish()
  return !!gesture
 }
 testDraw(335.59);testDraw(335.89)
 window.cardTest=()=>{
  if(testDraw(337)||cat.feeding)throw Error('release')
  cat.root.visible=false;npc.p.root.position.set(125.45,0,34.55);npc.p.root.visible=true
  handoff.play('give','校园卡',{npc});testDraw(337.69)
 }
 window.saleTest=()=>{
  testDraw(339);const prev=cash;interact(null,'sell')
  if(cash!==prev+18||life.bag.length)throw Error('sell')
  testDraw(339.52);testDraw(340.15)
  if(testDraw(341))throw Error('cleanup')
  take('饭团');time+=2;useItem();frame(last+16)
  return 'sale, pickup, use, frame OK'
 }
 return 'feed OK'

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
 await p.goto(url)
 console.log(await p.evaluate(()=>recheck()))
 
 for(const [name,fn] of [['喂猫',null],['校园卡','cardTest()'],['第一人称','testDraw(337.73,true)']]){
  if(fn)await p.evaluate(fn)
  await p.screenshot({path:'预览/交付'+name+'.jpg',quality:91})
 }
 console.log(await p.evaluate(()=>saleTest()))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
