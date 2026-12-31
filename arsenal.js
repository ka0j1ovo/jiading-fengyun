import {playerArms} from './first-arms.js'
import {T,s,V} from './campus.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {dispatchAudio,playClip} from './dispatch-audio.js'
import {streaks} from './feedback.js'
import takes from './reports/takes.json'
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
  o.userData.tip=new T.Box3().setFromObject(o).min.z
  o.visible=false;models[i]=o;hand.add(o)
 }))
 const flash=new T.PointLight(0xffac52,0,4);s.add(flash)
 const beams=streaks(),shots=[[],[],[]],round=[0,0,0],tails=[]
 let loaded=false,rocket=0
 function init(ctx){
  if(loaded)return
  loaded=true
  const decoded=takes.map((row,i)=>row.map((raw,j)=>ctx.decodeAudioData(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)).buffer)
   .then(buffer=>{shots[i][j]=buffer;if(j===0)buffers[i]=buffer}).catch(console.warn)))
  const bank=dispatchAudio(ctx)
  return Promise.all([...decoded.flat(),bank.ready.then(()=>{buffers[3]=bank.clips.lift;buffers[4]=bank.clips.crack})])
 }
 function play(ctx,bus,index,volume,enemy=false,pan=0,delay=0,distant=false){
  if(ctx&&bus&&index<3&&shots[index][0]){
   const bank=shots[index],now=ctx.currentTime
   const rate=[1,1.025,1][index]*(.974+Math.random()*.052)
   function sample(buf,gain,offset,pitch){
    const a=ctx.createBufferSource(),g=ctx.createGain()
    a.buffer=buf;a.playbackRate.value=pitch;g.gain.value=gain*volume
    a.connect(g).connect(bus);a.start(now+offset);return {a,g}
   }
   sample(bank[round[index]++%2]||bank[0],enemy?.84:1.36,0,rate)

   const key=index+(enemy?3:0),prev=tails[key]
   if(prev&&now-prev.at<.32){prev.g.gain.setTargetAtTime(0,now,.017);prev.a.stop(now+.08)}
   if(bank[2])tails[key]={...sample(bank[2],enemy?.55:.38,.095,rate),at:now}
   return true
  }
  if(!ctx||!bus||!buffers[index])return false
  const clips=dispatchAudio(ctx).clips
  if(index===3){
   playClip(ctx,bus,rocket++%2?clips.lift2:clips.lift,volume*1.35,.96+Math.random()*.07)
  }else{
   const stereo=ctx.createStereoPanner(),filter=ctx.createBiquadFilter()
   stereo.pan.value=Math.max(-1,Math.min(1,pan))
   filter.frequency.value=distant?1400:11500
   filter.connect(stereo).connect(bus)
   playClip(ctx,filter,clips.crack,volume,.91+Math.random()*.17,delay)
   playClip(ctx,filter,clips.debris,volume*.41,.87+Math.random()*.24,delay+.065)
  }
  return true
 }
 function view(n,first,dt,recoil,lower,state){
  beams.step(dt)
  flash.intensity*=Math.exp(-dt*27)
  fp.position.copy(camera.position);fp.quaternion.copy(camera.quaternion)
  const {focus,hand:side,stage,punch,step,stride,time,color,show}=state
  hands(first&&show,n,punch,side,stage,step,stride,time,focus,color,lower,state.gesture)
  const sway=(.014*Math.sin(step)*stride+.003*Math.cos(time*3))*(1-focus)
  models.forEach((o,i)=>{
   o.visible=n===i+1
   if(!o.visible)return
   const parent=first?fp:hand
   if(o.parent!==parent)parent.add(o)
   if(first){o.position.set(.22-.111*focus+sway,-.19-.09*lower+.06*focus+Math.sin(step*2)*stride*.008,-.62+recoil*.04);o.rotation.set(.06+recoil*.12-.38*lower,.11,.48*lower)}
   else{o.position.set(0,[0,.057,.066,.079,.093][n],-[0,.08,.113,.17,.16][n]);o.rotation.set(0,0,0)}
  })
 }
 function tracer(a,b,tint,ms=90){
  flash.position.copy(a);flash.intensity=5
  beams.emit(a,b,tint,ms)
 }
 function muzzle(n,first){
  const o=models[n-1]
  if(!o?.visible||o.parent!==(first?fp:hand))return first?camera.localToWorld(new V(.16,-.15,-.64)):hand.getWorldPosition(new V())
  return o.localToWorld(new V(0,0,o.userData.tip/o.scale.z))
 }
 return {palm:fp.children[1].children[0],muzzle,ready,models,buffers,init,view,play,tracer}
}
