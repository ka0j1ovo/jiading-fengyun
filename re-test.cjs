const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=()=>{
 active=begun=true;reset()
 const step=n=>{for(let i=0;i<n*10;i++){time+=.1;director.step(.1,{p:pos(),car:riding,time,heat,race,weather:0,film});diary(.1)}}
const init=()=>{clearWorld();time=1;weather=0;player.set(-42,0,155);step(1);player.set(-42,0,95);step(1)}

const result=()=>life.re001?.result
const check=(v,msg)=>{if(!v)throw Error(msg+' '+JSON.stringify(life.re001).slice(0,235))}
const list=[]
const key=code=>onkeydown({code,preventDefault(){}})
const faceBike=(n=0)=>{const b=re.bikes[n].root.position;player.copy(b).add(pt(0,2.1));c.position.copy(player).setY(1.5);c.lookAt(b.clone().setY(.75));c.updateMatrixWorld()}
init();step(44);check(result()==='E','watch');list.push('E')
init();player.set(120,0,30);step(1);check(!re.live()&&life.reMissed,'F');list.push('F')
init();step(5);faceBike();key('KeyF');check(result()==='D'&&heat===2&&riding===re.bikes[0],'steal')
writeSave(2);const stolen=validate(JSON.parse(localStorage['jiading.slot2']));loadSave(stolen);check(riding===re.bikes[0]&&result()==='D','steal load');list.push('D')
init();step(3);fall(re.people[1],1);step(1);check(result()==='C'&&heat,'C');list.push('C')
for(const ending of ['A','B']){
 init();let money=cash
 step(14);faceBike();check(re.aim(),'aim');key('KeyE');check(life.re001.phase==='wait','halt');step(4)
 if(ending==='B'){
  faceBike();key('KeyE');check(life.re001.checked,'clue')
  writeSave(2);loadSave(validate(JSON.parse(localStorage['jiading.slot2'])));check(life.re001.checked,'reload')
  const z=re.people[0].p.root.position
  player.copy(z).add(pt(1,1));c.position.copy(player).setY(1.4);c.lookAt(z.clone().setY(1.24));c.updateMatrixWorld()
  key('KeyE');check(life.re001.proved,'deduction')
 }
 step(65)
 check(result()===ending,'ending '+ending);const n=ending==='B'?2:1
 check(cash-money===n*50&&life.bag.filter(i=>i==='珍珠奶茶').length===n&&life.medals[65]&&!!life.medals[66]===(n===2),'reward')
 writeSave(2);loadSave(validate(JSON.parse(localStorage['jiading.slot2'])));step(2);check(cash-money===n*50,'paid twice')
 life.hp=24;quickUse('珍珠奶茶');check(life.hp===54&&life.tea===60,'tea')
 list.push(ending)
}

init();step(13);let current=re.bikes[0].root.position
for(let i=0;i<46;i++){player.copy(current).add(pt(3,3));step(1);if(life.re001?.phase==='wait')break}
list.push(['road',current.x,current.z,life.re001?.phase,life.re001?.how])
init();step(15);faceBike();key('KeyE');step(5);life.bag=Array(90).fill('旧瓶');life.pockets=[]
step(70);check(life.milkDue===1,'reserve');life.bag.splice(0,9);step(1);check(life.bag.includes('珍珠奶茶')&&!life.milkDue,'reserve paid')
init();step(7);cut('已被逮捕');tickFilm(4);check(!re.live()&&!life.re001,'interrupt')
init();step(2);vehicleHit(re.bikes[0],100);step(1);check(result()==='C','wreck')
init();step(10);faceBike();const blocking=re.bikes[0];player.copy(blocking.root.position).addScaledVector(forward(blocking.yaw),1.35);step(.3);check(life.re001?.how==='block','block way')
init();step(11);own.root.position.copy(re.bikes[0].root.position).add(pt(4,0));riding=own;own.speed=2;c.position.copy(own.root.position).setY(1.4);c.lookAt(re.bikes[0].root.position.clone().setY(1.25));c.updateMatrixWorld();key('KeyE');check(life.re001.phase==='wait','car intercept')
return list
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1152,height:720}}),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url)
 console.log(await p.evaluate(()=>recheck()))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

