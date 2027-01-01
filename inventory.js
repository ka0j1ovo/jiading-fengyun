// Keep the legacy flat item list for quests, shops and old saves.
// Layout is reconciled by item count after any external transaction.
import {goods} from './campus-goods.js'
import {icons} from './rewards.js'
export const items={...goods(),...icons(),
 '异常曝光的照片':['收藏','压暗画面后，舷窗里站着几个细长的人影。','#a3dffc','<path fill="#faf2d0" d="M5 9H59V58H5Z"/><path fill="#142039" d="M10 14H54V46H10Z"/><ellipse fill="#86eefa" cx="32" cy="29" rx="18" ry="6"/><path fill="#fff" d="M27 32H37L46 46H18Z"/>'],
 '未知立方体':['装置','使用后低重力持续 15 秒，冷却 180 秒。','#73fafa','<path fill="#132232" stroke="#7ff" d="M32 4L56 18V46L32 60L8 46V18ZM8 18L32 32L56 18M32 32V60"/>'],
 '不属于地球的金属':['收藏','边缘刻着七个刻度。靠近耳边，能听到断续的电流声。','#cebaff','<path fill="#96a5c7" stroke="#faf2ff" d="M12 44L19 18L47 6L55 35L30 57ZM19 18L37 31L47 6M37 31L30 57"/>'],
 '重力发生器':['装置','在室外将附近人、车与杂物弹向空中。冷却 30 秒。','#90fadd','<circle cx="32" cy="32" r="25" fill="#18454e" stroke="#7ff"/><circle cx="32" cy="32" r="11" fill="#7ff"/><path stroke="#fff" fill="none" d="M5 39L58 25M13 13L51 51"/>'],
 珍珠奶茶:['补给','恢复 30 生命和全部体力，60 秒内跑步消耗减半。','#f8bd70','<path d="M43 4L31 31" stroke="#b5ffef" stroke-width="6"/><path fill="#f5e6cb" d="M12 17H52L46 58H18Z"/><path fill="#cb8847" d="M16 24H48L44 56H20Z"/><path d="M11 16H53" stroke="#ffd392" stroke-width="7"/><g fill="#442234"><circle cx="25" cy="50" r="4"/><circle cx="34" cy="49" r="4"/><circle cx="41" cy="43" r="4"/><circle cx="27" cy="39" r="4"/></g>'],
 饭团:['补给','回满生命与体力，获得 20 点护盾，持续 45 秒。也能作为礼物。','#ffcb70','<path fill="#cededc" d="M5 48Q3 40 23 12Q32 1 41 12Q60 38 59 48Q59 57 50 57H14Q5 57 5 48"/><path fill="#fffbe9" d="M6 42L24 12Q32 2 40 12L54 39Q58 49 49 49H13Q4 49 6 42"/><path fill="#223f3d" d="M21 34H43V57H21Z"/><path stroke="#548076" d="M25 39V52M30 39V45"/><path stroke="#c3aa90" d="M18 32l3 1m10-13 1 3m9 4 3 2"/>'],
 猫粮:['补给','靠近校园猫按 E 喂食，让它跟随你。','#ffaf69','<path fill="#de673e" d="M13 7H51L48 21L54 57H10L16 21Z"/><path fill="#ffb757" d="M13 7H51V15H13ZM15 22H49L51 49H13Z"/><g fill="#753f32"><path d="M24 39Q32 23 40 39Q43 46 32 43Q20 46 24 39"/><circle cx="21" cy="31" r="3"/><circle cx="29" cy="26" r="3"/><circle cx="37" cy="26" r="3"/><circle cx="44" cy="32" r="3"/></g>'],
 旧瓶:['回收','东门外回收站可卖 ¥6。','#5be2b1','<g transform="rotate(27 32 32)"><path fill="#3db79e" d="M24 9H40V22L47 29V55Q47 60 32 60Q17 60 17 55V29L24 22Z"/><path fill="#d6fff0" d="M17 33H47V49H17Z"/><path fill="#ffcf70" d="M22 4H42V12H22Z"/><path stroke="#c4fff0" stroke-width="4" d="M24 26L21 30M28 16V20"/><path fill="#249689" d="M32 35Q22 47 32 47Q42 47 32 35"/></g>'],
 废书:['回收','旧书商收购 ¥18，东门回收站收购 ¥12。','#8db9ff','<g transform="rotate(-16 32 32)"><rect x="11" y="7" width="42" height="51" rx="5" fill="#3768ad"/><path fill="#ffedcc" d="M15 45H52V55H15Q9 50 15 45"/><path fill="#77adf6" d="M19 7H53V44H19Z"/><path stroke="#fff1cd" stroke-width="4" d="M26 17H46M26 24H39"/><path fill="#ec7752" d="M32 46V61L37 57L42 61V46Z"/></g>']
}
 const paths=['','M8 17H57V29H32L27 34H23L19 52H7L13 29H8Z','M7 17H48V21H61V26H48V33H39L43 48H33L29 33H21L17 47H7L12 31H7Z','M1 19L16 23H24V18H42V23H54V26H64V30H41L46 43L37 46L32 32H26L22 43H14L18 31L1 36Z','M1 16L11 22H41L51 18L64 27L51 36L41 32H29L25 45H17L21 32H11L1 38Z']
const guns=['','手枪','冲锋枪','步枪','火箭炮']
for(let g=1;g<=4;g++)items[guns[g]]=['武器','单独占一格。拖到上排用数字键切换，也可存进宿舍储物柜。','#ffcf73','<path fill="#ffcf73" d="'+paths[g]+'"/>']
const names=Object.keys(items)
export function issueWeapons(l,level,notify){
 l.locker??=[]
 for(let g=(l.issued||0)+1;g<=level;g++){
  const name=guns[g]
  if(!l.bag.includes(name)&&!l.locker.includes(name)){
   const slots=layout(l),free=slots.indexOf(null)
   if(free>=0){
    const old=l.bindings?.indexOf(g)??-1,i=old>=0&&old<5?old:free
    slots[free]=slots[i];slots[i]=[name,1];l.bag.push(name)
   }else if(layout({bag:l.locker},30).includes(null)){
    l.locker.push(name);notify?.(name+' · 背包已满，已存入宿舍')
   }else break
  }
  l.issued=g
 }
 if(l.issued>=level)l.bindings=[]
}
export const icon=n=>'<svg viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" stroke="#15243188">'+(items[n]?.[3]||'')+'</svg>'
export function layout(l,size=10){
 const count=new Map()
 for(const n of l.bag)count.set(n,(count.get(n)||0)+1)
 const slots=Array.from({length:size},(_,i)=>{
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
 const gunIcon=g=>'<svg viewBox="0 0 64 64"><path fill="#ffcf73" d="'+paths[g]+'"/></svg>'
 function binding(i){
  const g=guns.indexOf(layout(l)[i]?.[0])
  return g>0&&g<=api.unlock()?g:0
 }
 let storing=false,whole=false
 function cabinet(){
  return layout({bag:l.locker},30)
 }
 function transfer(i){
  const bag=layout(l),deposit=i<10,source=deposit?bag[i]:cabinet()[i-10]
  if(!source)return
  const [name,count]=source
  const space=(deposit?cabinet():bag).reduce((n,v)=>n+(!v?9:v[0]===name?9-v[1]:0),0)
  const amount=Math.min(space,whole?count:1)
  if(!amount){msg=deposit?'储物柜已满，先取出一些物品':'背包装不下了，先存入一些物品';update();return}
  if(deposit){
   source[1]-=amount;if(!source[1])bag[i]=null
   l.bag=bag.flatMap(v=>v?Array(v[1]).fill(v[0]):[])
   l.locker.push(...Array(amount).fill(name));l.stored=1
  }else{
   for(let j=0;j<amount;j++)l.locker.splice(l.locker.indexOf(name),1)
   l.bag.push(...Array(amount).fill(name))
  }
  layout(l);msg=(deposit?'已存入 ':'已取出 ')+name+' × '+amount
  api.transfer(deposit,name);update()
 }
 let lastClick=0,lastCell=-1,picked=0,drag=-1,confirm=false,stamp='',msg=''
 const update=()=>{stamp='';paint(true)}
 const commit=s=>{l.pockets=s;l.bag=s.flatMap(v=>v?Array(v[1]).fill(v[0]):[]);confirm=false;update()}
 function move(i,j){
  const s=layout(l),a=s[i],b=s[j]
  if(!a||i===j)return
  if(b&&a[0]===b[0]&&!guns.includes(a[0])&&b[1]<9){
   const k=Math.min(9-b[1],a[1]);b[1]+=k;a[1]-=k;if(!a[1])s[i]=null
  }else [s[i],s[j]]=[b,a]
  picked=j;msg='';commit(s)
 }
 function use(i){
  const v=layout(l)[i];if(!v)return
  if(!api.use(v[0],i)){msg=items[v[0]][1];update();return}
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
  if(cmd==='drop'&&guns.includes(v[0])){msg='主线武器请存入宿舍储物柜，避免永久丢失';update();return}
  if(cmd==='one'||cmd==='all'){
   if(!confirm)return
   api.discard?.(v[0]);const k=cmd==='one'?1:v[1];msg='已丢弃 '+v[0]+' ×'+k
   if(!(v[1]-=k))s[picked]=null
   commit(s);return
  }
  confirm=cmd==='drop';update()
 }
 function select(i){picked=i;confirm=false;msg='';update()}
 function key(k){
  if(k==='Escape'||k==='KeyB')return confirm?command('cancel'):api.close()
  if(storing){
   const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[k]
   if(step)select((picked+step+40)%40)
   if(k==='Enter')transfer(picked)
   return
  }
  if(confirm){if(k==='Enter')command('one');return}
  const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:5,ArrowDown:5}[k]
  if(d)return select((picked+d+10)%10)
  command(({KeyF:'split',KeyG:'sort',Delete:'drop',Enter:'use'})[k])
 }
 function paint(open){
  if(!open)storing=false
  const id=JSON.stringify([open,l.bag,l.pockets,l.bindings,api.active(),api.unlock()])
  if(stamp===id)return
  const s=layout(l),v=s[picked],n=v?.[0],info=items[n]
  stamp=JSON.stringify([open,l.bag,s,l.bindings,api.active(),api.unlock()])
  box.classList.toggle('opened',open)
  const btn=(a,t,off=false)=>'<button data-act="'+a+'" '+(off?'disabled':'')+'>'+t+'</button>'
  const cell=(v,i)=>{
   const g=binding(i)
   if(!open&&g)return '<button class="pocket '+(api.active()===g?'armed':'')+'" style="--ink:#ffce70" data-i="'+i+'" title="'+api.equipment[g]+'"><small>'+(i+1)+'</small>'+gunIcon(g)+'</button>'
   const name=v?.[0]
   return '<button class="pocket '+(open&&picked===i?'picked ':'')+'" data-i="'+i+'" draggable="'+!!v+'" title="'+(name||'空格')+'" style="--ink:'+(items[name]?.[2]||'#809aaa')+'"><small>'+(i+1)+'</small>'+(v?icon(name)+'<b>'+v[1]+'</b>':'')+'</button>'
  }
  if(!open){box.innerHTML=s.slice(0,5).map(cell).join('')+'<div class="bagkey">Tab<br>背包</div>';return}
  if(storing){
   const slots=cabinet()
   const grid=(list,start)=>'<div class="pockets">'+list.map((v,i)=>cell(v,start+i).replace('draggable="true"','draggable="false"').replace('<small>'+(start+i+1)+'</small>','<small>'+(i+1)+'</small>')).join('')+'</div>'
   box.innerHTML='<section class="store"><header><div><small>02　/　宿舍</small><h2>物品存取</h2></div>'+btn('mode',whole?'每次转移整叠':'每次转移一件')+btn('close','关闭　Esc')+'</header><main><div><h3>随身背包　<em>'+s.filter(Boolean).length+' / 10</em></h3><p>点击物品存入 →</p>'+grid(s,0)+'<p class="receipt" role="status">'+(msg||'每格最多放 9 件同类物品。')+'</p></div><div><h3>宿舍储物柜　<em>'+slots.filter(Boolean).length+' / 30</em></h3><p>← 点击物品取回</p>'+grid(slots,10)+'</div></main></section>'
   return
  }
  box.innerHTML='<section><header><div><small>JIADING　/　INVENTORY</small><h2>随身背包　<em>'+s.filter(Boolean).length+' / 10</em></h2></div>'+btn('sort','整理　G')+btn('close','关闭　Tab')+'</header><main><div><p>快捷栏　·　1–5　道具与武器共用</p><div class="pockets">'+s.slice(0,5).map(cell).join('')+'</div><p>收纳格　·　普通物品每格最多 9 件</p><div class="pockets">'+s.slice(5).map((v,i)=>cell(v,i+5)).join('')+'</div></div><article style="--ink:'+(info?.[2]||'#99acba')+'">'+(v?icon(n)+'<h3>'+n+' ×'+v[1]+'</h3><small>'+info[0]+'</small><p>'+info[1]+'</p>':'<h3>空格</h3><p>拖动物品到这里</p>')+'</article></main><footer>'+(confirm?'<strong>丢弃'+n+'？</strong>'+btn('one','丢一件')+btn('all','丢整叠')+btn('cancel','取消'):btn('use','使用　Enter',!v)+btn('split','拆分　F',!v||v[1]<2)+btn('drop','丢弃　Del',!v))+'</footer><div class="bagNote">'+(msg||'武器单独占格，拖入上排即可切换　·　拖动合并，双击使用')+'</div><div class="bagNote">背包装不下？去 2 号宿舍，靠近进门右侧的储物柜按 E 存放。</div></section>'
 }
 const slot=e=>e.target.closest('[data-i]')
 box.onclick=e=>{const b=e.target.closest('button');if(!b)return
 if(storing){
  if(b.dataset.act==='close')return api.close()
  if(b.dataset.act==='mode'){whole=!whole;update();return}
  if(b.dataset.i!=null){picked=+b.dataset.i;transfer(picked)}
  return
 }
 if(b.dataset.act){lastCell=-1;command(b.dataset.act);return}const i=+b.dataset.i,now=performance.now();if(lastCell===i&&now-lastClick<340){lastCell=-1;use(i)}else{select(i);lastCell=i;lastClick=now}}
 
 box.ondragstart=e=>{const b=slot(e);if(storing||!b||confirm)return e.preventDefault();drag=+b.dataset.i;e.dataTransfer.setData('text/plain',String(drag))}
 box.ondragover=e=>{if(slot(e)&&drag>=0){e.preventDefault();slot(e).classList.add('over')}}
 box.ondragleave=e=>slot(e)?.classList.remove('over')
 box.ondrop=e=>{e.preventDefault();const b=slot(e);if(b&&drag>=0)move(drag,+b.dataset.i);drag=-1}
 box.ondragend=()=>{drag=-1;box.querySelectorAll('.over').forEach(b=>b.classList.remove('over'))}
 return {binding,paint,key,open(store=false){storing=store;whole=false;lastCell=-1;select(layout(l).findIndex(Boolean)<0?0:layout(l).findIndex(Boolean))}}
}
