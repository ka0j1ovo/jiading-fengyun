const fs=require('node:fs'),assert=require('node:assert/strict'),pw=require('playwright-core')
const extra=`
window.outdoors=()=>{
 const check=(a,b)=>{if(!a)throw Error(b)}
 reset();active=begun=true;time=2;room=-1
 const start=player.clone()
 keys={KeyD:true};onkeydown({code:'KeyU'});let energy=life.energy
 for(let i=0;i<36;i++)control(1/90)
 check(energy===78&&player.x>start.x+1.3,'dodge')
 reset();keys={};weather=1;simulation(.016);check(resident.umbrella?.visible,'umbrella')
 weather=0;simulation(.016);check(!resident.umbrella.visible,'clear')
 const cat=catList[0];cat.follow=0;player.copy(cat.root.position);life.bag=['猫粮'];interact();check(cat.follow>0,'feed')
 catStep(.02,time,player,false,false,0,true);check(cat.scared>0,'flight')
 reset();const a=staff[1],b=staff[2];a.p.root.position.set(129,0,34);b.p.root.position.set(129,0,35)
 const e=encounter([a,b],dist,player,life)
 check(e.update(11,0,false)&&e.near(),'meeting')
 check(e.settle(12)&&!e.settle(12),'resolve once')
 reset();weather=0;time=1;lighting(player,time,weather)
 for(const site of flock.sites){
  player.copy(site.p);player.z+=6;camYaw=0;pitch=.26;camera(.1);c.updateMatrixWorld()
  onkeydown({code:'KeyO'});check(quiet,'walk')
  flock.update(2,.01,player,1,false,0)
  check(birdView()?.ready,'photo '+site.name)
  const orig=cash;guide.picture();guide.picture();check(cash===orig+25,'payment')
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
 console.log('walking, dodge, mediation, umbrellas, cats and photography OK')
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.click('#start')
 for(let [key,label] of [['dusk','日落'],['night','夜色'],['weather','雨夜']]){
  await p.keyboard.press('p');await p.click('[data-do='+key+']');await p.keyboard.press('p')
  await p.waitForTimeout(780);await p.screenshot({path:'预览/'+label+'.jpg'})
 }
 assert.deepEqual(errors,[]);console.log('time and weather OK')
}finally{await b.close()}
})()

