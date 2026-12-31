import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import file from './student-data.json'

// The game's IK, sitting, vault and weapon code keeps ownership of the live bones.
// The GLB contains an independently sampled pose rig and two skinned surfaces.
export async function loadStudent(hero){
 const bytes=Uint8Array.from(atob(file),ch=>ch.charCodeAt(0))
 const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer,'')
 const bones=hero.skeleton.bones
 const samples=bones.map((b,i)=>scene.getObjectByName('JD_'+i))
 const meshes=[]
 scene.traverse(m=>{if(m.isSkinnedMesh)meshes.push(m)})
 if(!samples.every(Boolean)||meshes.length!==2||meshes.some(m=>m.skeleton.bones.some((b,i)=>b!==samples[i])))throw Error('Student skeleton mismatch')
 const mixer=new T.AnimationMixer(scene)
 const layers=animations.map(clip=>mixer.clipAction(clip).play())
 const old=[]
 for(const b of bones)for(const m of b.children)if(m.isMesh&&m.userData.coat!==undefined)old.push(m)
 const coat=old.find(m=>m.userData.coat)
 for(const m of meshes){
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false
  m.userData.coat=m.name==='Coat'
  if(m.userData.coat&&coat)m.material.color.copy(coat.material.color)
  hero.root.add(m);m.bind(hero.skeleton,new T.Matrix4())
 }
 for(const m of old){m.removeFromParent();m.geometry.dispose()}
 const foot=new Set(hero.joints.flatMap(j=>[j.thigh,j.knee,j.ankle]))
 const arms=new Set(hero.joints.flatMap(j=>[j.arm,j.elbow]))
 const rest=bones.map(b=>b.quaternion.clone())
 const previous=bones.map(b=>b.quaternion.clone())
 let draw=0,prior=-1
 hero.blend=(time,dt,step,stride,air,vertical,across,weapon,aim)=>{
  const sprint=T.MathUtils.smoothstep(stride,.53,.95)
  const gait=Math.min(1,stride/.46),rise=T.MathUtils.smoothstep(vertical,-3,3)
  const weight=[(1-gait)*(1-air),gait*(1-sprint)*(1-air),gait*sprint*(1-air),rise*air,(1-rise)*air]
  for(let i=0;i<layers.length;i++){
   const a=layers[i];a.time=(i?step/(2*Math.PI):time*.38)%1;a.setEffectiveWeight(weight[i])
  }
  mixer.update(0)
  const fresh=prior<0||time-prior>.22||time<prior
  draw=T.MathUtils.damp(draw,weapon?1:0,18,dt)
  for(let i=0;i<bones.length;i++){
   const b=bones[i]
   // Keep the directional foot solver on strafes and slopes of the stride.
   const amount=foot.has(b)?.22*Math.max(0,across):arms.has(b)?.78:b===hero.head?.42:.35
   b.quaternion.slerp(samples[i].quaternion,amount)
  }
  for(let i=0;i<bones.length;i++)rest[i].copy(bones[i].quaternion)
  aim()
  for(let i=0;i<bones.length;i++){
   const b=bones[i],upper=arms.has(b)||b===hero.chest||b===hero.head
   if(upper&&weapon)b.quaternion.slerp(rest[i],1-draw)
   if(!fresh)b.quaternion.slerp(previous[i],Math.exp(-dt*(upper?(weapon?32:21):38)))
   previous[i].copy(b.quaternion)
  }
  prior=time
 }
 return animations.map(a=>a.name)
}

// Solve the support arm in chest space, preserving the shoulder and forearm lengths.
export function alignWeapon(hero,n,pitch,kick,reload){
 const [left,right]=hero.joints
 if(!n){right.wrist.quaternion.identity();return}
 const up=new T.Vector3(0,-1,0),orient=new T.Quaternion().setFromEuler(new T.Euler(-pitch+kick-.64*reload,0,.28*reload,'YXZ'))
 hero.root.updateWorldMatrix(true,false)
 const world=hero.root.getWorldQuaternion(new T.Quaternion()).multiply(orient)
 right.wrist.quaternion.copy(right.elbow.getWorldQuaternion(new T.Quaternion()).invert().multiply(world))
 if(n===1&&!reload)return
 const target=right.wrist.getWorldPosition(new T.Vector3()).add(new T.Vector3(-.05,.005-reload*.06,-[0,0,.18,.29,.24][n]*(1-reload)).applyQuaternion(world))
 const axis=hero.chest.worldToLocal(target).sub(left.arm.position)
 const dist=T.MathUtils.clamp(axis.length(),.04,.626);axis.normalize()
 const projection=(.306**2-.322**2+dist**2)/(2*dist)
 const elbow=new T.Vector3(-.45,-1,.1).addScaledVector(axis,-axis.dot(new T.Vector3(-.45,-1,.1))).normalize()
 elbow.multiplyScalar(Math.sqrt(Math.max(0,.306**2-projection**2))).addScaledVector(axis,projection)
 const forearm=axis.multiplyScalar(dist).sub(elbow).normalize()
 left.arm.quaternion.setFromUnitVectors(up,elbow.normalize())
 left.elbow.quaternion.setFromUnitVectors(up,forearm.applyQuaternion(left.arm.quaternion.clone().invert()))
}
