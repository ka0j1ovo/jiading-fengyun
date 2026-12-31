const fs=require('node:fs'),assert=require('node:assert/strict'),pw=require('playwright-core')
const extra=`
window.outdoors=()=>{
 const check=(a,b)=>{if(!a)throw Error(b)}
 reset();active=begun=true;time=2;room=-1
 onkeydown({code:'KeyG'});check(race===-1,'no race on foot')
 let jump=null
 for(let b of benches){
  player.set(b.x+b.tz*1.12,0,b.z-b.tx*1.12);camYaw=Math.atan2(-b.tz,-b.tx)
  if(!blocked(player.x,player.z,.31)&&(jump=benchAhead()))break
 }
 check(jump,'accessible bench')
 const fake={root:{position:jump.end}}
 check(!crossing(player,camYaw,benches,blocked,[fake]),'blocked landing')
 jumpOrVault();check(vault,'vault start')
 for(let i=0;i<28;i++)control(1/90)
 check(player.y>1,'clear top')
 for(let i=0;i<32;i++)control(1/90)
 check(!vault&&player.distanceTo(jump.end)<.02,'landing')
 const witness={id:1,p:{root:{position:pt(1,0)}}}
 startle([witness],pt(0,0),6,0,null,()=>true);check(!witness.fearPoint,'wall')
 startle([witness],pt(0,0),6,0,null,()=>false);check(crowdResponse(witness,.1).cower&&crowdResponse(witness,1).speed>0&&!crowdResponse(witness,10),'cower and escape')
 life.energy=.5;simulation(.01);check(winded,'stamina')
 for(let i=0;i<25;i++)simulation(.1)
 check(!winded,'recover')
 reset();life.energy=100
 const start=player.clone()
 keys={KeyD:true};onkeydown({code:'KeyU'});let energy=life.energy
 for(let i=0;i<36;i++)control(1/90)
 check(energy===100&&player.x>start.x,'no dodge')
 reset();keys={};weather=1;surface.drops=1;simulation(.016);check(resident.umbrella?.visible,'umbrella')
 weather=0;surface.drops=0;simulation(.016);check(!resident.umbrella.visible,'clear')
 const cat=catList[0];cat.follow=0;player.copy(cat.root.position);life.bag=['猫粮'];interact(cat,'cat');check(cat.follow>0,'feed')
 catStep(.02,time,player,false,false,0,true);check(cat.scared>0,'flight')
 reset();weather=0;time=1;lighting(player,time,weather)
 for(const site of flock.sites){
  player.copy(site.p);player.z+=6;camYaw=0;pitch=.26;camera(.1);c.updateMatrixWorld()
  onkeydown({code:'KeyO'});check(quiet,'walk')
  flock.update(2,.01,player,1,false,0)
  check(birdView()?.ready,'photo '+site.name)
  const orig=cash;guide.picture();guide.picture();check(cash===orig+35,'payment')
  flock.update(2,.1,player,8,false,0);check(site.flight>0,'take off')
  flock.update(2,14,player,0,false,0);check(!site.flight,'return')
  quiet=false
 }
 return life.birdPhotos.length
}
`
;(async()=>{
const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 let p=await b.newPage({viewport:{width:1100,height:680}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
 await p.context().setOffline(true)
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 await p.setContent(fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script')))
 assert.equal(await p.evaluate(()=>window.outdoors()),3)
 console.log('walking, removed controls, umbrellas, cats and photography OK')
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.click('#start')
 for(let [key,label] of [['dusk','日落'],['night','夜色'],['weather','雨夜']]){
  await p.keyboard.press('p');await p.click('[data-do=app-day]');await p.click('[data-do='+key+']');await p.keyboard.press('p')
  await p.waitForTimeout(780);await p.screenshot({path:'预览/'+label+'.jpg'})
 }
 assert.deepEqual(errors,[]);console.log('time and weather OK')
}finally{await b.close()}
})()

