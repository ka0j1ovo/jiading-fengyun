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
export function person(jacket,pants,player=false){
 const root=group(s),body=group(root),arms=[],legs=[],skin=0xd79166
 block(body,0,1.15,0,.47,.61,.285,jacket,.095)
 block(body,0,1.23,.164,.345,.38,.16,0x35405a,.069)
 block(body,0,1.17,.248,.281,.128,.045,0x455876)
 block(body,0,1.16,-.14,.023,.55,.015,white)
 block(body,0,1.47,0,.15,.17,.15,skin)
 block(body,0,1.645,-.01,.31,.35,.3,skin,.09)
 block(body,0,1.765,.018,.34,.19,.34,black,.08)
 block(body,0,1.662,.103,.32,.16,.16,black)
 if(player){
  block(body,0,1.835,.005,.355,.132,.356,0xffba34,.065)
  block(body,0,1.794,-.18,.33,.037,.19,0xffba34)
  block(body,0,1.2,.178,.392,.482,.212,0x223445,.075)
  block(body,0,1.12,.275,.33,.216,.089,0x354c59)
  block(body,0,1.29,.29,.17,.053,.02,0xffc434)
 }
 for(let d of [-1,1]){
  block(body,d*.148,1.24,-.13,.038,.386,.056,0x35405a)
  block(body,d*.073,1.648,-.161,.029,.036,.015,black)
  let arm=group(body,d*.294,1.356,0);arms.push(arm)
  block(arm,0,-.223,0,.154,.567,.18,jacket,.07)
  block(arm,0,-.537,0,.128,.157,.137,skin,.05)
  if(player)block(arm,0,-.163,0,.16,.052,.184,white)
  let leg=group(body,d*.121,.922,0);legs.push(leg)
  block(leg,0,-.391,0,.204,.821,.221,pants,.055)
  block(leg,0,-.837,-.042,.212,.158,.328,white,.05)
  block(leg,0,-.866,-.022,.217,.035,.29,black)
 }
 let prop,job,mouth
 function face(){
  if(mouth)return
  mouth=block(body,0,1.538,-.152,.062,.012,.015,0x763729)
  block(body,0,1.593,-.162,.032,.032,.026,0xc8805c)
  for(let d of [-1,1]){
   block(body,d*.073,1.681,-.16,.053,.008,.012,black).rotation.z=.09*d
   block(body,d*.154,1.61,0,.035,.067,.059,skin)
   block(body,d*.07,1.656,-.17,.009,.009,.008,white)
  }
 }
 return {root,gear(role){
  job=role;face()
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
 },shelter(){arms[1].rotation.x=1.35;arms[1].rotation.z=-.18},speak(t){
  face();body.position.y=.008*Math.sin(t*3)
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
  if(mouth)mouth.scale.y=1;body.position.y=Math.abs(Math.sin(t))*.047*amount
  legs.forEach((l,i)=>{l.rotation.x=(i?1:-1)*(jump?.56:Math.sin(t)*amount*.74);arms[i].rotation.x=wave&&i?1.15+.24*Math.sin(t*.55):-l.rotation.x*.84})
 }}
}
export function car(x,z,yaw,paint,name,traffic=false){
 let root=group(s,x,0,z),body=group(root),wheels=[]
 root.rotation.y=-yaw
 const add=(...args)=>block(body,...args)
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
 const jacket=0x10625f,skin=0xcb8865,pants=0x253146,cap=0xffb323
 const coat=block(chest,0,.185,0,.449,.50,.285,jacket,.134)
 for(let mesh of chest.children)if(mesh.material?.color.getHex()===jacket){mesh.material=mesh.material.clone();mesh.userData.coat=true}
 block(chest,0,.083,0,.421,.30,.268,jacket,.093)
 block(chest,0,.382,.07,.405,.175,.29,jacket,.084)
 block(chest,0,.211,.193,.352,.438,.19,0x192a37,.08)
 block(chest,0,.141,.284,.296,.194,.08,0x384a53,.04)
 block(chest,0,.292,.292,.152,.042,.021,cap)
 block(head,0,0,0,.132,.176,.132,skin,.063)
 block(head,0,.157,-.018,.247,.288,.251,skin,.12)
 block(head,0,.234,.024,.264,.211,.242,0x251f24,.1)
 block(head,0,.285,0,.291,.151,.303,cap,.074)
 block(head,0,.259,-.14,.286,.027,.179,cap)
 block(head,0,.262,.149,.116,.037,.019,black)
 block(head,0,.129,-.142,.033,.04,.034,skin)
 const joints=[]
 for(let d of [-1,1]){
  block(head,d*.122,.146,0,.038,.064,.048,skin)
  block(head,d*.053,.157,-.14,.024,.019,.015,black)
  block(chest,d*.151,.24,-.115,.041,.368,.075,black)
  const arm=link(chest,d*.239,.352,0),elbow=link(arm,0,-.306,0)
  block(arm,0,-.127,0,.139,.356,.166,jacket,.067)
  block(arm,0,-.134,0,.146,.04,.17,white)
  block(elbow,0,-.117,0,.125,.301,.137,jacket,.061)
  block(elbow,0,-.244,0,.125,.054,.13,black)
  block(elbow,0,-.322,0,.102,.133,.11,skin,.047)
  let thigh=link(hips,d*.102,0,0),knee=link(thigh,0,-.43,0),ankle=link(knee,0,-.402,0)
  block(thigh,0,-.171,0,.194,.55,.228,pants,.092)
  block(knee,0,-.171,0,.159,.461,.178,pants,.076)
  block(ankle,0,-.028,-.052,.166,.134,.291,white,.05)
  block(ankle,0,-.081,-.052,.173,.045,.302,0x152531)
  joints.push({arm,elbow,thigh,knee,ankle,d})
 }
 return {root,joints,chest,hips,pose(t,amount,jump=false,seat=false,time=0,land=0){
  hips.position.y=seat?.925:.925-.035*amount+.027*Math.abs(Math.sin(t))*amount+.005*Math.sin(time*3)-land*.6
  chest.rotation.x=seat?-.26:-.14*amount-land
  head.rotation.x=-chest.rotation.x*.65
  chest.rotation.y=seat?0:Math.sin(t)*amount*.105
  for(const {arm,elbow,thigh,knee,ankle,d} of joints){
   let swing=d*Math.sin(t),fold=Math.max(0,d*Math.cos(t))
   arm.rotation.z=d*.088;arm.rotation.x=seat?.83:jump?.78:-swing*amount*.61
   elbow.rotation.x=seat?.45:.16+amount*.59
   thigh.rotation.x=seat?1.06+d*Math.cos(t)*amount*.34:jump?.88+d*.36:(swing*.68+.19)*amount
   knee.rotation.x=seat?-1.38:jump?-1.08:-fold*amount*.95
   ankle.rotation.x=-(knee.rotation.x+thigh.rotation.x)*.48
   if(!seat&&!jump){
    const lift=Math.max(0,d*Math.cos(t)),reach=.33*amount*swing
    const down=hips.position.y-.105-lift*amount*.21
    const bend=Math.acos(T.MathUtils.clamp((down*down+reach*reach-.43**2-.402**2)/(2*.43*.402),-.999,.999))
    thigh.rotation.x=Math.atan2(reach,down)+Math.atan2(.402*Math.sin(bend),.43+.402*Math.cos(bend))
    knee.rotation.x=-bend;ankle.rotation.x=bend-thigh.rotation.x-.32*lift*amount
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


