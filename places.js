import {T,s,V,pi,clamp,data,lamps,canvas,tex} from './campus.js'
import {block,group,student,car,shuttle} from './actors.js'
export const doors=[
 ['2 号宿舍',137.8,45.8,'休息到早上'],['第一食堂',145.5,-206,'吃面 · 8 元'],['第一教学楼',-40,98,'休息 1 小时'],['联合图书馆',-141,-96,'阅读 1 小时'],['校园超市',155,120,'买饭团 · 5 元']
].map(([name,x,z,action],id)=>({name,p:new V(x,0,z),action,id}))
function placard(parent,text,x,y,z,w,h){
 let g=canvas(512);g.canvas.height=128;g.fillStyle='#153b40';g.fillRect(0,0,512,128);g.fillStyle='#fff2cc';g.font='bold 68px Microsoft YaHei';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,64,478)
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(g)}));m.position.set(x,y,z);parent.add(m)
}
for(let door of doors){
 let a=new T.Mesh(new T.RingGeometry(1.1,1.25,36),new T.MeshBasicMaterial({color:0x48fbe2,side:T.DoubleSide}));a.rotation.x=-pi/2;a.position.copy(door.p);a.position.y=.09;s.add(a)
 let label=canvas(384);label.canvas.height=80;label.fillStyle='#10373dde';label.fillRect(0,0,384,80);label.fillStyle='#75ffe4';label.font='bold 39px Microsoft YaHei';label.textAlign='center';label.fillText('E  ·  '+door.name,192,54)
 let tag=new T.Sprite(new T.SpriteMaterial({map:tex(label)}));tag.position.copy(door.p);tag.position.y=2.75;tag.scale.set(3.6,.75,1);s.add(tag);door.tag=tag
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
 news('按 Enter 查看校园动态','')
 let cache=new Map(),scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.05,60),avatar=student(),obstacles=[],furniture
 scene.background=new T.Color(0xd7dedb);scene.add(avatar.root,new T.HemisphereLight(0xfff9ee,0xd6ac87,2.1))
 let lamp=new T.PointLight(0xffeac6,29,17);lamp.position.set(0,3.55,0);scene.add(lamp)
 const bike=group(avatar.root)
 block(bike,0,.57,0,.39,.21,1.37,0x229c90)
 for(let z of [-.57,.57])block(bike,0,.32,z,.13,.62,.62,0x162331,.3)
 block(bike,0,1,-.5,.52,.09,.086,0x17212b)
 bike.visible=false
 function open(id){
  if(furniture)scene.remove(furniture)
  avatar.root.position.set(0,0,5.42);avatar.root.rotation.y=0
  if(cache.has(id)){({furniture,obstacles}=cache.get(id));scene.add(furniture);return}
  furniture=group(scene);obstacles=[];cache.set(id,{furniture,obstacles})
  const put=(...a)=>block(furniture,...a)
  let wood=0xb78054,steel=0x335057
  put(0,-.12,0,14,.24,16,id===0?0xc59164:0xd2c5ab)
  put(0,2,-8,14,4,.2,0xe4e1ce)
  put(0,4.1,0,14,.2,16,0xf8f8ef)
  for(let a of [-1,1]){
   put(a*7,2,0,.2,4,16,0xe0dbc8)
   put(a*7,1,0,.25,1.97,16,0x6f9087)
   for(let z of [-5,-1,3,6]){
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
    table(x,z,2.1,3.4,1.7,steel);put(x,1.855,z,2.02,.22,3.28,0x669abb);put(x,2,z-1,1.54,.16,.72,white)
    table(x,z,1.69,1.14,.76,wood);put(x,1.18,z,.76,.47,.11,steel)
    for(let j=0;j<5;j++)put(x*.819,.28+j*.302,z+1.1,.12,.076,.73,steel)
   }
   put(0,1.38,-7.4,3.7,2.76,.95,wood)
   put(-3,.95,-7.35,1.1,1.9,1,0xccdfde);put(-3,1.37,-6.84,1.1,.04,.04,steel)
   put(0,1.66,-6.86,2.95,1.62,.12,0x162432);const screen=new T.Mesh(new T.PlaneGeometry(2.82,1.5),new T.MeshBasicMaterial({map:tvMap}))
   screen.position.set(0,1.66,-6.77);furniture.add(screen)

  }else if(id===4||id===3){
   for(let x of [-4,4])for(let z of [-4,1,4]){
    table(x,z,3.9,.88,.26,steel)
    for(let i=0;i<4;i++){
     put(x,.34+i*.52,z,3.9,.082,.9,wood)
     for(let j=0;j<12;j++)put(x-1.68+j*.303,.59+i*.52,z,.25,.28+((j+i)%3)*.052,.51,[0xcc6840,0x245b67,0xe3a93c,0x8cab79][(j+i)%4])
    }
   }
   table(0,-6.76,4,1,.98,wood)
  }else{
   if(id===2){put(0,1.92,-7.8,7,1.9,.13,0x244f45);table(0,-5.93,3.8,1,1,wood)}
   else{table(0,-6.6,11,1.8,1,steel);for(let x=-4;x<=4;x+=2){put(x,1.2,-6.55,1.38,.23,1,0xcd8634);put(x,2.21,-7.72,1.6,.72,.14,0xe9bd66)}}
   for(let x of [-4.1,-1.56,1.56,4.1])for(let z of [-3,.17,3.33]){
    table(x,z,1.89,1,.79,wood);table(x,z+1,1.43,.5,.44,id===1?0xeb872b:steel)
   }
  }
  avatar.root.position.set(0,0,5.42)
 }
 const white=0xfff8e1
 function render(r,keys,dt,t){
  let p=avatar.root.position
  let dx=+!!keys.KeyD- +!!keys.KeyA,dz=+!!keys.KeyS- +!!keys.KeyW
  let ok=(x,z)=>!obstacles.some(([a,b,u,v])=>Math.abs(x-a)<u&&Math.abs(z-b)<v)
  let x=clamp(p.x+dx*dt*4,-6.4,6.4),z=clamp(p.z+dz*dt*4,-6.2,6.4)
  if(ok(x,p.z))p.x=x;if(ok(p.x,z))p.z=z
  if(dx||dz)avatar.root.rotation.y=Math.atan2(-dx,-dz)
  avatar.pose(t*8,dx||dz?.77:0,false,bike.visible)
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();cam.position.set(p.x*.85,3.48,p.z+4.3);cam.lookAt(p.x,1,p.z-1);r.render(scene,cam)
 }
 return {open,render,avatar,bike,news}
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
  rain.visible=weather===1;rain.position.copy(p)
  if(rain.visible){
   for(let i=1;i<coords.length;i+=6){coords[i]=(coords[i]+22-dt*16)%22;coords[i+3]=coords[i]-.54}
   geo.attributes.position.needsUpdate=true
  }
  s.fog.density=[.0037,.008,.019][weather]
 }
}
