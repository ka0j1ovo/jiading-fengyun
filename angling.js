import {T,V,s,c} from './campus.js'
import {block,group} from './actors.js'
import {treasure} from './rewards.js'

const up=new V(0,1,0)
function mesh(parent,geo,color){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.42}))
 parent.add(m);return m
}
function tube(p,r,h,col,r2=r){return mesh(p,new T.CylinderGeometry(r,r2,h,14),col)}
function segment(m,a,b){
 m.position.lerpVectors(a,b,.5)
 const v=b.clone().sub(a)
 m.scale.y=v.length();m.quaternion.setFromUnitVectors(up,v.normalize())
}
function fish(parent,index){
 const g=group(parent)
 const [back,belly,fin]=[[0x496276,0xf5efce,0x57627d],[0xd44b1f,0xfff9e7,0xf79030],[0x384c3b,0xdee6b5,0x526647],[0xe39413,0xffdf76,0xbe4816]][index]
 const verts=[],colors=[],faces=[]
 for(let i=0;i<=28;i++){
  const t=i/28,r=Math.pow(Math.sin(t*Math.PI),.62)*(1.12-.45*t)+.07
  for(let j=0;j<=24;j++){
   const a=j*Math.PI/12,y=Math.cos(a),z=Math.sin(a)
   verts.push(.37-.71*t,.144*y*r,.094*z*r)
   const k=new T.Color(back).lerp(new T.Color(belly),(1-y)*.5)
   if(index===1&&Math.cos(17*t+2*z)<-.25)k.set(0xfff7e1)
   if(index===2&&Math.abs(y)<.2)k.multiplyScalar(.36)
   if((i+j)%3===0)k.multiplyScalar(1.19)
   colors.push(k.r,k.g,k.b)
   if(i<28&&j<24){const n=i*25+j;faces.push(n,n+1,n+25,n+25,n+1,n+26)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(faces);geo.computeVertexNormals()
 const skin=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.33,metalness:.22}));g.add(skin)
 const tail=group(g,-.32,0,0)
 if(index===2)g.scale.set(1,.85,1.15)
 if(index===3)g.scale.set(1,.78,.85)
 function fan(p,points,z=0){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  const m=mesh(p,new T.ExtrudeGeometry(shape,{depth:.008,bevelEnabled:false}),fin);m.position.z=z;return m
 }
 fan(tail,[[.03,0],[-.17,.135],[-.133,0],[-.17,-.125]])
 fan(g,[[.115,.1],[-.04,.212],[-.18,.145],[-.23,.07]])
 for(const d of [-1,1]){
  const eye=mesh(g,new T.SphereGeometry(.024,16,10),0xffd474);eye.position.set(.253,.032,d*.066)
  mesh(g,new T.SphereGeometry(.014,12,8),0x112231).position.set(.257,.033,d*.082)
  fan(g,[[.16,-.014],[-.018,-.118],[.012,-.047]],d*.101).rotation.y=d*.34
  const arc=mesh(g,new T.TorusGeometry(.068,.005,6,16,2.25),back)
  arc.position.set(.179,0,d*.099);arc.rotation.z=2.06
 }
 g.userData.tail=tail
 return g
}
export function angling({notify,beep,life,player,time,take}){
 const rig=group(s),parts=[],reel=group(rig),float=group(rig),ring=mesh(rig,new T.RingGeometry(.91,1,48),0xe6ffff)
 ring.rotation.x=-Math.PI/2
 for(let i=0;i<12;i++)parts.push(tube(rig,.021-i*.0013,1,i===0?0xa46239:i%4===1?0xfcb740:0x233643))
 const spool=tube(reel,.068,.11,0x394453);spool.rotation.z=1.57
 for(const d of [-1,1])tube(reel,.083,.012,0xffbf39).rotation.z=1.57
 reel.children[1].position.x=.059;reel.children[2].position.x=-.059
 tube(float,.024,.31,0xec5329);tube(float,.064,.145,0xfff4ca);tube(float,.065,.055,0xec5329).position.y=.048
 const hook=mesh(rig,new T.TorusGeometry(.032,.005,6,18,Math.PI*1.35),0x556066)
 const crank=group(reel)
 block(crank,.09,.04,0,.022,.116,.022,0xbca987)
 block(crank,.129,.09,0,.1,.033,.033,0x1c2836)
 const line=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(31*3),3)),new T.LineBasicMaterial({color:0xf1fcff,transparent:true,opacity:.86}))
 line.frustumCulled=false;rig.add(line)
 const names=['鲫鱼','锦鲤','黑鲈','金龙鱼','沉船铭牌','河底宝箱','破雨伞']
 const catchModels=names.map((_,i)=>i<4?fish(rig,i):group(rig))
 const plaque=catchModels[4],chest=catchModels[5],umbrella=catchModels[6]
 block(plaque,0,0,0,.57,.24,.046,0xb18448)
 for(let i=-2;i<=2;i++)block(plaque,i*.093,0,-.033,.047,.094,.02,0x324441)
 block(chest,0,0,0,.6,.32,.39,0x88471e)
 block(chest,0,.175,0,.62,.14,.41,0xaa6731,.06)
 for(let d of [-1,1])block(chest,d*.205,.028,0,.05,.49,.44,0xffbc37)
 block(chest,0,.081,-.22,.09,.107,.033,0xffdf5d)
 tube(umbrella,.04,.55,0x705781,.15);tube(umbrella,.014,.8,0x272f40)
 rig.visible=false
 let q=null,undo
 function stop(){
  rig.visible=false;q=null
  if(undo){undo();undo=null}
 }
 function state(phase){q.phase=phase;q.t=0}
 function begin(p){q={phase:'cast',t:0,p:p.clone(),held:false,load:.18,left:1,wait:1.6+Math.random()*3};rig.visible=true;beep(310,.07)}
 function press(down){
  if(!q)return
  q.held=down
  if(down&&q.phase==='bite'){state('fight');beep(932,.08)}
 }
 function step(dt){
  if(!q)return
  q.t+=dt
  if(q.phase==='cast'&&q.t>=1.05){state('wait');beep(240,.11)}
  if(q.phase==='wait'&&q.t>=q.wait){state('bite');beep(840,.24)}
  if(q.phase==='bite'&&q.t>1.9){notify('鱼脱钩了，等浮漂下沉再收线');stop();return}
  if(q.phase==='fight'){
   q.pull=Math.sin(q.t*3.4)>.12
   q.load=Math.max(.04,q.load+dt*(q.held?(q.pull?.87:.19):-.65))
   q.left+=dt*(q.held?-.32:q.pull?.09:0)
   q.left=Math.min(1,q.left)
   if(q.load>=1||q.t>28){notify(q.load>=1?'线断了 · 鱼挣扎时松手':'鱼跑了');stop();return}
   if(q.left<=0){
    const v=Math.random()
    q.idx=v<.35?0:v<.53?1:v<.77?2:v<.8?3:v<.88?4:v<.91?5:6
    const name=names[q.idx]
    if(!take(name)){stop();return}
    life.field.caught=(life.field.caught||0)+1
    if(q.idx===4)life.field.wreck=1
    if(q.idx===3)life.field.goldFish=1
    if(q.idx===5)life.field.sunkenChest=1
    state('land');beep(1120,.22)
   }
  }
  if(q.phase==='land'&&q.t>3)stop()
 }
 function draw(hero){
  if(!q)return
  const {t,p,phase,load,idx}=q,land=phase==='land',cast=phase==='cast',fight=phase==='fight'
  const a=cast?Math.min(1,Math.max(0,(t-.23)/.82)):1
  const arm=hero.joints[1],r=arm.arm.rotation.clone(),e=arm.elbow.rotation.clone()
  // Brace against the pull. Solve the two leg angles from fixed foot targets.
  const {hips,chest,joints}=hero,base=hips.position.clone(),torso=chest.rotation.clone()
  const legs=joints.map(({thigh,knee,ankle})=>[thigh,knee,ankle].map(b=>[b,b.rotation.clone()]))
  undo=()=>{
   arm.arm.rotation.copy(r);arm.elbow.rotation.copy(e)
   hips.position.copy(base);chest.rotation.copy(torso)
   for(const chain of legs)for(const [b,rotation] of chain)b.rotation.copy(rotation)
  }
  const swing=cast?Math.sin(2*Math.PI*a):0
  const strain=fight?load*(.83+.17*Math.sin(8*t)):0
  const lean=.055*swing+.095*strain+(land?.035:0)
  hips.position.set(.018*strain,.875-.084*strain-.034*Math.abs(swing)+.005*Math.sin(time()*3),lean)
  chest.rotation.x=-.14+.26*strain+.19*swing
  chest.rotation.y=.17+.24*swing-.11*strain
  for(const {thigh,knee,ankle,d} of joints){
   const h=hips.position.y-.102,fwd=lean-d*.145,side=d*.099-hips.position.x
   const down=Math.hypot(h,side)
   const bend=Math.acos(Math.min(1,(down*down+fwd*fwd-.43**2-.402**2)/(2*.43*.402)))
   const angle=Math.atan2(fwd,down)+Math.atan2(.402*Math.sin(bend),.43+.402*Math.cos(bend))
   thigh.rotation.set(angle,0,Math.atan2(side,h),'ZXY')
   knee.rotation.set(-bend,0,0)
   ankle.rotation.set(bend-angle,0,-Math.atan2(side,h))
  }
  arm.arm.rotation.set(.94+(cast?.85*(1-a):0),0,.31)
  arm.elbow.rotation.set(.52+load*.38,0,0)
  const hand=arm.wrist.localToWorld(new V(0,-.04,0))
  const pitch=cast?1.76*(1-Math.min(1,a*2))+.21:land?.96:.21+load*.58
  let tip=hand
  for(let i=0;i<parts.length;i++){
   const b=pitch-(fight?load*.96:.14)*i/12
   const next=tip.clone().add(new V(-.032,.24*Math.sin(b),.24*Math.cos(b)))
   segment(parts[i],tip,next);tip=next
  }
  reel.position.copy(hand);reel.position.y-=.09
  const end=p.clone().add(new V(-.8+Math.sin(time()*3)*(fight?.55:.09),.15+.037*Math.sin(time()*6),3.5+6*Math.max(0,q.left)))
  if(phase==='bite')end.y-=.163
  if(cast){end.lerpVectors(tip,end,a);end.y+=2*Math.sin(Math.PI*a)}
  if(land)end.lerpVectors(p.clone().add(new V(-.8,.1,3.5)),p.clone().add(new V(-1.14,1.65,.7)),Math.min(1,t*2))
  float.position.copy(end);float.visible=!land
  ring.visible=!land&&a===1;ring.position.copy(end);ring.position.y=.092;ring.scale.setScalar(.16+(time()*1.25%1)*(fight?.63:.3))
  crank.rotation.x=fight&&q.held?time()*15:0
  const lineEnd=end.clone()
  if(land&&idx<4){
   const mouth=new V(.36,0,0).applyEuler(new T.Euler(.06,Math.sin(t*3)*.38,.12*Math.sin(8*t)))
   lineEnd.add(mouth)
  }
  hook.visible=land||cast;hook.position.copy(lineEnd);hook.position.y-=.024
  const pos=line.geometry.attributes.position
  for(let j=0;j<=30;j++){
   const f=j/30,v=tip.clone().lerp(lineEnd,f)
   v.y-=Math.sin(f*Math.PI)*(fight?.05:.24)
   pos.setXYZ(j,v.x,v.y,v.z)
  }
  pos.needsUpdate=true
  catchModels.forEach((m,i)=>{
   m.visible=land&&idx===i
   if(m.visible){m.position.copy(end);m.rotation.set(.06,Math.sin(t*3)*.38,.12*Math.sin(8*t));if(m.userData.tail)m.userData.tail.rotation.y=.62*Math.sin(16*t)}
  })
  c.position.copy(p).add(land?new V(-1.6,1.95,-1.46):new V(-2.05,2.54,-2.92))
  c.lookAt(land?end:p.clone().add(new V(-.18,1,3.5)));c.updateMatrixWorld()
 }
 function label(){
  if(!q)return ''
  if(q.phase==='land')return names[q.idx]+'　·　回收价 ¥'+treasure[names[q.idx]][0]
  if(q.phase==='fight')return (q.pull?'鱼在挣扎 · 松开左键':'按住左键收线')+'　剩 '+Math.ceil(q.left*100)+'%　张力 '+Math.ceil(q.load*100)+'%<progress value="'+q.load+'" max="1"></progress>'
  return {cast:'抛竿',wait:'等浮漂下沉…',bite:'咬钩了！按左键提竿'}[q.phase]
 }
 return {begin,stop,step,draw,label,press,finish(){if(undo){undo();undo=null}},get active(){return !!q}}
}
