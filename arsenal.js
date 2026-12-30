import {playerArms} from './first-arms.js'
import {T,s,V} from './campus.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import assets from './kenney/assets.json'
export const equipment=['徒手','手枪','冲锋枪','步枪','火箭炮']
export const delay=[.4,.32,.105,.185,1.48]
export const capacity=[0,12,30,24,1],reloadTime=[0,1.1,1.55,1.85,3.2]
export function arsenal(hand,camera){
 const models=[],buffers=[],loader=new GLTFLoader()
 const fp=new T.Group();s.add(fp);const hands=playerArms(fp)
 const ready=Promise.all(assets.guns.map(async(json,i)=>{
  const {scene}=await loader.parseAsync(json,'')
  const box=new T.Box3().setFromObject(scene),k=[.38,.62,.94,.86][i]/box.getSize(new V()).z
  const o=new T.Group();scene.position.sub(box.getCenter(new V()));o.add(scene);o.scale.setScalar(k)
  if(i===3){
   const barrel=new T.Mesh(new T.CylinderGeometry(.11,.11,1.12,12),new T.MeshStandardMaterial({color:0x465456}))
   barrel.rotation.x=Math.PI/2;barrel.position.set(0,.12,-.16);o.add(barrel)
  }
  o.visible=false;models[i]=o;hand.add(o)
 }))
 const flash=new T.PointLight(0xffac52,0,4);s.add(flash)
 let loaded=false
 function init(ctx){
  if(loaded)return
  loaded=true
  assets.audio.forEach((data,i)=>ctx.decodeAudioData(Uint8Array.from(atob(data),x=>x.charCodeAt(0)).buffer).then(b=>buffers[i]=b).catch(()=>{}))
 }
 function play(ctx,bus,index,volume){
  if(!ctx||!bus||!buffers[index])return false
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=buffers[index];source.playbackRate.value=.84+Math.random()*.12
  gain.gain.value=volume;source.connect(gain).connect(bus);source.start();return true
 }
 function view(n,first,dt,recoil,lower,state){
  flash.intensity*=Math.exp(-dt*27)
  fp.position.copy(camera.position);fp.quaternion.copy(camera.quaternion)
  const {focus,hand:side,stage,punch,step,stride,time,color,show}=state
  hands(first&&show,n,punch,side,stage,step,stride,time,focus,color,lower)
  const sway=(.014*Math.sin(step)*stride+.003*Math.cos(time*3))*(1-focus)
  models.forEach((o,i)=>{
   o.visible=n===i+1
   if(!o.visible)return
   const parent=first?fp:hand
   if(o.parent!==parent)parent.add(o)
   if(first){o.position.set(.22-.111*focus+sway,-.19-.09*lower+.06*focus+Math.sin(step*2)*stride*.008,-.62+recoil*.04);o.rotation.set(.06+recoil*.12-.38*lower,.11,.48*lower)}
   else{o.position.set(0,-.17,0);o.rotation.set(-Math.PI/2,0,0)}
  })
 }
 function tracer(a,b,tint,ms=90){
  flash.position.copy(a);flash.intensity=5
  const line=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color:tint,transparent:true,opacity:.85}))
  s.add(line)
  setTimeout(()=>{s.remove(line);line.geometry.dispose();line.material.dispose()},ms)
 }
 return {ready,models,buffers,init,view,play,tracer}
}
