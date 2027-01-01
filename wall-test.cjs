const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 time=120;lighting(player,time,0);field.step(.01)
 enter(own)
 const key=code=>onkeydown({code,preventDefault(){}})
 const distances=[]
 for(const [x,z,yaw] of [[204.44,87,-.6],[202,92,.42],[204.7,91.4,-.7]]){
  time+=6;own.yaw=yaw;own.root.position.set(x,0,z);own.speed=own.slide=0;heat=3
  const p=own.root.position.clone()
  hero.root.visible=true;player.copy(p).add(pt(1.7,0))
  key('KeyR')
  const moved=dist(p,own.root.position)
  check(moved>1&&moved<8.01&&heat===3,'stuck '+moved)
  check(!hero.root.visible&&riding===own&&player.distanceTo(own.root.position)<.01,'occupant')
  const next=own.root.position.clone();key('KeyR');check(next.equals(own.root.position),'cooldown')
  keys.KeyS=true
  for(let i=0;i<33;i++){control(.016);time+=.016}
  keys.KeyS=false
  check(dist(next,own.root.position)>.1,'cannot reverse')
  distances.push([moved,dist(next,own.root.position)])
 }
 time+=5;own.speed=16;const p=own.root.position.clone();key('KeyR');check(p.equals(own.root.position),'moving')
 own.speed=0;heat=0;enter();check(!riding&&hero.root.visible,'exit')
 c.position.set(218,2,112);c.lookAt(209,1.4,115);c.updateMatrixWorld();r.render(s,c)
 return distances
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1600,height:900}}),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replace('const scenes=littleScenes({','const scenes=littleScenes({roll:()=>{window.rolls++;return window.roll},').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url);p.setDefaultTimeout(7000)
 console.log(await p.evaluate(()=>recheck()))
 
 await p.screenshot({path:'预览/东门车道.jpg',quality:90})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
