import {medalArt} from './hud-layout.js'
import {phaseNames} from './contact.js'
import {items} from './inventory.js'
const $=id=>document.getElementById(id)
export const slotKey=i=>'jiading.slot'+(i||'')
export function validate(a){
 const num=Number.isFinite,vec=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(num)
 if(![1,2].includes(a?.ver)||!vec(a.player,3)||!Array.isArray(a.cars)||a.cars.length<8||a.cars.length>150||!a.cars.every(v=>Array.isArray(v)&&vec(v.slice(0,4),4)&&(!v[4]||Array.isArray(v[4])&&v[4].every(x=>vec(x,3))))||!Array.isArray(a.owned)||!['cash','time','camYaw','pitch','angle','weather','room','heat','style','nextWeather','seat','race','elapsed','bonus'].every(k=>num(a[k]))||a.room< -1||a.room>4||a.weather<0||a.weather>2)throw Error('存档格式不正确')
 const l=a.life
 if(!l||!num(l.hp)||!['bag','photos','visited'].every(k=>Array.isArray(l[k])))throw Error('进度数据异常')
 const reject=()=>{throw Error('进度字段不匹配')}
 const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
 const index=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
 if(!object(l)||!index(a.room+1,6)||!index(a.seat+1,a.cars.length+1)||!index(a.style,5)||!index(a.weather,3)||!a.owned.every(x=>index(x,5))||!index(a.race+1,12))reject()
 for(const k of ['fridge','seconds','jobsDone','xp','energy','drift','escapes','evil','paint','tune'])if(l[k]!=null&&!num(l[k]))reject()
 for(const k of ['medals','done','friends','memories','travel','lastChase'])if(l[k]!=null&&!object(l[k]))reject()
 for(const k of ['locker','birdPhotos'])if(l[k]!=null&&!Array.isArray(l[k]))reject()
 if(a.marker&&!vec(a.marker,3)||a.roomPos&&!vec(a.roomPos,3)||a.stolen&&!Array.isArray(a.stolen)||a.ruins&&(!Array.isArray(a.ruins)||a.ruins.length>2000||!a.ruins.every(i=>index(i,5000))))reject()
 if(l.travel&&!Array.isArray(l.travel.spots))reject()
 const u=l.contact
 if(u!=null&&(!object(u)||!phaseNames.includes(u.stage)||![u.t,u.hp,u.age].every(num)||u.t<0||u.age<0||u.hp<0||u.hp>250||u.track!=null&&!vec(u.track,3)||!index(u.line,16)||u.stage==='crash'&&!vec(u.origin,3)))reject()
 if(l.contacts!=null&&!object(l.contacts)||l.skyQueue!=null&&(!Array.isArray(l.skyQueue)||l.skyQueue.length>4||!l.skyQueue.every(n=>Object.hasOwn(items,n))))reject()
 const q=l.re001
 if(q!=null){
  if(!object(q)||!['ready','intro','chase','wait','argue','clue','reveal','watch','out','memory'].includes(q.phase)||
   ![q.t,q.speed,q.seen].every(num)||!index(q.line,100)||!index(q.index,500)||!Array.isArray(q.poses)||q.poses.length!==8||!q.poses.every(v=>vec(v,3))||
   !Array.isArray(q.route)||q.route.length>600||!q.route.every(v=>vec(v,2))||
   (['out','memory'].includes(q.phase)?!['A','B','C','D','E'].includes(q.result):q.result!=null))reject()
 }
 if(l.milkDue!=null&&!index(l.milkDue,3)||l.tea!=null&&!num(l.tea))reject()
 delete a.fishing;delete l.collection;delete l.nightFish
 if(l.medals){delete l.medals[29];delete l.medals[64]}
 if(a.chase&&!object(a.chase))reject()
 if(a.cats&&(!Array.isArray(a.cats)||!a.cats.every(v=>vec(v,4))))reject()
 if(a.loot&&(!Array.isArray(a.loot)||!a.loot.every(num)))reject()
 const retired=new Set(['香蕉皮','弹簧垫','烟雾球','水气球'])
 for(const key of ['bag','locker'])if(l[key])l[key]=l[key].filter(n=>!retired.has(n))
 if(Array.isArray(l.pockets))l.pockets=l.pockets.map(v=>Array.isArray(v)&&retired.has(v[0])?null:v)
 delete l.tossItem
 if(l.issued!=null&&!index(l.issued,5))reject()
 for(const name of ['手枪','冲锋枪','步枪','火箭炮'])if([...l.bag,...(l.locker||[])].filter(v=>v===name).length>1)reject()
 if(l.vignettes!=null&&(!object(l.vignettes)||!Object.values(l.vignettes).every(v=>v===true)))reject()
 if(l.earCase!=null&&(!object(l.earCase)||!index(l.earCase.person,5000)||!index(l.earCase.car,a.cars.length)))reject()
 if(l.lapChat!=null&&!num(l.lapChat))reject()
 if(l.field!=null&&(!object(l.field)||!Object.values(l.field).every(x=>num(x)||typeof x==='boolean')))reject()
 if(l.effects!=null&&(!object(l.effects)||!Object.entries(l.effects).every(([k,e])=>['护盾','疾跑','耐力','省力'].includes(k)&&object(e)&&[e.left,e.capacity,e.value].every(v=>num(v)&&v>=0&&v<=120)&&e.value<=e.capacity)))reject()
 if(l.searched!=null&&(!object(l.searched)||!Object.values(l.searched).every(num)))reject()
 if(l.locker&&(!l.locker.every(n=>typeof n==='string'&&Object.hasOwn(items,n))||Object.keys(items).reduce((total,n)=>total+Math.ceil(l.locker.filter(v=>v===n).length/9),0)>30))reject()
 if(!l.bag.every(n=>typeof n==='string'&&Object.hasOwn(items,n))||Object.keys(items).reduce((total,n)=>total+Math.ceil(l.bag.filter(v=>v===n).length/9),0)>10)reject()
 if(l.pockets&&(!Array.isArray(l.pockets)||l.pockets.length!==10||!l.pockets.every(v=>v===null||Array.isArray(v)&&Object.hasOwn(items,v[0])&&index(v[1]-1,9))))reject()
 if(a.fallen&&(!Array.isArray(a.fallen)||a.fallen.length>15000||!a.fallen.every(v=>vec(v,3))))reject()
 if(a.dead&&(!Array.isArray(a.dead)||!a.dead.every(v=>vec(v,4))))reject()
 if(a.shot&&!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(a.shot))throw Error('缩略图异常')
 JSON.stringify(a,(k,v)=>{if(['__proto__','prototype','constructor'].includes(k)||typeof v==='string'&&/[<>&"]/u.test(v)||typeof v==='number'&&!num(v))throw Error('无效字段');return v})
 delete a.raid
 for(const k of ['story','job','jobsDone','completed','encounterIn','alert','cooldown','mediations'])delete l[k]
 if(l.travel){delete l.travel.touring;delete l.travel.stamps}
 if(l.done)l.done=l.done[21]?{21:1}:{}
 if(l.medals)for(let i=5;i<49;i++)if(i<26||i===42||i===43||i>=46)delete l.medals[i]
 return a
}
export function archive(api){
 const pane=$('archive'),list=$('cards'),get=i=>{try{return validate(JSON.parse(localStorage.getItem(slotKey(i))))}catch{return null}}
 const date=t=>new Date(t).toLocaleString('zh-CN',{hour12:false})
 const btn=(text,fn)=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;return b}
 function show(title){pane.hidden=false;$('archTitle').textContent=title;list.replaceChildren();list.scrollTop=0}
 function badges(l){
  const all=api.all(l)
  show('成就大厅　'+all.filter(v=>l.medals?.[v.id]).length+' / '+all.length)
  all.forEach((a,i)=>{
   let d=document.createElement('article'),t=l.medals?.[a.id]
   d.className='medal '+(t?'earned':'')
   if(!t&&['奇遇','支线','随机事件'].includes(a.group)){
    d.innerHTML='<i style="font:700 2em system-ui;color:#bcd0d5">?</i><small>'+a.group+'　#'+(i+1)+'</small><h3>？？？</h3><p>解锁后揭晓</p>'
    list.append(d)
    return
   }
   d.innerHTML='<i style="--tone:'+i*47%360+'">'+Array.from('✪☀♜✈♞♛♬☂⚡☯⚓✦♦☄❖♟✿★')[i%18]+'</i><small>'+a.group+'　#'+(i+1)+'</small><h3>'+a.name+'</h3><p>'+a.hint+'</p><progress value="'+(t?a.max:a.value)+'" max="'+a.max+'"></progress><p>'+(t?date(t):a.value+' / '+a.max)+'</p>'
   d.firstElementChild.innerHTML=medalArt(a.id)
   list.append(d)
  })
 }
 function saves(){
  show('存档管理　/　本机')
  for(let i=0;i<=5;i++){
   const a=get(i),d=document.createElement('article')
   d.innerHTML='<small>'+(i?'手动存档　0'+i:'自动存档')+'</small>'
   if(a){
    if(a.shot){const img=new Image();img.src=a.shot;d.append(img)}
    const p=document.createElement('p');p.textContent=(a.saved?date(a.saved):'历史记录')+' · '+Math.floor((a.life.seconds||0)/60)+' 分钟\n¥'+a.cash+'　主线 '+api.main(a.life).tasks.filter(t=>t.done).length+'/5　成就 '+api.all(a.life).filter(v=>a.life.medals?.[v.id]).length;d.append(p)
    d.append(btn('读取',()=>{if(!api.played()||confirm('载入该记录？当前自动档将在下一次保存时更新。')){pane.hidden=true;api.load(a)}}),btn('成就',()=>badges(a.life)),btn('导出',()=>{
     const x=document.createElement('a');x.href=URL.createObjectURL(new Blob([JSON.stringify(a)],{type:'application/json'}));x.download='嘉定风云-'+i+'-'+Date.now()+'.json';x.click();setTimeout(()=>URL.revokeObjectURL(x.href),2000)
    }))
   }else d.insertAdjacentHTML('beforeend','<h3>空槽位</h3>')
   if(i){
    const ok=()=>!localStorage.getItem(slotKey(i))||confirm('确认覆盖手动存档 '+i+'？')
    if(api.played())d.append(btn('存入',()=>{if(ok()){if(!api.save(i))alert('保存失败，请检查浏览器空间');saves()}}))
    d.append(btn('导入',()=>{const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{const file=f.files[0];if(file.size>1500000)throw Error('文件过大');const a=validate(JSON.parse(await file.text()));if(ok()){localStorage.setItem(slotKey(i),JSON.stringify(a));saves()}}catch(e){alert('导入失败 · '+e.message)}};f.click()}))
   }
   list.append(d)
  }
 }
 $('files').onclick=saves;$('awards').onclick=()=>badges(api.played()?api.life:get(0)?.life||api.life)
 $('dismiss').onclick=()=>pane.hidden=true
 document.addEventListener('keydown',e=>{if(!pane.hidden){if(e.key==='Escape')pane.hidden=true;e.stopImmediatePropagation()}},true)
}
