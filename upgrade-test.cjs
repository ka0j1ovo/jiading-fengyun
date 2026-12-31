const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 const ok=(x,msg)=>{if(!x)throw Error(msg)}
 const clips=await clipsReady;await guns.ready
 ok(clips.length===5,'GLB load')
 const skins=hero.root.children.filter(m=>m.isSkinnedMesh)
 ok(skins.length===2&&skins[1].skeleton===hero.skeleton,'skinned rig')
 active=begun=true;reset();$('home').hidden=true;$('hud').hidden=false
 const v=fleet[1],list=[v]
 for(const [d,tier] of [[70,1],[150,2],[10,0]]){
  budget.step(.016,v.root.position.clone().add(pt(d,0)),list,0)
  ok((v.lods?.tier||0)===tier,'LOD '+tier)
 }
 const ratio=r.getPixelRatio(),size=$('cash').offsetWidth
 $('resolution').value=70;$('resolution').oninput()
 ok(Math.abs(r.getPixelRatio()-ratio*.7)<.001&&size===$('cash').offsetWidth,'resolution')
 $('resolution').value=100;$('resolution').oninput()
 for(let i=0;i<120;i++)budget.step(.05,player,[],0)
 ok(budget.quality<.8,'governor')
 const roof=airspace([{l:0,h:10,u:0,b:10,roof:45}]),p=pt(-12,5).setY(20),goal=pt(16,5).setY(28)
 for(let i=0;i<100;i++){roof.move(p,goal,.05,15);if(p.x>=-6&&p.x<=16)ok(p.y>=50.99,'roof')}
 const gate={root:new T.Group(),height:1,bars:[{j:0}]}
 const paths=closures();paths.update([gate],[]);ok(paths.closed(0,0),'gate')
 gate.bars[0].broken=true;paths.update([gate],[]);ok(!paths.closed(0,0),'open')
 player.set(101,0,15);time=30;weather=0;weapon=3;pitch=-.24;camYaw=angle=0;keys.KeyW=true
 for(let i=0;i<32;i++){time+=.016;control(.016);simulation(.016)}
 keys={};camera(.016);c.updateMatrixWorld()
 guns.view(weapon,false,.016,0,0,{step,stride,punch:0,stage:0,hand:1,time,focus:0,show:true,color:0x147662})
 const muzzle=guns.muzzle(weapon,false)
 ok(muzzle.distanceTo(player)<3&&muzzle.z<player.z-.3,'muzzle '+muzzle.toArray())
 ok(guns.models[2].parent===hero.joints[1].wrist,'wrist')
 c.position.copy(player).add(new V(2.4,1.53,-2.6));c.lookAt(player.clone().setY(1.06));c.updateMatrixWorld()
 $('hud').hidden=true;r.render(s,c)
 window.streetShot=()=>{
  reset();$('hud').hidden=false;player.set(98,0,16);camYaw=angle=0;pitch=.18
  const o=walkers[0];o.p.root.position.set(98,0,13.7);o.p.root.visible=true;o.offDuty=false;o.pause=5
  camera(.1);c.updateMatrixWorld();hud()
  ok(focusTargets().E?.person===o,'pick');onkeydown({code:'KeyE',preventDefault(){}})
  ok(!phone&&street.focus===o&&!$('dialog'),'no menu')
  guns.view(0,false,.016,0,0,{step,stride,punch:0,stage:0,hand:1,time,focus:0,show:true,color:0x147662})
  hero.pose(0,0)
  for(let i=0;i<30;i++){
   time+=.06;npcStep(o,.06);re.display(.06,true,false,angle);voices.step(.06,null,player,true,false,false)
   if(i===9)ok(Math.abs(o.p.arms[0].rotation.z)>.5,'wave')
  }
  hud();hudBox.arrange();r.render(s,c)
  ok(!$('speech').hidden||!$('reLine').hidden,'reply')
 }
 return {clips,skins:skins.length,quality:budget.quality,muzzle:muzzle.toArray()}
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
 
 await p.screenshot({path:'预览/骨骼持枪.jpg'})
 await p.evaluate(()=>streetShot())
 await p.screenshot({path:'预览/路人搭话.jpg'})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
