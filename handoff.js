import {foods,books,stationery,recycle} from './campus-goods.js'
import {T,V,s} from './campus.js'
import {block} from './actors.js'

const cache=new Map()
export function propModel(name){
 if(cache.has(name))return cache.get(name).clone()
 const g=new T.Group(),white=0xfff8df,blue=0x158dcc,ink=0x15273a
 const box=(x,y,z,w,h,d,color,r=.004)=>block(g,x,y,z,w,h,d,color,r)
 function cylinder(y,top,bottom,h,color){
  const o=new T.Mesh(new T.CylinderGeometry(top,bottom,h,16),new T.MeshStandardMaterial({color}))
  g.add(o);o.position.y=y;o.castShadow=true
 }
 if(name==='耳机'){
  box(0,0,0,.09,.09,.08,white,.04);box(0,-.064,0,.036,.107,.035,white,.016);box(.03,.003,0,.044,.055,.08,ink,.02)
 }else if(name==='破雨伞'){
  cylinder(0,.043,.11,.54,0x2962ab);cylinder(-.33,.023,.023,.17,0x182635)
 }else if(foods[name]){
  const color=foods[name][4]
  if(['矿泉水','牛奶','酸奶','咖啡','苏打水','豆浆'].includes(name)){
   cylinder(0,.068,.06,.2,color);cylinder(.104,.071,.071,.018,white);cylinder(.025,.067,.067,.045,white)
  }else if(['苹果','香蕉'].includes(name)){
   box(0,0,0,.14,.15,.13,color,.061);box(0,.08,0,.018,.045,.014,0x527b33)
  }else{
   box(0,0,0,.22,.135,.16,color,.025);box(0,.04,0,.225,.016,.165,white)
  }
 }else if(stationery.includes(name)||recycle[name]&&!['废书','旧瓶'].includes(name)){
  if(['旧电池','易拉罐'].includes(name))cylinder(0,.06,.06,.18,0x89aec1)
  else box(0,0,0,.22,.075,.16,0xe1b77e)
 }else if(name==='饭团'){
  const shape=new T.Shape()
  shape.moveTo(-.105,-.076);shape.lineTo(.105,-.076);shape.lineTo(0,.106);shape.closePath()
  const rice=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.094,bevelSize:.014,bevelThickness:.014,bevelSegments:3}),new T.MeshStandardMaterial({color:white}))
  rice.position.z=-.047;g.add(rice)
  box(0,-.044,0,.085,.105,.13,0x143831)
 }else if(name==='旧瓶'){
  cylinder(0,.063,.063,.216,0x5ae0df);cylinder(.127,.027,.063,.043,0x87f5ed)
  cylinder(.164,.028,.028,.04,blue);cylinder(.01,.064,.064,.083,white);cylinder(.03,.065,.065,.024,blue)
 }else if(name==='珍珠奶茶'||name==='热汤面'){
  const tea=name==='珍珠奶茶',r=tea?.075:.14
  cylinder(0,r,r*.71,tea?.204:.124,tea?0xe5a45d:0xef5144)
  cylinder(tea?.11:.066,r+.01,r+.01,.018,white)
  if(tea){
   cylinder(.17,.009,.009,.14,ink)
   for(let i=0;i<10;i++)box(.052*Math.cos(i*.628),-.071,.052*Math.sin(i*.628),.021,.023,.021,ink,.01)
  }else cylinder(.078,.13,.13,.009,0xffad28)
 }else if(name==='猫粮'){
  box(0,0,0,.18,.22,.083,0xff9237,.016)
  for(const d of [-1,1]){
   box(0,.11*d,0,.19,.022,.094,0xffdc65)
   box(0,0,d*.042,.106,.084,.01,white)
   for(const x of [-1,1])box(x*.026,.008,d*.049,.014,.02,.008,ink)
  }
 }else if(name==='废书'||books[name]){
  box(0,0,0,.21,.267,.045,white)
  for(const d of [-1,1])box(0,0,d*.026,.222,.28,.009,0xa44840)
  box(-.103,0,0,.02,.28,.062,0x682f25);box(0,.065,.032,.14,.036,.005,white)
 }else if(name==='金色扑克牌'){
  box(0,0,0,.15,.216,.012,0xffce45)
  for(const d of [-1,1])box(0,0,d*.008,.064,.064,.005,0x971926).rotation.z=Math.PI/4
 }else if(['校园卡','照片','现金'].includes(name)){
  box(0,0,0,.226,.145,.012,white)
  for(const d of [-1,1]){
   if(name==='照片'){box(0,.01,d*.007,.196,.102,.004,0x70bdeb);box(0,-.021,d*.011,.196,.045,.004,0x32aa70)}
   else if(name==='现金'){box(0,0,d*.007,.21,.129,.004,0x5bb87d);box(0,0,d*.01,.046,.14,.004,white)}
   else{
    box(0,.053,d*.007,.225,.038,.005,blue);box(-.061,-.014,d*.007,.056,.07,.005,0x5785ab)
    for(let i=0;i<3;i++)box(.04,.01-i*.024,d*.007,.094,.009,.005,ink)
   }
  }
 }else{
  box(0,0,0,.16,.16,.16,0x443783)
  for(const d of [-1,1])box(0,0,d*.081,.12,.03,.008,0x44fffa)
 }
 cache.set(name,g);return g.clone()
}

function ease(x,a,b){
 const k=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return k*k*(3-2*k)
}
export function gestures(now,room,impact){
 let action=null,restore=[]
 function clear(){
  if(!action)return
  action.obj.removeFromParent()
  if(action.cat)action.cat.feeding=false
  action=null
 }
 function play(kind,name,{npc,cat,point,slot}={}){
  if(kind==='eat'&&action?.kind==='hold'&&action.name===name){
   action.kind='eat';action.duration=1.48;action.start=now()-.31*action.duration;return
  }
  clear()
  const duration=({search:2,feed:1.66,sell:1.28,eat:1.48,pick:1.03,give:1.35,receive:1.27})[kind]||1.06
  action={kind,name,slot,npc,cat,point:point?.clone(),start:now(),duration,room:room(),obj:propModel(name)}
  if(cat)cat.feeding=true
 }
 function sample(cancel){
  if(!action)return null
  const a=action,u=a.kind==='hold'?Math.min(.31,(now()-a.start)/1.06):(now()-a.start)/a.duration
  if(cancel||u<0||u>=1||a.room!==room()||a.cat?.dead||a.cat?.scared>0||a.npc?.dead){clear();return null}
  a.u=u
  const incoming=['receive','pick'].includes(a.kind)
  const t=incoming?1-u:u
  const eat=a.kind==='eat'
  a.lift=ease(t,0,.31)*(1-ease(t,.68,1))
  a.reach=ease(t,.22,.49)*(1-ease(t,.61,.91))
  a.bend=a.kind==='pick'?a.reach:0
  a.mouth=eat?a.reach:0
  a.incoming=incoming
  a.t=t
  if(a.kind==='search'){
   a.lift=ease(u,0,.15)*(1-ease(u,.88,1))
   a.reach=.75+.16*Math.sin(u*25)
   a.bend=a.name==='bin'?.57:.12
   return [.17+.05*Math.cos(19*u),-.16+.05*Math.sin(25*u),-.42-.14*a.lift]
  }
  return [.182-.115*a.mouth,-.143+.061*a.lift+.046*a.mouth-.13*a.bend,-.365-.225*a.reach+.37*a.mouth]
 }
 // Temporarily layer the gesture over the current walk/idle pose.
 function pose(node,x,y,z,k){
  const q=node.quaternion.clone()
  restore.push(()=>node.quaternion.copy(q))
  node.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(x,y,z)),k)
 }
 function draw(actor,scene=s,fist=null){
  if(!action)return
  const a=action,{obj,kind,u,t,lift,reach,bend,mouth,cat,npc}=a
  if(obj.parent!==scene)scene.add(obj)
  const {arm,elbow,wrist}=actor.joints[1]
  const toss=kind==='feed'||kind==='sell'||kind==='drop'
  pose(actor.chest,-.69*bend-.1*reach,.16*lift,0,lift)
  pose(arm,.26+reach*(toss?1.53:1.1)-.96*bend-.86*mouth,.08,.51-.44*mouth,lift)
  pose(elbow,1.15-.95*reach+1.96*mouth,.04,-.28*mouth,lift)
  if(kind==='search'){obj.visible=false;return}
  const palm=(fist||wrist).localToWorld(new V(0,fist?.05:-.055,-.048))
  obj.position.copy(palm)
  obj.rotation.set(-.18-.6*mouth,new T.Euler().setFromQuaternion((fist||actor.root).getWorldQuaternion(new T.Quaternion()),'YXZ').y,.13*lift)
  let size=ease(t,.06,.21)
  if(toss){
   const release=kind==='feed'?.345:.4,end=kind==='feed'?.73:.88
   if(u>=release){
    if(!a.from){
     a.from=palm.clone()
     if(cat){
      const p=cat.root.position,dir=actor.root.position.clone().sub(p).setY(0).normalize()
      cat.root.rotation.y=Math.atan2(-dir.x,-dir.z)
      a.point=p.clone().addScaledVector(dir,.48).setY(.11)
     }else if(!a.point)a.point=actor.root.localToWorld(new V(.45,.12,-.8))
    }
    const f=Math.min(1,(u-release)/(end-release))
    obj.position.lerpVectors(a.from,a.point,f)
    obj.position.y+=4*f*(1-f)*(kind==='sell'?1.4:kind==='feed'?.39:.12)
    obj.rotation.x=f*Math.PI*(kind==='sell'?3:2)
    if(f===1&&!a.hit){a.hit=true;if(kind==='sell')impact()}
    if(cat)pose(cat.root,-.46,cat.root.rotation.y,0,ease(u,.68,.8)*(1-ease(u,.91,1)))
    size*=1-ease(u,end,.99)
   }
  }else if(npc){
   const {upper,lower}=npc.p.chains[0],root=npc.p.root
   const v=actor.root.position.clone().sub(root.position)
   const k=ease(t,.13,.47)*(1-ease(t,.75,1))
   pose(root,0,Math.atan2(-v.x,-v.z),0,k)
   pose(upper,1.28,0,-.18,k);pose(lower,.45,0,0,k)
   const target=lower.localToWorld(new V(0,-.29,0))
   const f=ease(t,.41,.72)
   obj.position.lerp(target,f);obj.position.y+=.14*Math.sin(Math.PI*f)
   size*=1-ease(t,.8,.96)
  }else if(a.point){
   obj.position.lerp(a.point,ease(t,.38,.82))
  }else size*=1-ease(t,kind==='show'?.74:.52,.84)
  obj.scale.setScalar(size*(fist?.76:1))
 }
 function finish(){for(const f of restore)f();restore.length=0}
 return {play,clear,sample,draw,finish,get held(){return action?.kind==='hold'?action:null},get eating(){return action?.kind==='eat'}}
}
