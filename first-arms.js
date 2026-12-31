import {Group,Mesh,MeshStandardMaterial,SphereGeometry,CylinderGeometry,Vector3} from 'three'
export function playerArms(parent){
 const sleeve=new MeshStandardMaterial({color:0x147662}),skin=new MeshStandardMaterial({color:0xe2a078}),cuff=new MeshStandardMaterial({color:0x192638})
 const ball=new SphereGeometry(1,14,10),up=new Vector3(0,1,0)
 const list=[-1,1].map(d=>{
  const arm=new Group(),fist=new Group()
  arm.add(fist);parent.add(arm)
  const fore=new Mesh(new CylinderGeometry(.051,.077,1,14),sleeve)
  arm.add(fore)
  function part(x,y,z,w,h,l,material){
   const m=new Mesh(ball,material);m.scale.set(w,h,l);m.position.set(x,y,z);fist.add(m)
  }
  part(0,0,0,.053,.054,.065,skin)
  for(let i=0;i<4;i++)part(d*(i-1.5)*.019,.024,-.03,.015,.033,.028,skin)
  part(-d*.041,.006,-.012,.021,.029,.038,skin)
  part(d*.011,-.012,.063,.059,.055,.032,cuff)
  return {d,arm,fore,fist}
 })
 return function update(show,n,blend,hand,stage,step,stride,time,focus,color,load,gesture){
  sleeve.color.set(color)
  for(const {d,arm,fore,fist} of list){
   arm.visible=show&&!(n===1&&d<0)
   if(!arm.visible)continue
   const progress=1-Math.min(1,blend/(stage===3?.46:.31))
   const jab=(hand?1:-1)===d?Math.pow(Math.sin(Math.PI*Math.pow(progress,.64)),3):0
   const sway=.014*Math.sin(step)*stride+.003*Math.cos(time*3)
   const p=fist.position
   if(!n){
    p.set(d*(.182-.144*jab)+sway,-.143+jab*.107+.01*Math.sin(time*3+d),-.365-.4*jab)
    fist.rotation.z=d*.32
   }else{
    const right=d>0
    p.set((right?.214:.143)-.111*focus+sway,-.24+.06*focus-.074*load+Math.sin(step*2)*stride*.008,right?-.46:-.718+load*.21)
    fist.rotation.z=right?.32:-.84
   }
   if(d>0&&gesture)p.set(...gesture)
   const from=new Vector3(d*.24,-.285,-.108)
   fore.position.lerpVectors(from,p,.5)
   fore.scale.y=from.distanceTo(p)
   fore.quaternion.setFromUnitVectors(up,p.clone().sub(from).normalize())
  }
 }
}
