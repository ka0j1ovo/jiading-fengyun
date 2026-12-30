// Keep the legacy flat item list for quests, shops and old saves.
// Layout is reconciled by item count after any external transaction.
export const items={
 饭团:['补给','恢复全部生命与体力，也能作为礼物。','#ffcb70','<path fill="#cededc" d="M5 48Q3 40 23 12Q32 1 41 12Q60 38 59 48Q59 57 50 57H14Q5 57 5 48"/><path fill="#fffbe9" d="M6 42L24 12Q32 2 40 12L54 39Q58 49 49 49H13Q4 49 6 42"/><path fill="#223f3d" d="M21 34H43V57H21Z"/><path stroke="#548076" d="M25 39V52M30 39V45"/><path stroke="#c3aa90" d="M18 32l3 1m10-13 1 3m9 4 3 2"/>'],
 猫粮:['补给','靠近校园猫按 E 喂食，让它跟随你。','#ffaf69','<path fill="#de673e" d="M13 7H51L48 21L54 57H10L16 21Z"/><path fill="#ffb757" d="M13 7H51V15H13ZM15 22H49L51 49H13Z"/><g fill="#753f32"><path d="M24 39Q32 23 40 39Q43 46 32 43Q20 46 24 39"/><circle cx="21" cy="31" r="3"/><circle cx="29" cy="26" r="3"/><circle cx="37" cy="26" r="3"/><circle cx="44" cy="32" r="3"/></g>'],
 水气球:['投掷','落地溅开水花，影响落点附近的角色。','#5dd9ff','<path fill="#3386da" d="M28 51L25 60H39L36 51Q54 40 53 24A21 20 0 1 0 11 24Q11 40 28 51"/><ellipse cx="30" cy="23" rx="18" ry="17" fill="#57cdff"/><path stroke="white" stroke-width="5" fill="none" d="M19 23Q20 14 28 13"/><path stroke="#93edff" d="M27 52H37"/>'],
 烟雾球:['投掷','产生短时烟幕，遮挡追捕视线。','#c2adff','<path fill="#dedefc" d="M29 23Q13 20 22 11Q23 3 35 7Q48 -1 51 9Q60 22 40 19L35 25Z"/><circle cx="31" cy="39" r="20" fill="#65519c"/><circle cx="28" cy="36" r="16" fill="#a093dd"/><path fill="#302d51" d="M20 19L40 15L42 23L22 27ZM10 38L49 30L51 39L12 47Z"/><path stroke="#dbcaff" d="M17 41L43 36"/>'],
 香蕉皮:['投掷','落地形成滑倒陷阱。','#ffe071','<path fill="#e59e2c" d="M31 31Q18 52 5 42Q5 57 22 54L33 45Q37 61 55 55L46 41Q57 43 61 33Q47 39 37 28L40 9L32 6Z"/><path fill="#ffe469" d="M32 30Q19 47 6 42Q18 58 32 37Q36 55 55 55Q44 49 38 33Q52 44 60 33Q44 38 36 26L40 10L32 7Z"/><path stroke="#966338" stroke-width="5" d="M33 7L40 9"/>'],
 弹簧垫:['投掷','放置弹跳陷阱，弹起经过的角色。','#ff8984','<path fill="#f86458" d="M8 48H56V57H8ZM7 9H57V20H7Z"/><path stroke="#cde5ee" stroke-width="5" fill="none" d="M19 22L45 26L19 32L45 38L19 44L41 47"/><path stroke="#ffe6b7" d="M12 12H51M13 51H51"/>'],
 旧瓶:['回收','东门外回收站可卖 ¥6。','#5be2b1','<g transform="rotate(27 32 32)"><path fill="#3db79e" d="M24 9H40V22L47 29V55Q47 60 32 60Q17 60 17 55V29L24 22Z"/><path fill="#d6fff0" d="M17 33H47V49H17Z"/><path fill="#ffcf70" d="M22 4H42V12H22Z"/><path stroke="#c4fff0" stroke-width="4" d="M24 26L21 30M28 16V20"/><path fill="#249689" d="M32 35Q22 47 32 47Q42 47 32 35"/></g>'],
 废书:['回收','旧书商收购 ¥18，东门回收站收购 ¥12。','#8db9ff','<g transform="rotate(-16 32 32)"><rect x="11" y="7" width="42" height="51" rx="5" fill="#3768ad"/><path fill="#ffedcc" d="M15 45H52V55H15Q9 50 15 45"/><path fill="#77adf6" d="M19 7H53V44H19Z"/><path stroke="#fff1cd" stroke-width="4" d="M26 17H46M26 24H39"/><path fill="#ec7752" d="M32 46V61L37 57L42 61V46Z"/></g>']
}
const names=Object.keys(items)
export const icon=n=>'<svg viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" stroke="#15243188">'+(items[n]?.[3]||'')+'</svg>'
export function layout(l){
 const count=new Map()
 for(const n of l.bag)count.set(n,(count.get(n)||0)+1)
 const slots=Array.from({length:10},(_,i)=>{
  const [n,k]=l.pockets?.[i]||[],a=Math.min(k||0,9,count.get(n)||0)
  if(!a)return null
  count.set(n,count.get(n)-a);return [n,a]
 })
 for(const [n,total] of count){
  let left=total
  for(const v of slots)if(v?.[0]===n&&left){let a=Math.min(left,9-v[1]);v[1]+=a;left-=a}
  while(left>0){const i=slots.indexOf(null);if(i<0)break;slots[i]=[n,Math.min(left,9)];left-=slots[i][1]}
 }
 return l.pockets=slots
}
export const canTake=(l,n)=>layout(l).some(v=>!v||v[0]===n&&v[1]<9)
export function catalogBag(l){
 const slots=layout(l)
 return slots.filter(Boolean).map(([n,k])=>'<span class="bagTag">'+icon(n)+n+' ×'+k+'</span>').join('')||'空'
}
export function inventory(box,l,api){
 const paths=['','M8 17H57V29H32L27 34H23L19 52H7L13 29H8Z','M7 17H48V21H61V26H48V33H39L43 48H33L29 33H21L17 47H7L12 31H7Z','M1 19L16 23H24V18H42V23H54V26H64V30H41L46 43L37 46L32 32H26L22 43H14L18 31L1 36Z','M1 16L11 22H41L51 18L64 27L51 36L41 32H29L25 45H17L21 32H11L1 38Z']
 const gunIcon=g=>'<svg viewBox="0 0 64 64"><path fill="#ffcf73" d="'+paths[g]+'"/></svg>'
 function binding(i){
  const g=l.bindings?.[i]
  return Number.isInteger(g)&&g>0&&g<=api.unlock()?g:0
 }
 let lastClick=0,lastCell=-1,picked=0,drag=-1,confirm=false,stamp='',msg=''
 const update=()=>{stamp='';paint(true)}
 const commit=s=>{l.pockets=s;l.bag=s.flatMap(v=>v?Array(v[1]).fill(v[0]):[]);confirm=false;update()}
 function move(i,j){
  const s=layout(l),a=s[i],b=s[j]
  if(!a||i===j)return
  if(b&&a[0]===b[0]&&b[1]<9){
   const k=Math.min(9-b[1],a[1]);b[1]+=k;a[1]-=k;if(!a[1])s[i]=null
  }else [s[i],s[j]]=[b,a]
  picked=j;msg='';commit(s)
 }
 function use(i){
  const v=layout(l)[i];if(!v)return
  if(!api.use(v[0])){msg=items[v[0]][1];update();return}
  api.close()
 }
 function command(cmd){
  const s=layout(l),v=s[picked];msg=''
  if(cmd==='close')return api.close()
  if(cmd==='sort'){
   l.bag.sort((a,b)=>names.indexOf(a)-names.indexOf(b));l.pockets=[];picked=0;confirm=false;msg='已合并同类物品';update();return
  }
  if(!v)return
  if(cmd==='use')return use(picked)
  if(cmd==='split'){
   const j=s.indexOf(null)
   if(j<0){msg='需要一个空格';update();return}
   if(v[1]<2)return
   const k=Math.floor(v[1]/2);s[j]=[v[0],k];v[1]-=k;commit(s);return
  }
  if(cmd==='one'||cmd==='all'){
   if(!confirm)return
   const k=cmd==='one'?1:v[1];msg='已丢弃 '+v[0]+' ×'+k
   if(!(v[1]-=k))s[picked]=null
   commit(s);return
  }
  confirm=cmd==='drop';update()
 }
 function select(i){picked=i;confirm=false;msg='';update()}
 function key(k){
  if(k==='Escape'||k==='KeyB')return confirm?command('cancel'):api.close()
  if(confirm){if(k==='Enter')command('one');return}
  const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:5,ArrowDown:5}[k]
  if(d)return select((picked+d+10)%10)
  command(({KeyF:'split',KeyG:'sort',Delete:'drop',Enter:'use'})[k])
 }
 function paint(open){
  const id=JSON.stringify([open,l.bag,l.pockets,l.tossItem,l.bindings,api.active(),api.unlock()])
  if(stamp===id)return
  const s=layout(l),v=s[picked],n=v?.[0],info=items[n],armed=api.chosen()
  stamp=JSON.stringify([open,l.bag,s,l.tossItem,l.bindings,api.active(),api.unlock()])
  box.classList.toggle('opened',open)
  const btn=(a,t,off=false)=>'<button data-act="'+a+'" '+(off?'disabled':'')+'>'+t+'</button>'
  const cell=(v,i)=>{
   const g=binding(i)
   if(!open&&g)return '<button class="pocket '+(api.active()===g?'armed':'')+'" style="--ink:#ffce70" data-i="'+i+'" title="'+api.equipment[g]+'"><small>'+(i+1)+'</small>'+gunIcon(g)+'</button>'
   const name=v?.[0]
   return '<button class="pocket '+(open&&picked===i?'picked ':'')+(name&&name===armed?'armed':'')+'" data-i="'+i+'" draggable="'+!!v+'" title="'+(name||'空格')+'" style="--ink:'+(items[name]?.[2]||'#809aaa')+'"><small>'+(i+1)+'</small>'+(v?icon(name)+'<b>'+v[1]+'</b>':'')+'</button>'
  }
  if(!open){box.innerHTML=s.slice(0,5).map(cell).join('')+'<div class="bagkey">Tab<br>背包</div>';return}
  box.innerHTML='<section><header><div><small>JIADING　/　INVENTORY</small><h2>随身背包　<em>'+s.filter(Boolean).length+' / 10</em></h2></div>'+btn('sort','整理　G')+btn('close','关闭　Tab')+'</header><main><div><p>快捷栏　·　1–5　武器优先</p><div class="pockets">'+s.slice(0,5).map(cell).join('')+'</div><p>收纳格　·　每格最多 9 件</p><div class="pockets">'+s.slice(5).map((v,i)=>cell(v,i+5)).join('')+'</div></div><article style="--ink:'+(info?.[2]||'#99acba')+'">'+(v?icon(n)+'<h3>'+n+' ×'+v[1]+'</h3><small>'+info[0]+(armed===n?'　·　已装备':'')+'</small><p>'+info[1]+'</p>':'<h3>空格</h3><p>拖动物品到这里</p>')+'</article></main><div class="gunRow">'+[1,2,3,4].map(g=>{
   const i=[0,1,2,3,4].findIndex(j=>binding(j)===g)
   return '<button data-gun="'+g+'" '+(g>api.unlock()?'disabled':'')+'>'+gunIcon(g)+api.equipment[g]+(i>=0?' ['+(i+1)+']':g>api.unlock()?' · 未解锁':'')+'</button>'
  }).join('')+'</div><footer>'+(confirm?'<strong>丢弃'+n+'？</strong>'+btn('one','丢一件')+btn('all','丢整叠')+btn('cancel','取消'):btn('use',info?.[0]==='投掷'?'装备　Enter':'使用　Enter',!v)+btn('split','拆分　F',!v||v[1]<2)+btn('drop','丢弃　Del',!v))+'</footer><div class="bagNote">'+(msg||'选上排格子再点武器绑定，再点解绑　·　拖动合并，双击使用')+'</div></section>'
 }
 const slot=e=>e.target.closest('[data-i]')
 box.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.gun){
  if(picked>=5){msg='请先选中上排 1–5 格';update();return}
  const g=+b.dataset.gun,remove=binding(picked)===g
  l.bindings=Array.from({length:5},(_,i)=>i===picked?(remove?0:g):binding(i)===g?0:binding(i))
  lastCell=-1;confirm=false;msg=(picked+1)+' · '+(remove?'已恢复道具快捷键':api.equipment[g]+' · 再点解绑');update();return
 }if(b.dataset.act){lastCell=-1;command(b.dataset.act);return}const i=+b.dataset.i,now=performance.now();if(lastCell===i&&now-lastClick<340){lastCell=-1;use(i)}else{select(i);lastCell=i;lastClick=now}}
 
 box.ondragstart=e=>{const b=slot(e);if(!b||confirm)return e.preventDefault();drag=+b.dataset.i;e.dataTransfer.setData('text/plain',String(drag))}
 box.ondragover=e=>{if(slot(e)&&drag>=0){e.preventDefault();slot(e).classList.add('over')}}
 box.ondragleave=e=>slot(e)?.classList.remove('over')
 box.ondrop=e=>{e.preventDefault();const b=slot(e);if(b&&drag>=0)move(drag,+b.dataset.i);drag=-1}
 box.ondragend=()=>{drag=-1;box.querySelectorAll('.over').forEach(b=>b.classList.remove('over'))}
 return {binding,paint,key,open(){lastCell=-1;select(layout(l).findIndex(Boolean)<0?0:layout(l).findIndex(Boolean))}}
}
