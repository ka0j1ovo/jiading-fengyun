// The same illustration appears in the hall and the in-game unlock card.
export function medalArt(id){
 const icons=[
 '<path d="M12 52V11M14 12Q23 6 33 12T54 12V35Q44 41 33 35T14 35Z"/>',
 '<circle cx="32" cy="32" r="22"/><path d="M42 20L36 36L20 43L27 26Z"/>',
 '<path d="M16 10H48V25Q48 39 32 42Q16 39 16 25ZM16 16H6Q6 32 17 32M48 16H58Q58 32 47 32M32 43V53M21 54H43"/>',
 '<path d="M32 7L39 23L57 25L44 38L47 56L32 47L17 56L20 38L7 25L25 23Z"/>'
 ]
 const svg=id===67?'<rect x="6" y="16" width="52" height="37" rx="5"/><circle cx="32" cy="34" r="12"/><path d="M21 16L25 10H39L43 16"/>':
 id===68?'<path d="M32 5L55 18V46L32 59L9 46V18ZM9 18L32 32L55 18M32 32V59"/>':
 id===69?'<ellipse cx="32" cy="22" rx="26" ry="7"/><path d="M16 20Q32 -7 48 20M22 32L13 54M42 32L51 54M32 34V49"/>':
 id===70?'<path d="M32 5L54 14V32Q52 48 32 59Q12 48 10 32V14ZM20 31L29 40L45 22"/>':
 id===65?'<circle cx="15" cy="44" r="8"/><circle cx="46" cy="44" r="8"/><path d="M15 44L23 31H38L46 44H20M39 31L35 20H30M16 29H26M44 14Q48 7 54 13Q56 17 50 20V22M50 27V28"/>':
 id===66?'<circle cx="26" cy="25" r="18"/><path d="M39 39L55 55"/><text x="11" y="29" stroke="none" fill="currentColor" font-size="12" font-family="monospace">0816</text>':icons[id<5?0:1+id%3]
 return '<svg viewBox="0 0 64 64" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+svg+'</svg>'
}
export function hudLayout(){
 const el=id=>document.getElementById(id),card=el('trophy'),waiting=[]
 let remaining=0
 function clear(){waiting.length=0;remaining=0;card.hidden=true}
 function notify(list){waiting.push(...list)}
 function next(dt){
  if(remaining>0)remaining-=dt
  if(remaining>0)return
  const item=waiting.shift()
  if(!item){card.hidden=true;return}
  card.hidden=false
  card.innerHTML='<i>'+medalArt(item.id)+'</i><div><small>成就解锁　/　'+item.group+'</small><strong>'+item.name+'</strong><span>'+item.hint+(item.id===38?' · ¥100':'')+'</span></div>'
  remaining=3.7
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)card.animate([{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],{duration:230})
 }
 // Use actual rendered sizes, including wrapped translations and browser zoom.
 const anchors=['radar','pack','cash','zone','goal','wanted','speed','trophy','result','feed','bulletin','aim','vitalsFoot']
 const moving=['tip','reLine','hints','extra','toast','speech','reHelp','reBike']
 function arrange(){
  const used=[]
  for(const id of anchors){
   const b=el(id).getBoundingClientRect()
   if(b.width&&b.height)used.push(b)
  }
  for(const id of moving){
   const e=el(id)
   if(e.hidden||!e.textContent)continue
   const b=e.getBoundingClientRect()
   if(!b.width)continue
   const x=b.left-(e._dx||0),y=b.top-(e._dy||0),w=b.width,h=b.height
   const lx=Math.min(innerWidth-w-6,Math.max(6,x))
   let tries=[y]
   if(id==='speech'||id==='reHelp'||id==='reBike')tries.push(y-h-10,y-2*h-14)
   else for(let d=8;d<innerHeight;d+=8)tries.push(y-d,y+d)
   const top=tries.find(t=>t>=5&&t+h<=innerHeight-5&&used.every(r=>lx+w+6<=r.left||lx>=r.right+6||t+h+6<=r.top||t>=r.bottom+6))
   e.style.visibility=top==null?'hidden':''
   if(top==null)continue
   const dx=lx-x,dy=top-y
   if(dx!==e._dx||dy!==e._dy)e.style.translate=dx+'px '+dy+'px'
   e._dx=dx;e._dy=dy
   used.push({left:lx,right:lx+w,top,bottom:top+h})
  }
 }
 return {clear,notify,next,arrange}
}
