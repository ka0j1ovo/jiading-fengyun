import {surface,T,s,V,pi,clamp,data,lamps,canvas,tex} from './campus.js'
import {block,group,student,car,shuttle} from './actors.js'
import {propModel} from './handoff.js'
import {shelves,windowsMenu,books} from './campus-goods.js'
export const doors=[
 ['2 号宿舍',137.8,45.8,'休息到早上'],['第一食堂',145.5,-206,'吃面 · 8 元'],['第一教学楼',-40,98,'休息 1 小时'],['联合图书馆',-141,-96,'阅读 1 小时'],['校园超市',155,120,'买饭团 · 5 元']
].map(([name,x,z,action],id)=>({name,p:new V(x,0,z),action,id}))
function placard(parent,text,x,y,z,w,h){
 let g=canvas(512);g.canvas.height=128;g.fillStyle='#153b40';g.fillRect(0,0,512,128);g.fillStyle='#fff2cc';g.font='bold 68px Microsoft YaHei';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,64,478)
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(g)}));m.position.set(x,y,z);parent.add(m)
}
// Centre on the actual facade edge. The threshold stays just outside the wall collider.
const entries=[[139.66,45.8,-1,.008],[148.4,-206,-1,.019],[-40,101.5,.26,-.966],[-141,-92,0,-1],[155,123,0,-1]]
for(const door of doors){
 const [x,z,nx,nz]=entries[door.id],n=door.normal=new V(nx,0,nz).normalize()
 door.p.set(x,0,z).addScaledVector(n,.48)
 const frame=door.tag=group(s)
 frame.position.copy(door.p).addScaledVector(n,.25);frame.rotation.y=Math.atan2(nx,nz)
 const yellow=new T.MeshBasicMaterial({color:0xffda48}),glass=new T.MeshBasicMaterial({color:0xfcd55b,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide})
 for(const side of [-1,1]){
  block(frame,side*1.44,1.63,0,.085,3.26,.085,0xffda48).material=yellow
  block(frame,0,1.63+side*1.59,0,2.9,.085,.085,0xffda48).material=yellow
  block(frame,side*.72,1.63,-.075,1.43,3.18,.05,0x273c45)
  block(frame,side*.72,1.86,-.036,1.28,2.49,.04,0x45707b)
  block(frame,side*.14,1.32,.06,.055,.64,.12,0xe4c07b)
 }
 block(frame,0,1.63,.01,2.8,3.14,.01,0xffdf65).material=glass
 placard(frame,door.name,0,3.68,0,3,.66)
}
export function interior(){
 const tv=canvas(512);tv.canvas.height=256
 const tvMap=tex(tv)
 function news(text,weather){
  tv.fillStyle='#0d2942';tv.fillRect(0,0,512,256);tv.fillStyle='#65f7df';tv.font='bold 28px sans-serif';tv.fillText('JD  /  校园快讯     '+weather,24,50)
  tv.fillStyle='white';tv.font='bold 30px sans-serif'
  for(let i=0;i<3;i++)tv.fillText(text.slice(i*15,i*15+15),24,112+i*50)
  tvMap.needsUpdate=true
 }
 news('靠近电视按 E 看新闻','')
 let cache=new Map(),scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.05,60),avatar=student(),obstacles=[],spots=[],furniture
 scene.background=new T.Color(0xd7dedb);scene.add(avatar.root,new T.HemisphereLight(0xfff9ee,0xd6ac87,2.1))
 let lamp=new T.PointLight(0xffeac6,29,17);lamp.position.set(0,3.55,0);scene.add(lamp)
 const bike=group(avatar.root)
 block(bike,0,.57,0,.39,.21,1.37,0x229c90)
 for(let z of [-.57,.57])block(bike,0,.32,z,.13,.62,.62,0x162331,.3)
 block(bike,0,1,-.5,.52,.09,.086,0x17212b)
 bike.visible=false
 function open(id){
  if(furniture)scene.remove(furniture)
  avatar.root.position.set(0,0,6.15);avatar.root.rotation.y=0
  if(cache.has(id)){({furniture,obstacles,spots}=cache.get(id));scene.add(furniture);return}
  furniture=group(scene);obstacles=[];spots=[];cache.set(id,{furniture,obstacles,spots})
  const spot=(key,label,x,z,w,d,r=1.35,index=0)=>spots.push({key,label,x,z,w:w/2,d:d/2,r,index})
  spot('exit','离开'+doors[id].name,0,7.15,3,.4,1.7)
  const put=(...a)=>block(furniture,...a)
  function display(name,x,y,z,size=1){
   const model=propModel(name);furniture.add(model);model.position.set(x,y,z);model.scale.setScalar(size)
  }
  let wood=0xb78054,steel=0x335057
  put(0,.016,6.72,3,.03,1.54,0x186c62)
  for(const x of [-1,1])put(x,.04,6.15,.06,.02,1.2,0xf6d46b)
  put(0,.04,6.2,.075,.015,.58,white)
  for(const d of [-1,1])put(d*.12,.04,6.39,.07,.016,.36,white).rotation.y=-d*.8
  put(0,-.12,0,14,.24,16,id===0?0xc59164:0xd2c5ab)
  put(0,2,-8,14,4,.2,0xe4e1ce)
  put(0,4.1,0,14,.2,16,0xf8f8ef)
  for(let a of [-1,1]){
   put(a*7,2,0,.2,4,16,0xe0dbc8)
   put(a*7,1,0,.25,1.97,16,0x6f9087)
   for(let z of [-5,-1,3,6]){
    if(id===0&&a===1&&z===6)continue
    put(a*6.84,2.23,z,.1,1.9,2.52,0x90baca)
    put(a*6.73,2.23,z,.1,1.97,.061,white)
    put(a*2.8,3.94,z,2,.06,.41,white)
   }
  }
  placard(furniture,doors[id].name,0,3.22,-7.82,3.7,.8)
  function table(x,z,w,d,h,col){
   obstacles.push([x,z,w/2+.26,d/2+.26]);put(x,h,z,w,.11,d,col)
   for(let a of [-1,1])for(let b of [-1,1])put(x+a*(w/2-.1),h/2,z+b*(d/2-.1),.081,h,.083,steel)
  }
  if(id===0){
   for(let x of [-5.33,5.33])for(let z of [-4,2]){
    spot('bed','休息到次日早上',x,z,2.1,3.4,1.16)
    put(x,2.04,z+.54,2,.16,1.96,0x4a8f98)
    table(x,z,2.1,3.4,1.7,steel);put(x,1.855,z,2.02,.22,3.28,0x669abb);put(x,2,z-1,1.54,.16,.72,white)
    table(x,z,1.69,1.14,.76,wood);put(x,1.18,z,.76,.47,.11,steel)
    for(let j=0;j<5;j++)put(x*.819,.28+j*.302,z+1.1,.12,.076,.73,steel)
   }
   spot('tv','查看校园新闻',0,-7.4,3.7,.95)
   spot('fridge','冷藏饭团',-3,-7.35,1.1,1)
   put(-3.35,.91,-6.81,.055,.49,.09,steel)
   placard(furniture,'冰 箱',-3,1.66,-6.82,.78,.25)
   // The cabinet sits flush against the right wall.
   const x=6.45,z=5.47
   const cabinet=group(furniture,x,0,z)
   cabinet.rotation.y=-pi/2
   const panel=(a,y,b,...args)=>block(cabinet,a-x,y,b-z,...args)
   spot('locker','打开储物柜',x,z,.82,1.74)
   obstacles.push([x,z,.68,1.13])
   panel(x,1.16,z,1.74,2.32,.82,0x1c4852)
   for(const side of [-1,1]){
    const a=x+side*.416
    panel(a,1.16,z+.42,.79,2.22,.05,0x438884)
    panel(x+side*.13,1.15,z+.49,.055,.34,.09,0xffce65)
    for(let i=0;i<4;i++)panel(a,.24+i*.072,z+.45,.46,.023,.022,steel)
   }
   placard(cabinet,'储 物 柜',0,1.94,.455,1.25,.35)
   spot('mirror','换一件外套',3,-7.44,1.34,.54)
   put(3,1.23,-7.44,1.34,2.46,.54,wood)
   put(3,1.27,-7.15,1.17,2.18,.06,0xa4d4db)
   put(3,1.86,-7.1,.09,1,.02,white).rotation.z=-.59
   put(0,1.38,-7.4,3.7,2.76,.95,wood)
   put(-3,.95,-7.35,1.1,1.9,1,0xccdfde);put(-3,1.37,-6.84,1.1,.04,.04,steel)
   put(0,1.66,-6.86,2.95,1.62,.12,0x162432);const screen=new T.Mesh(new T.PlaneGeometry(2.82,1.5),new T.MeshBasicMaterial({map:tvMap}))
   screen.position.set(0,1.66,-6.77);furniture.add(screen)

  }else if(id===4||id===3){
   for(let x of [-4,4])for(let z of [-4,1,4]){
    const idx=(x>0?3:0)+[-4,1,4].indexOf(z)
    spot('shelf',doors[id].action,x,z,3.9,.88,1.24,idx)
    placard(furniture,id===4?shelves[idx].join(' / '):Object.keys(books)[idx],x,2.26,z+.46,2.16,.38)
    table(x,z,3.9,.88,.26,steel)
    for(let i=0;i<4;i++){
     put(x,.34+i*.52,z,3.9,.082,.9,wood)
     if(id===4){
      for(let j=0;j<7;j++)display(shelves[idx][0],x-1.5+j*.5,.56+i*.52,z,1.54)
     }else for(let j=0;j<12;j++)put(x-1.68+j*.303,.59+i*.52,z,.25,.28+((j+i)%3)*.052,.51,[0xcc6840,0x245b67,0xe3a93c,0x8cab79][(j+i)%4])
    }
   }
   table(0,-6.76,4,1,.98,wood)
   spot('desk',doors[id].action,0,-6.76,4,1)
   if(id===4){
    put(1.19,1.49,-6.76,1.07,1,.61,0x17344d)
    put(1.19,2.11,-6.76,1.16,.26,.66,0xffb732)
    placard(furniture,'每日刮刮乐',1.19,2.11,-6.42,1.1,.23)
    placard(furniture,'★  ¥  ★',1.19,1.67,-6.44,.94,.45)
    put(1.19,1.25,-6.43,.75,.08,.18,0xffbf36)
   }
   put(0,1.28,-6.76,.82,.46,.14,steel)
   placard(furniture,id===4?'饭团  ¥5':'借阅处',0,1.28,-6.68,.79,.25)

  }else{
   if(id===1){
    
    for(let x=-4;x<=4;x+=2){
     spot('counter','点餐',x,-6.6,1.88,1.8,1.35,(x+4)/2)
     placard(furniture,windowsMenu[(x+4)/2].join(' / '),x,2.21,-7.63,1.58,.46)
     for(const side of [-1,1]){
      const menu=windowsMenu[(x+4)/2]
      display(menu[side>0?menu.length-1:0],x+.31*side,1.45,-6.54,1.6)
     }
    }
   }
   if(id===2){
    spot('lectern','提交文具',0,-5.93,3.8,1)
    placard(furniture,'文具回收 · 一套 20 元',0,2.04,-7.69,3.55,.59)
    put(0,1.23,-5.94,.95,.38,.57,0xffbb42)
    put(0,1.43,-5.94,.72,.024,.34,0x203748)
    put(0,1.92,-7.8,7,1.9,.13,0x244f45);table(0,-5.93,3.8,1,1,wood)}
   else{table(0,-6.6,11,1.8,1,steel);for(let x=-4;x<=4;x+=2){put(x,1.2,-6.55,1.38,.23,1,0xcd8634);put(x,2.21,-7.72,1.6,.72,.14,0xe9bd66)}}
   for(let x of [-4.1,-1.56,1.56,4.1])for(let z of [-3,.17,3.33]){
    if(id===2){
     spot('class',doors[id].action,x,z+.46,1.89,1.86,.98,[-4.1,-1.56,1.56,4.1].indexOf(x))
     put(x,.88,z,.46,.065,.32,white)
     if(x===-4.1)put(x,.932,z,.32,.03,.03,0xffbf25).rotation.y=.26
     else if(x===-1.56)put(x,.953,z,.15,.08,.089,0xff878b)
     else if(x===1.56)put(x,.924,z,.43,.024,.084,0x5093a1)
     else put(x,.932,z,.31,.054,.26,0x2d617d)
    }
    table(x,z,1.89,1,.79,wood);table(x,z+1,1.43,.5,.44,id===1?0xeb872b:steel)
   }
  }
  avatar.root.position.set(0,0,6.15)
 }
 const white=0xfff8e1
 function render(r,keys,dt,t,draw){
  let p=avatar.root.position
  let dx=+!!keys.KeyD- +!!keys.KeyA,dz=+!!keys.KeyS- +!!keys.KeyW
  let ok=(x,z)=>!obstacles.some(([a,b,u,v])=>Math.abs(x-a)<u&&Math.abs(z-b)<v)
  let x=clamp(p.x+dx*dt*4,-6.4,6.4),z=clamp(p.z+dz*dt*4,-6.2,6.4)
  if(ok(x,p.z))p.x=x;if(ok(p.x,z))p.z=z
  if(dx||dz)avatar.root.rotation.y=Math.atan2(-dx,-dz)
  avatar.pose(t*8,dx||dz?.77:0,false,bike.visible)
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();cam.position.set(p.x*.85,3.48,p.z+4.3);cam.lookAt(p.x,1,p.z-1);draw?.(avatar,scene);r.render(scene,cam)
 }
 function nearby(){
  const p=avatar.root.position
  let best=null,min=Infinity
  for(const o of spots){
   const d=Math.hypot(Math.max(0,Math.abs(p.x-o.x)-o.w),Math.max(0,Math.abs(p.z-o.z)-o.d))
   const score=d+.04*Math.hypot(p.x-o.x,p.z-o.z)
   if(d<=o.r&&score<min){best=o;min=score}
  }
  return best
 }
 return {open,render,avatar,bike,news,nearby}
}
export function climate(){
 const coords=new Float32Array(3600*6),geo=new T.BufferGeometry()
 for(let i=0;i<coords.length;i+=6){
  coords[i]=Math.random()*48-24;coords[i+1]=Math.random()*22;coords[i+2]=Math.random()*48-24
  coords[i+3]=coords[i]+.04;coords[i+4]=coords[i+1]-.54;coords[i+5]=coords[i+2]
 }
 geo.setAttribute('position',new T.BufferAttribute(coords,3))
 const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xd3e7ff,transparent:true,opacity:.46,depthWrite:false}));s.add(rain)
 const bulbs=new T.InstancedMesh(new T.SphereGeometry(.34,6,6),new T.MeshBasicMaterial({color:0xffdf92}),250)
 let n=0
 for(let [x,y,z] of lamps)bulbs.setMatrixAt(n++,new T.Matrix4().makeTranslation(x,y-.15,z))
 bulbs.count=n;s.add(bulbs)
 const light=new T.PointLight(0xffe0ab,40,18);s.add(light)
 return (weather,day,p,dt)=>{
  bulbs.visible=day<.52;light.position.copy(p);light.position.y+=4;light.intensity=(1-day)*68
  rain.visible=surface.drops>.018
  geo.setDrawRange(0,Math.ceil(surface.drops*3600)*2)
  rain.material.opacity=.18+surface.drops*.28;rain.position.copy(p)
  if(rain.visible){
   for(let i=1;i<coords.length;i+=6){coords[i]=(coords[i]+22-dt*16)%22;coords[i+2]=coords[i-1]+.04+surface.wind.value*.23;coords[i+3]=coords[i]-.54}
   geo.attributes.position.needsUpdate=true
  }
  s.fog.density=[.0037,.008,.019][weather]
 }
}
