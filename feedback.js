import {T,V,s} from './campus.js'
// Reuse additive streaks. Keep depth testing against buildings.
export function streaks(){
 const geo=new T.CylinderGeometry(1,1,1,6,1,true),up=new V(0,1,0),delta=new V()
 const pool=[]
 let cursor=0
 function layer(parent){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
  parent.add(m);return m
 }
 return {
  emit(a,b,color,ms){
   delta.subVectors(b,a)
   const len=delta.length()
   if(len<.01)return
   let item=pool[cursor]
   if(!item){
    const root=new T.Group();s.add(root)
    item={root,core:layer(root),halo:layer(root)};pool.push(item)
   }
   cursor=(cursor+1)%24
   const {root,core,halo}=item
   root.visible=true;root.position.lerpVectors(a,b,.5);root.quaternion.setFromUnitVectors(up,delta.normalize())
   const w=ms>=180?.043:.013
   root.scale.set(w,len,w);halo.scale.set(3.6,1,3.6)
   halo.material.color.set(color);core.material.color.set(color).lerp(new T.Color(0xffffff),.52)
   item.life=1;item.duration=Math.max(.135,ms*.00125)
   core.material.opacity=1;halo.material.opacity=.31
  },
  step(dt){
   for(const o of pool)if(o.root.visible){
    o.life=Math.max(0,o.life-dt/o.duration)
    o.core.material.opacity=Math.sqrt(o.life);o.halo.material.opacity=.31*o.life
    o.root.visible=o.life>0
   }
  }
 }
}
export function hitFlash(hud,player,yaw,n,source){
 const el=document.createElement('div')
 el.className='wound'
 const gradient='rgba(235,15,5,.92),transparent 69%'
 const dir=source?Math.atan2(source.x-player.x,player.z-source.z)-yaw:null
 const x=dir===null?50:50+50*Math.sin(dir),y=dir===null?50:50-50*Math.cos(dir)
 el.style.cssText='pointer-events:none;position:absolute;inset:0;background:'+
 (source?'radial-gradient(ellipse 42% 44% at '+x+'% '+y+'%,'+gradient+'),':'')+
 'radial-gradient(ellipse at center,transparent 42%,rgba(192,0,0,.65) 100%)'
 hud.prepend(el)
 el.animate([{opacity:Math.min(1,.68+n*.024)},{opacity:.44,offset:.28},{opacity:0}],{duration:650,fill:'forwards'}).onfinish=()=>el.remove()
}
