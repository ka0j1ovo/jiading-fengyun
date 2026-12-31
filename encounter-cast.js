import {T,V,s} from './campus.js'
import {person,cycle,block,group} from './actors.js'
import {gestures} from './encounter-script.js'
function cup(parent){
 const g=group(parent,0,-.28,-.09)
 const layer=(a,b,h,y,color,opacity=1)=>{
  const m=new T.Mesh(new T.CylinderGeometry(a,b,h,18),new T.MeshStandardMaterial({color,opacity,transparent:opacity<1}))
  m.position.y=y;g.add(m)
 }
 layer(.085,.064,.223,0,0xeafaff,.28);layer(.078,.06,.19,-.008,0xd89752)
 layer(.091,.091,.012,.113,0xfaffec);layer(.009,.009,.15,.17,0x2b4448)
 for(let i=0;i<11;i++)block(g,.064*Math.sin(i*2),-.08+i%2*.02,.064*Math.cos(i*2),.02,.02,.02,0x391d17)
 g.visible=false;return g
}
export function castMember(i){
 const p=person([0xffbc19,0x202739,0x2bba80,0x9459cb,0xd76951,0x6691c9][i],i===0?0x686878:0x283247)
 const body=p.root.children[0],hand=p.chains[0].lower
 const o={p,id:710+i,name:['周子航','陈宇','林浩','阿蕾','小韦','阿平'][i],role:i===0?2:1,down:0,stun:0,emotion:'平静',until:0,scripted:true}
 if(i===0){
  for(const d of [-1,1])block(body,d*.076,1.66,-.178,.135,.082,.025,0x1b2332)
  block(body,0,1.67,-.18,.06,.013,.02,0x232429)
  block(body,0,1.43,.12,.45,.19,.27,0xffbc19,.08)
  o.key=group(hand,0,-.28,-.07);block(o.key,0,0,0,.065,.081,.046,0x303237)
  block(o.key,0,-.08,0,.025,.09,.02,0xffdf8e)
 }
 if(i===1){
  o.helmet=group(body,0,1.79,0)
  block(o.helmet,0,0,0,.49,.34,.47,0xfffdf0,.16)
  block(o.helmet,0,-.076,-.215,.42,.044,.126,0x303742)
  block(body,0,1.24,-.173,.062,.78,.038,0x89624e).rotation.z=.67
  block(body,.25,1,.11,.29,.27,.235,0x523d37)
 }
 if(i===2){o.cup=cup(hand);for(const j of [1,3]){
  const leg=p.chains[j].lower
  block(leg,0,-.205,0,.205,.295,.212,0xd79166,.055)
  block(leg,0,-.42,-.05,.22,.12,.34,0x387c69,.035)
 }}
 if(i===1||i===4){
  o.phone=group(hand,0,-.31,0);block(o.phone,0,0,0,.103,.19,.021,0x171921)
  block(o.phone,0,0,-.012,.09,.16,.006,0xb5faff)
 }
 p.root.visible=false
 return o
}
export function animate(o,act,t,pace=0){
 const {p}=o,b=p.root.children[0]
 p.pose(t*9,pace,false,false)
 b.rotation.set(act==='pant'?.34+.04*Math.sin(7*t):act==='sorry'?.28:0,act==='look'?.65*Math.sin(t*3):0,0)
 if(o.key)o.key.visible=act==='pocket'
 if(o.helmet)o.helmet.visible=['ride','mount','look'].includes(act)
 if(o.phone)o.phone.visible=act==='phone'
 if(o.cup){o.cup.visible=true;o.cup.rotation.x=-1.55}
 for(let j=0;j<2;j++){
  const a=p.chains[j*2],leg=p.chains[j*2+1]
  a.upper.rotation.z=0
  if(act==='ride'||act==='mount'){
   const k=act==='mount'?Math.min(t,1):1
   leg.upper.rotation.x=k*1.21;leg.lower.rotation.x=-k*1.24
   a.upper.rotation.x=1.09;a.lower.rotation.x=.22
  }
  const g=gestures[act]
  if(g){a.upper.rotation.x=g[2*j]+(act==='wave'?.32*Math.sin(9*t):0);a.lower.rotation.x=g[2*j+1]
   a.upper.rotation.z=(j?1:-1)*(act==='shrug'?.88:act==='sorry'?-.46:0)}
  if(o.cup&&!j){a.upper.rotation.x=.4;a.lower.rotation.x=1.15}
 }
}
export function drinkProp(hero){
 const g=cup(s)
 return (p,yaw,t,first)=>{
  g.visible=t>0&&!first
  if(!g.visible)return
  const k=Math.sin(Math.PI*t/1.4),j=hero.joints[1]
  j.arm.rotation.x=.35+k*1.05;j.elbow.rotation.x=.4+1.3*k
  g.position.copy(p).add(new V(.28-.2*k,1.08+.45*k,-.34).applyAxisAngle(new V(0,1,0),-yaw))
  g.rotation.set(.53*k,-yaw,0,'YXZ')
 }
}
export function scooter(i){
 const v=cycle(-42,91,0,true),b=v.body,cream=0xffefd1
 v.name='奶白电动车 · '+(i?'0618':'0816');v.reBike=i+1
 b.traverse(m=>{if(m.material?.color?.getHex()===0xeb5739){m.material=m.material.clone();m.material.color.setHex(cream)}})
 block(b,0,.94,-.805,.465,.25,.32,0x354249)
 block(b,0,1.066,-.805,.42,.012,.282,0x19232d)
 for(const d of [-1,1]){
  block(b,.29*d,1.29,-.51,.017,.26,.016,0x354249)
  const mirror=new T.Mesh(new T.CylinderGeometry(.075,.075,.03,20),new T.MeshStandardMaterial({color:0xa7c5d4}))
  mirror.rotation.x=1.57;mirror.position.set(.29*d,1.42,-.51);b.add(mirror)
 }
 block(b,0,.688,.65,.225,.047,.42,cream)
 if(i){
  block(b,0,.713,.705,.13,.005,.012,0x6f5a49).rotation.y=.63
  const d=v.duck=group(b,-.16,1.16,-.48)
  block(d,0,-.075,0,.009,.15,.009,0x5a4646)
  block(d,0,-.17,0,.11,.104,.12,0xffc11a,.05)
  block(d,0,-.14,-.034,.088,.09,.09,0xffdc14,.04)
  block(d,0,-.15,-.09,.058,.025,.04,0xf37c19)
 }
 const cv=document.createElement('canvas');cv.width=256;cv.height=96
 const g=cv.getContext('2d');g.fillStyle='#ecfff3';g.fillRect(0,0,256,96);g.fillStyle='#166856';g.font='bold 80px monospace';g.fillText(i?'0618':'0816',30,76)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 const plate=new T.Mesh(new T.PlaneGeometry(.36,.135),new T.MeshBasicMaterial({map:tex}));plate.position.set(0,.633,.894);b.add(plate)
 v.root.visible=false;return v
}
