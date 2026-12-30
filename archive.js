import {catalog,stories} from './journal.js'
const $=id=>document.getElementById(id)
export const slotKey=i=>'jiading.slot'+(i||'')
export function validate(a){
 const num=Number.isFinite,vec=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(num)
 if(![1,2].includes(a?.ver)||!vec(a.player,3)||!Array.isArray(a.cars)||a.cars.length<8||a.cars.length>150||!a.cars.every(v=>Array.isArray(v)&&vec(v.slice(0,4),4)&&(!v[4]||Array.isArray(v[4])&&v[4].every(x=>vec(x,3))))||!Array.isArray(a.owned)||!['cash','time','camYaw','pitch','angle','weather','room','heat','style','nextWeather','seat','race','elapsed','bonus'].every(k=>num(a[k]))||a.room< -1||a.room>4||a.weather<0||a.weather>2)throw Error('存档格式不正确')
 const l=a.life
 if(!l||!num(l.hp)||!['bag','photos','visited'].every(k=>Array.isArray(l[k]))||l.story&&(!stories[l.story.id]||!num(l.story.step))||l.job&&(!vec(l.job.route,3)||l.job.route.some(i=>i<0||i>4||!Number.isInteger(i))||![0,1,2].includes(l.job.step)))throw Error('进度数据异常')
 const reject=()=>{throw Error('进度字段不匹配')}
 const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
 const index=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
 if(!object(l)||!index(a.room+1,6)||!index(a.seat+1,a.cars.length+1)||!index(a.style,5)||!index(a.weather,3)||!a.owned.every(x=>index(x,5))||!index(a.race+1,12))reject()
 for(const k of ['fridge','seconds','jobsDone','xp','energy','drift','escapes','evil','paint','tune'])if(l[k]!=null&&!num(l[k]))reject()
 for(const k of ['medals','done','friends','memories','travel','lastChase'])if(l[k]!=null&&!object(l[k]))reject()
 for(const k of ['locker','birdPhotos','collection'])if(l[k]!=null&&!Array.isArray(l[k]))reject()
 if(a.marker&&!vec(a.marker,3)||a.roomPos&&!vec(a.roomPos,3)||a.stolen&&!Array.isArray(a.stolen)||a.ruins&&(!Array.isArray(a.ruins)||a.ruins.length>2000||!a.ruins.every(i=>index(i,5000))))reject()
 if(l.travel&&!Array.isArray(l.travel.spots)||l.job&&(!index(l.job.id,3)||!num(l.job.left)))reject()
 const q=l.story
 if(q&&(!index(q.id,15)||!index(q.step,4)||!num(q.age)||!num(q.hold)||!Array.isArray(q.shots)||!Array.isArray(q.trail)||q.trail.length>20||!q.trail.every(v=>vec(v,3))||q.last&&!vec(q.last,3)||q.id===13&&q.step&&q.trail.length!==20||[2,8,12].includes(q.id)&&q.step>2))reject()
 if(a.raid&&(!num(a.raid.left)||!num(a.raid.t))||a.fishing&&!num(a.fishing.t)||a.chase&&!object(a.chase))reject()
 if(a.cats&&(!Array.isArray(a.cats)||!a.cats.every(v=>vec(v,4))))reject()
 if(a.loot&&(!Array.isArray(a.loot)||!a.loot.every(num)))reject()
 if(a.fallen&&(!Array.isArray(a.fallen)||a.fallen.length>15000||!a.fallen.every(v=>vec(v,3))))reject()
 if(a.dead&&(!Array.isArray(a.dead)||!a.dead.every(v=>vec(v,4))))reject()
 if(a.shot&&!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(a.shot))throw Error('缩略图异常')
 JSON.stringify(a,(k,v)=>{if(['__proto__','prototype','constructor'].includes(k)||typeof v==='string'&&/[<>&"]/u.test(v)||typeof v==='number'&&!num(v))throw Error('无效字段');return v})
 return a
}
export function archive(api){
 const pane=$('archive'),list=$('cards'),get=i=>{try{return validate(JSON.parse(localStorage.getItem(slotKey(i))))}catch{return null}}
 const date=t=>new Date(t).toLocaleString('zh-CN',{hour12:false})
 const btn=(text,fn)=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;return b}
 function show(title){pane.hidden=false;$('archTitle').textContent=title;list.replaceChildren();list.scrollTop=0}
 function badges(l){
  const all=api.all(l)
  show('成就大厅　'+all.filter((_,i)=>l.medals?.[i]).length+' / '+all.length)
  all.forEach((a,i)=>{
   let d=document.createElement('article'),t=l.medals?.[i]
   d.className='medal '+(t?'earned':'')
   d.innerHTML='<i style="--tone:'+i*47%360+'">'+Array.from('✪☀♜✈♞♛♬☂⚡☯⚓✦♦☄❖♟✿★')[i%18]+'</i><small>'+a.group+'　#'+(i+1)+'</small><h3>'+a.name+'</h3><p>'+a.hint+'</p><progress value="'+(t?a.max:a.value)+'" max="'+a.max+'"></progress><p>'+(t?date(t):a.value+' / '+a.max)+'</p>'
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
    const p=document.createElement('p');p.textContent=(a.saved?date(a.saved):'历史记录')+' · '+Math.floor((a.life.seconds||0)/60)+' 分钟\n¥'+a.cash+'　主线 '+api.main(a.life).tasks.filter(t=>t.done).length+'/5　成就 '+Object.keys(a.life.medals||{}).length;d.append(p)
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
 $('quests').onclick=()=>{
  show('支线档案　/　选择故事')
  const l=api.played()?api.life:get(0)?.life||api.life
  stories.forEach(([name,hint],i)=>{
   const d=document.createElement('article')
   d.innerHTML='<small>'+(l.done?.[i]?'✓ 已完成':l.story?.id===i?'进行中':'故事 '+(i+1))+'</small><h3>'+name+'</h3><p>'+hint+'</p>'
   if(l.story?.id===i)d.append(btn('放弃',()=>{if(api.played()&&confirm('放弃当前任务？')&&api.select(i))pane.hidden=true}))
   else d.insertAdjacentHTML('beforeend','<small>'+api.where(i)+'</small>')
   list.append(d)
  })
 }
}
