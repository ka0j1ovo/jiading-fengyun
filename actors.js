import {tailor,faceAndCoat,limbs} from './tailor.js'
import {looseLimbs,recover} from './articulation.js'
import {T,s,V,pi} from './campus.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const mats=new Map(),geos=new Map()
function block(parent,x,y,z,w,h,d,col,edge=.02){
 const k=[w,h,d,edge].join()
 if(!geos.has(k))geos.set(k,new RoundedBoxGeometry(w,h,d,1,Math.min(edge,w*.45,h*.45,d*.45)))
 if(!mats.has(col))mats.set(col,new T.MeshStandardMaterial({color:col,roughness:.61}))
 let o=new T.Mesh(geos.get(k),mats.get(col));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o
}
function group(parent,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
const black=0x18202c,white=0xf8f3e5,glass=0x2c495c
const portraits=new Map()
function classmate(body,jacket,skin){
 const variant=(jacket>>>3)%4
 if(!portraits.has(variant)){
  const parent=new T.Group(),t=tailor(),dark=[0x271e22,0x3f2e27,0x21212c,0x543328][variant]
  t.cut(parent,[[1.486,.058,.078,-.039],[1.524,.108,.12,-.026],[1.601,.145,.144,-.012],[1.68,.143,.15],[1.745,.115,.117],[1.77,.071,.082]],skin)
  t.oval(parent,0,1.71,.044,.157,.115,.145,dark)
  t.oval(parent,0,1.77,-.038,.158,.063,.129,dark)
  t.oval(parent,0,1.597,-.16,.018,.018,.016,0xcd8557)
  for(let d of [-1,1]){
   t.oval(parent,d*.061,1.636,-.145,.016,.021,.011,black)
   t.oval(parent,d*.061-.004,1.641,-.156,.004,.005,.004,white)
   t.oval(parent,d*.143,1.604,0,.021,.033,.029,skin)
   t.oval(parent,d*.132,1.675,-.06,.024,.055,.047,dark,d*.11)
   t.cord(parent,[[.034*d,1.665,-.147],[.06*d,1.672,-.14],[.089*d,1.663,-.12]],.006,dark)
  }
  if(variant===1)t.oval(parent,0,1.621,.115,.164,.188,.087,dark)
  if(variant===2)t.oval(parent,0,1.714,.175,.076,.082,.091,dark)
  for(let j=-2;j<=2;j++)t.oval(parent,j*.045,1.739-.012*Math.sin(j+variant),-.123+j*j*.006,.052,.047,.044,dark,.5)
  t.build();portraits.set(variant,parent)
 }
 body.add(portraits.get(variant).clone())
}
export function person(jacket,pants,player=false){
 const root=group(s),body=link(root,0,0,0),chains=[],arms=[],legs=[],skin=0xd79166
 block(body,0,1.15,0,.47,.61,.285,jacket,.095)
 block(body,0,1.23,.164,.345,.38,.16,0x35405a,.069)
 block(body,0,1.17,.248,.281,.128,.045,0x455876)
 block(body,0,1.16,-.14,.023,.55,.015,white)
 block(body,0,1.47,0,.15,.17,.15,skin)
 classmate(body,jacket,skin)
 if(player){
  block(body,0,1.835,.005,.355,.132,.356,0xffba34,.065)
  block(body,0,1.794,-.18,.33,.037,.19,0xffba34)
  block(body,0,1.2,.178,.392,.482,.212,0x223445,.075)
  block(body,0,1.12,.275,.33,.216,.089,0x354c59)
  block(body,0,1.29,.29,.17,.053,.02,0xffc434)
 }
 for(let d of [-1,1]){
  block(body,d*.148,1.24,-.13,.038,.386,.056,0x35405a)

  let arm=link(body,d*.294,1.356,0),elbow=link(arm,0,-.286,0);arms.push(arm);chains.push({upper:arm,lower:elbow,length:.286})
  block(arm,0,-.123,0,.154,.354,.18,jacket,.07);block(elbow,0,-.11,0,.145,.314,.16,jacket,.06)
  block(elbow,0,-.251,0,.128,.157,.137,skin,.05)
  if(player)block(arm,0,-.163,0,.16,.052,.184,white)
  let leg=link(body,d*.121,.922,0),knee=link(leg,0,-.413,0);legs.push(leg);chains.push({upper:leg,lower:knee,length:.413})
  block(leg,0,-.19,0,.204,.461,.221,pants,.055);block(knee,0,-.187,0,.197,.445,.21,pants,.055)
  block(knee,0,-.424,-.042,.212,.158,.328,white,.05)
  block(knee,0,-.453,-.022,.217,.035,.29,black)
 }
 let prop,job
 const mouth=block(body,0,1.55,-.15,.048,.009,.011,0x763729)
 return {root,arms,chains,gear(role){
  job=role
  if(job===1||job===5){
   const color=job===1?0xfcca44:0x346fe0
   block(body,0,1.815,0,.364,.139,.359,color,.064)
   block(body,0,1.763,-.163,.325,.033,.18,color)
  }else if(job===3||job===2){
   for(let d of [-1,1]){
    const glasses=new T.Mesh(new T.TorusGeometry(.052,.006,6,20),mats.get(black))
    glasses.position.set(.071*d,1.64,-.182);body.add(glasses)
   }
   block(body,0,1.645,-.182,.043,.01,.011,black)
  }else if(job===4){
   block(body,0,1.82,.121,.204,.195,.175,black,.077)
   block(body,0,1.775,.121,.221,.04,.18,0xffab45)
  }else{
   for(const d of [-1,1])block(body,d*.052,1.343,-.164,.011,.242,.012,0xffce58).rotation.z=-d*.39
   block(body,0,1.18,-.166,.092,.108,.019,white)
   block(body,0,1.21,-.179,.076,.018,.009,0x2a8a8a)
  }
  prop=group(body,0,1.3,-.335)
  if(role===3){
   block(prop,0,0,0,.276,.168,.131,black)
   block(prop,0,0,-.08,.113,.112,.113,0x7294af,.055)
  }else if(role===1){
   block(prop,0,0,0,.31,.2,.19,0xc85422)
   block(prop,0,0,-.1,.071,.064,.02,white)
  }else if(role===4){
   block(prop,0,0,0,.22,.215,.125,0xfdbc59);block(prop,0,0,-.069,.13,.08,.013,white)
  }else{
   block(prop,0,0,0,.32,.048,.245,role===5?black:0x2d7789)
   block(prop,0,.035,0,.298,.024,.224,white)
  }
 },tumble(t,k,dt,impulse){
  if(dt){body.position.y=0;looseLimbs(chains,dt,k,impulse||new V());return}
  body.position.y=0
  for(let i=0;i<2;i++){
   const sign=i?1:-1,decay=Math.exp(-3.6*t)
   arms[i].rotation.x=k*(.6+sign*.55+decay*1.45*Math.sin(t*12+sign))
   legs[i].rotation.x=k*(sign*.38+decay*.75*Math.cos(t*9+i))
  }
 },cower(k){
  body.position.y=-.39*k
  legs.forEach((l,i)=>{l.rotation.x=.83*k;arms[i].rotation.x=2.48*k})
 },shelter(){arms[1].rotation.x=1.35;arms[1].rotation.z=-.18},speak(t){
  body.position.y=.008*Math.sin(t*3)
  mouth.scale.y=1+Math.max(0,Math.sin(t*12))*.95
  arms[1].rotation.x=.36+.28*Math.sin(t*2)
 },work(t,working){
  prop.visible=working
  if(!working)return
  let lift=job===3?1.617:job===1?1.04:1.25
  prop.position.y=lift+.016*Math.sin(2*t)
  prop.rotation.x=job===3?0:.36
  arms.forEach((a,i)=>{a.rotation.x=job===3?1.97:job===1?.96:1.33+Math.sin(t*3+i)*.077})
  if(job===4)body.position.y=-.055*(1+Math.sin(t*1.6))
 },pose(t,amount,jump=false,wave=false){
  if(chains[0].points)recover(chains)
  if(mouth)mouth.scale.y=1;body.position.y=Math.abs(Math.sin(t))*.047*amount
  legs.forEach((l,i)=>{l.rotation.x=(i?1:-1)*(jump?.56:Math.sin(t)*amount*.74);chains[2*i+1].lower.rotation.x=-.61*amount*Math.max(0,(i?1:-1)*Math.cos(t));chains[2*i].lower.rotation.x=.12+amount*.47;arms[i].rotation.x=wave&&i?1.15+.24*Math.sin(t*.55):-l.rotation.x*.84})
 }}
}
export function car(x,z,yaw,paint,name,traffic=false){
 let root=group(s,x,0,z),body=group(root),wheels=[]
 root.rotation.y=-yaw
 const add=(...args)=>{
  const m=block(body,...args)
  if(args[6]===paint||args[6]===glass){
   m.material.metalness=args[6]===glass?.54:.38
   m.material.roughness=args[6]===glass?.13:.29
  }
  return m
 }
 add(0,.54,0,1.84,.51,4.13,paint,.16)
 add(0,.83,-.08,1.86,.32,3.99,paint,.15)
 add(0,1.14,.17,1.62,.60,2.27,glass,.23)
 add(0,1.447,.21,1.53,.105,1.86,paint,.05)
 for(let side of [-1,1]){
  add(0,1.157,.19+side*1.03,1.52,.098,.83,glass).rotation.x=side*.72
  add(0,.39,side*2.051,1.72,.145,.129,black)
  add(0,.62,side*2.078,.55,.153,.032,0x426e9d)
  add(side*.622,.813,-2.009,.475,.138,.129,0xfff9cd)
  add(side*.61,.851,2.007,.57,.113,.123,0xef3322)
  add(side*.80,1.158,.17,.087,.57,.12,black)
  add(side*.966,1.011,-.677,.212,.126,.222,paint)
  add(side*.929,.407,0,.079,.135,2.28,black)
  add(side*.94,.842,.21,.04,.055,.26,black)
  for(let end of [-1,1]){
   let wheel=group(root,side*.876,.36,end*1.277);wheels.push(wheel)
   for(let [rad,depth,col] of [[.357,.254,0x161b22],[.237,.267,0x7b838a],[.119,.279,black]]){
    let m=new T.Mesh(new T.CylinderGeometry(rad,rad,depth,16),new T.MeshStandardMaterial({color:col}));m.rotation.z=pi/2;m.castShadow=true;wheel.add(m)
   }
  }
 }
 const hinges=[],brakes=new T.MeshStandardMaterial({color:0xdf281b,emissive:0xff1710,emissiveIntensity:.24})
 for(let side of [-1,1]){
  const h=group(body,side*.92,.75,-.89);hinges.push(h)
  block(h,0,-.042,.54,.056,.456,1.09,paint)
  block(h,-side*.076,.393,.54,.041,.393,1.045,glass)
  block(h,side*.042,.109,.916,.032,.046,.182,black)
  add(side*.636,.825,2.08,.49,.088,.04,0xff2321).material=brakes
  add(side*.66,.769,-2.077,.39,.04,.043,0xfffafa).material=new T.MeshStandardMaterial({emissive:0xffedb3})
 }
 for(let i=-2;i<=2;i++)add(0,.532+i*.043,-2.07,.88,.024,.045,black)
 add(0,.832,2.044,1.47,.055,.078,0xdf281b)
 add(0,.594,2.1,.46,.13,.029,0x24557b)
 for(let i=-2;i<=2;i++)add(i*.064,.594,2.12,.032,.061,.01,white)
 for(let side of [-1,1]){
  add(side*.61,.38,2.112,.24,.094,.044,0x667584)
  add(side*.61,.38,2.143,.198,.052,.04,0x131619)
  add(side*.734,1.183,.965,.079,.541,.079,paint).rotation.x=.44
 }
 add(0,.985,1.87,1.67,.079,.169,black)
 return {root,body,wheels,name,yaw,speed:0,traffic,hinges,brakes}
}

export {block,group}
function link(parent,x,y,z){
 const bone=new T.Bone();bone.position.set(x,y,z);parent.add(bone);return bone
}
function tube(parent,a,b,radius,color){
 const start=new V(...a),end=new V(...b),dir=end.clone().sub(start)
 const mesh=new T.Mesh(new T.CylinderGeometry(radius,radius,dir.length(),10),new T.MeshStandardMaterial({color}))
 mesh.position.copy(start.lerp(end,.5));mesh.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize())
 mesh.castShadow=true;parent.add(mesh);return mesh
}
export function student(){
 const root=group(s),hips=link(root,0,.94,0),chest=link(hips,0,.07,0),head=link(chest,0,.46,0)
 const cut=tailor(),eyes=link(head,0,.15,0),pack=link(chest,0,0,0)
 faceAndCoat(cut,head,chest,eyes,pack)
 const joints=[]
 for(const d of [-1,1]){
  const arm=link(chest,d*.241,.35,0),elbow=link(arm,0,-.306,0),wrist=link(elbow,0,-.322,0)
  const thigh=link(hips,d*.102,0,0),knee=link(thigh,0,-.43,0),ankle=link(knee,0,-.402,0)
  const joint={arm,elbow,wrist,thigh,knee,ankle,d}
  limbs(cut,joint);joints.push(joint)
 }
 cut.build()
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});root.updateMatrixWorld(true)
 return {root,joints,chest,hips,head,pack,skeleton:new T.Skeleton(bones),pose(t,amount,jump=false,seat=false,time=0,land=0,crouch=0,ahead=1,across=0,air=jump?1:0,vertical=0){
  const gait=seat?0:amount*(1-air),breath=Math.sin(time*2.75)*(1-amount)
  eyes.scale.y=1-.94*Math.pow(Math.max(0,Math.cos(time*1.71)),150)
  head.rotation.y=-gait*Math.sin(t)*.063+.095*Math.sin(time*.91)*(1-amount)
  head.rotation.z=across*gait*.074
  hips.rotation.y=-gait*Math.sin(t)*.092
  hips.position.x=.022*gait*Math.cos(t)
  pack.rotation.x=.04*gait*Math.cos(t*2+.48)+land*.7
  pack.rotation.z=.046*gait*Math.sin(t+.38)
  pack.position.y=.018*gait*Math.sin(2*t-.54)+.003*breath
  hips.position.y=seat?.925:.925-.035*amount+.027*Math.abs(Math.sin(t))*amount+.005*Math.sin(time*3)-land*.6-.29*crouch
  chest.rotation.z=-across*amount*.105
  chest.rotation.x=seat?-.26:-.19*amount+.018*breath-land-.43*crouch
  head.rotation.x=-chest.rotation.x*.65
  chest.rotation.y=seat?0:Math.sin(t)*gait*.21
  for(const {arm,elbow,thigh,knee,ankle,d} of joints){
   arm.rotation.y=0
   let swing=d*Math.sin(t),fold=Math.max(0,d*Math.cos(t))
   arm.rotation.z=d*(.11+.12*crouch+.016*breath);arm.rotation.x=seat?.83:-swing*amount*.61*ahead
   elbow.rotation.x=seat?.45:.17+amount*.74+gait*.17*swing
   thigh.rotation.x=seat?1.06+d*Math.cos(t)*amount*.34:jump?.88+d*.36:(swing*.68+.19)*amount
   knee.rotation.x=seat?-1.38:jump?-1.08:-fold*amount*.95
   ankle.rotation.x=-(knee.rotation.x+thigh.rotation.x)*.48
   thigh.rotation.z=ankle.rotation.z=0
   if(!seat){
    const lift=Math.max(0,d*Math.cos(t)),reach=.33*amount*swing*ahead
    const sideways=.225*amount*across*swing
    const drop=hips.position.y-.105-lift*amount*.21
    const down=Math.hypot(drop,sideways)
    thigh.rotation.z=Math.atan2(sideways,drop)*(1-air)
    ankle.rotation.z=-thigh.rotation.z
    const bend=Math.acos(T.MathUtils.clamp((down*down+reach*reach-.43**2-.402**2)/(2*.43*.402),-.999,.999))
    thigh.rotation.x=Math.atan2(reach,down)+Math.atan2(.402*Math.sin(bend),.43+.402*Math.cos(bend))
    knee.rotation.x=-bend;ankle.rotation.x=bend-thigh.rotation.x-.32*lift*amount
    if(air>0){
     const rise=T.MathUtils.clamp(vertical/7,-1,1)
     const mix=(a,b)=>a+(b-a)*air
     thigh.rotation.x=mix(thigh.rotation.x,.67+.46*rise+d*(.36+.18*rise))
     knee.rotation.x=mix(knee.rotation.x,-.95-.52*rise)
     ankle.rotation.x=mix(ankle.rotation.x,-.16+.12*d)
     arm.rotation.x=mix(-swing*amount*.61,.33-d*.54*rise)
     arm.rotation.z+=d*air*(.46-.25*rise)
    }
   }
  }
 }}
}
export function cycle(x,z,yaw,electric=false){
 let root=group(s,x,0,z),body=group(root),wheels=[],paint=electric?0xeb5739:0x00b2b5
 root.rotation.y=-yaw
 for(let side of [-1,1]){
  let wheel=group(root,0,.316,side*.665);wheels.push(wheel)
  for(let [r,t,col] of [[.277,electric?.061:.039,black],[.237,.019,white]]){
   let m=new T.Mesh(new T.TorusGeometry(r,t,8,24),new T.MeshStandardMaterial({color:col}))
   m.rotation.y=pi/2;wheel.add(m);m.castShadow=true
  }
  for(let j=0;j<6;j++)block(wheel,0,0,0,.017,.5,.018,0x87969b).rotation.x=j*pi/6
  tube(body,[0,.32,side*.665],[0,.79,side*.27],.043,paint)
 }
 tube(body,[0,.34,.66],[0,.32,0],.04,black)
 tube(body,[0,.32,0],[0,.84,.11],.042,paint)
 tube(body,[0,.36,0],[0,.86,-.51],.047,paint)
 tube(body,[0,.31,-.66],[0,1.16,-.51],.039,black)
 tube(body,[-.35,1.16,-.51],[.35,1.16,-.51],.029,black)
 block(body,0,.86,.11,.262,.102,electric?.65:.3,black,.045)
 block(body,0,.973,-.599,.16,.112,.08,0xffefa4)
 if(electric){
  block(body,0,.594,.183,.36,.447,.55,paint,.099)
  block(body,0,.31,-.22,.34,.099,.64,black)
  block(body,0,.782,-.51,.39,.53,.245,paint,.106)
 }else{
  block(body,0,1,-.778,.429,.233,.321,0x35444a)
  tube(body,[0,.803,.132],[0,.752,-.516],.03,paint)
 }
 return {root,body,wheels,name:electric?'小红 · 电动车':'青柠 · 共享单车',speed:0,yaw,bike:true,top:electric?13:8}
}
export function shuttle(x,z,yaw){
 let o=car(x,z,yaw,0xf7cc42,'校园巴士')
 block(o.body,0,1.322,0,1.92,1.824,4.36,0xe3ad2d,.145)
 block(o.body,0,1.68,0,1.978,.818,4.38,glass,.08)
 block(o.body,0,2.223,0,2.03,.215,4.456,white,.086)
 for(let i=-1;i<=1;i++)block(o.body,0,1.66,i*1.19,1.995,.84,.076,black)
 for(let i of [-1,1]){
  block(o.body,0,.935,i*2.194,1.86,.145,.041,white)
  block(o.body,i*.743,.69,2.19,.19,.255,.069,0xfc4411)
 }
 o.bus=true;o.top=15;return o
}


