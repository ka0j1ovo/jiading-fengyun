import {T,s,c,V,data} from './campus.js'
import {block,group} from './actors.js'
export function dispatch(cops,blocked,dist,forward){
 const roads=[],view=new T.Frustum(),m=new T.Matrix4(),sphere=new T.Sphere(new V(),4)
 for(const r of data.roads){
  const path=r.g[0],w=parseFloat(r.t.width)||6
  for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],[u,v]=path[j],len=Math.hypot(u-x,v-z)
   for(let k=3;k<len;k+=7)roads.push({p:new V(x+(u-x)*k/len,0,z+(v-z)*k/len),a:Math.atan2(u-x,z-v),w})
  }
 }
 const gates=[0,1].map(()=>{
  const root=group(s);root.visible=false
  const bars=[]
  for(let j=-2;j<=2;j++){
   const box=group(root,j*1.42,0,0)
   block(box,0,.42,0,1.36,.8,.48,0x333947)
   for(let k=-2;k<=2;k++)block(box,k*.26,.58,0,.25,.32,.53,k%2?0xff4f22:0xffefce)
   const lamp=block(box,0,.91,0,.24,.17,.18,0xffae15)
   lamp.material=new T.MeshBasicMaterial({color:0xffb226})
   bars.push({box,lamp,j,broken:false})
  }
  return {root,bars}
 })
 const overhead=new T.Frustum()
 let broadcast=false
 function aerial(camera){
  broadcast=!!camera
  if(camera){camera.updateMatrixWorld(true);overhead.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))}
 }
 function scan(){c.updateMatrixWorld(true);view.setFromProjectionMatrix(m.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))}
 function unseen(p){sphere.center.copy(p);sphere.center.y+=1;return !view.intersectsSphere(sphere)&&(!broadcast||!overhead.intersectsSphere(sphere))}
 function spawn(center,i,cars){
  let at,best=Infinity
  for(const {p} of roads){
   const d=dist(p,center)
   if(d<30+i*10||d>=best||!unseen(p)||cars.some(v=>dist(v.root.position,p)<6)||blocked(p.x,p.z,1.65))continue
   best=d;at=p
  }
  return at
 }
 function collision(x,z,r,skip){
  for(const {v} of cops){
   if(!v.root.visible||v===skip)continue
   const p=v.root.position,a=-v.root.rotation.y,dx=x-p.x,dz=z-p.z
   if(Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<1+r&&Math.abs(dx*Math.sin(a)-dz*Math.cos(a))<2.14+r)return v
  }
  for(const g of gates){
   if(!g.root.visible||g.height<.44)continue
   const d=x-g.root.position.x,e=z-g.root.position.z,a=-g.root.rotation.y
   if(Math.abs(d*Math.sin(a)-e*Math.cos(a))>r+.32)continue
   const w=d*Math.cos(a)+e*Math.sin(a)
   for(const bar of g.bars)if(!bar.broken&&Math.abs(w-bar.j*1.42)<r+.69)return bar
  }
 }
 function update(n,p,yaw,time,dt){
  scan()
  for(const [index,g] of gates.entries()){
   const enabled=n>=3+index*2
   if(g.root.visible){
    const far=dist(p,g.root.position)>95
    const retire=!enabled||far
    g.height=T.MathUtils.clamp(g.height+dt*(retire?-1.4:1.4),0,1)
    g.root.scale.y=Math.max(.001,g.height)
    if(!g.height){g.root.visible=false;g.cool=time+2;continue}
    for(const b of g.bars){
     b.lamp.visible=Math.floor(time*5+b.j)%2===0
     if(b.broken){b.box.rotation.x=Math.min(1.55,b.box.rotation.x+dt*5);b.box.position.z-=dt*Math.max(0,1.55-b.box.rotation.x)*3}
    }
   }else if(enabled&&time>=(g.cool||0)){
    g.cool=time+1.2
    const dir=forward(yaw);let pick,score=Infinity
    for(const a of roads){
     const d=dist(a.p,p)
     if(d<32||d>96||a.w<4||gates.some(b=>b.root.visible&&dist(b.root.position,a.p)<29))continue
     const cosine=a.p.clone().sub(p).dot(dir)/d
     if(cosine<.25)continue
     const cost=Math.abs(d-49-index*24)+38*(1-cosine)+13*(1-Math.abs(forward(a.a).dot(dir)))
     if(cost>=score||blocked(a.p.x,a.p.z,1.6))continue
     pick=a;score=cost
    }
    if(!pick)continue
    g.root.position.copy(pick.p);g.root.rotation.y=-pick.a;g.root.visible=true;g.height=.01;g.root.scale.y=.01
    for(const b of g.bars){b.box.visible=true;b.box.rotation.x=b.box.position.z=0;b.broken=false}
   }
  }
 }
 function retire(u,dt,p){
  const car=u.v.root,man=u.p.root
  if(!car.visible)return
  u.searching=true;u.lights.forEach(l=>l.visible=false)
  if(u.out){
   const delta=car.position.clone().sub(man.position)
   if(delta.length()>1.85){
    man.position.add(delta.normalize().multiplyScalar(dt*3.6));man.rotation.y=-Math.atan2(delta.x,-delta.z);u.p.pose(performance.now()*.009,.6)
    return
   }
   man.visible=u.out=false
  }
  if(unseen(car.position)&&dist(car.position,p)>25){car.visible=false;return}
  if(u.v.wreck||u.v.burning)return
  const a=-car.rotation.y
  for(const turn of [0,.52,-.52,1.1,-1.1,1.6,-1.6,3.14]){
   const dir=forward(a+turn),q=car.position.clone().addScaledVector(dir,2.35)
   if(blocked(q.x,q.z,.94,u.v)||dist(q,p)<2.6)continue
   car.position.addScaledVector(dir,dt*7);car.rotation.y=-a-turn;break
  }
 }
 function clear(){for(const g of gates){g.root.visible=false;g.cool=0}}
 return {aerial,scan,unseen,spawn,collision,update,gates,retire,clear}
}
