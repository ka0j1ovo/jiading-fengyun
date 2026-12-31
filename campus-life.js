import {canTake} from './inventory.js'
export function damageAt(speed){
 const v=Math.abs(speed)
 return v<=5?0:Math.min(12,Math.ceil((v-5)/3))
}
export function progressOf(life){
 const visits=new Set(life.visited).size
 const tasks=[
  ['探索室内地点',visits,3,'走到青色入口按 E，重复进入不累计','解锁 手枪'],
  ['成功脱离追捕',life.escapes,1,'甩开巡逻队，等所有星消失','解锁 冲锋枪'],
  ['走遍五处室内',visits,5,'宿舍、食堂、教学楼、图书馆、超市'],
  ['累计漂移积分',life.drift,200,'驾车加速，转向时按住空格侧滑','解锁 步枪'],
  ['累计恶名',life.evil,10,'触发通缉可积累恶名，消星后保留','解锁 火箭炮']
 ].map(([name,value,max,hint,reward])=>({name,value:Math.min(max,Math.floor(value)),max,hint,reward,done:value>=max}))
 const index=tasks.findIndex(t=>!t.done),next=tasks[index]
 const level=index<0?4:index>=4?3:Math.min(2,index)
 const summary=next?'阶段 '+(index+1)+'/5　'+next.name+' '+next.value+'/'+next.max:'全部完成 · 火箭炮已解锁'
 return {level,next,summary,index,tasks}
}
export function taskPanel(life,doors,button){
 const {tasks,index,next,level}=progressOf(life)
 const list=tasks.map((t,i)=>'<div class="objective '+(i===index?'now':t.done?'done':'')+'"><b>'+(t.done?'✓':'0'+(i+1))+'</b><div>'+t.name+'<span>'+t.value+' / '+t.max+'</span><progress max="'+t.max+'" value="'+t.value+'"></progress>'+(t.reward?'<small>奖励　'+t.reward+(level>=Number(t.reward[0])?'　已解锁':'')+'</small>':'')+'</div></div>').join('')
 const locations=doors.map(d=>(life.visited.includes(d.id)?'✓ ':'○ ')+d.name).join('　')
 return '<section class="journal"><strong>主线挑战　'+(next?'阶段 '+(index+1)+' / 5':'全部完成')+'</strong>'+list+'<p>'+(next?.hint||'Tab 绑定武器 · 1–5 快捷栏 · R 换弹 · 再按当前武器键收起')+'</p><details><summary>探索记录 · '+life.visited.length+'/5</summary>'+locations+'</details><div class="actions">'+(index===0||index===2?button('visit','导航下一处','hot'):'')+button('track',life.track===false?'显示追踪':'隐藏追踪')+'</div></section>'
}
export const jobs=[
 ['向导','导','下一站去哪','你走过的地方我都记着。要我帮你找下一处入口吗？'],
 ['修车手','修','补修爱车','我带了钣金工具。花 5 元帮你的专属车恢复最多 35 点耐久。'],
 ['旧书商','旧','出售废书','我在收旧教材，每本 18 元，比回收站多给 6 元。'],
 ['摄影师','拍','交摄影作品','五处摄影点按 K 拍照，每张新作品我出 20 元。已交的照片不会重复结算。'],
 ['猫咪志愿者','猫','领取猫粮','我在照看校园里的猫。领一份猫粮，靠近猫按 E 喂它。'],
 ['车手','赛','领取漂移奖金','累计每 100 点漂移积分，可找我兑换 15 元。积分保留。']
]
export function service(id,life,car,cash,time){
 const bag=life.bag
 const result=(text,delta=0)=>({text,delta})
 if(id===1){
  if(!car.damage)return result('车况很好，省下这笔钱吧。')
  if(cash<5)return result('补修至少需要 5 元。')
  const repair=Math.min(35,car.damage)
  car.damage-=repair
  car.impacts=(car.impacts||[]).map(([x,z,n])=>[x,z,n*car.damage/(car.damage+repair)]).filter(a=>a[2]>.1)
  return result('修好了 '+repair+' 点，爱车耐久 '+(100-car.damage)+'%。',-5)
 }
 if(id===2){
  const n=bag.filter(x=>x==='废书').length
  if(!n)return result('你没有废书。找找地图里标着「拾」的地方，旧瓶要去东门回收站卖。')
  life.bag=bag.filter(x=>x!=='废书')
  return result('收了 '+n+' 本，给你 '+n*18+' 元。',18*n)
 }
 if(id===3||id===5){
  const key=id===3?'submitted':'cashedDrift',count=id===3?life.photos.length:Math.floor(life.drift/100)
  const n=count-(life[key]||0)
  if(n<=0)return result(id===3?'还没有新作品。地图的活动页有摄影点。':'再拿 '+(100-Math.floor(life.drift)%100)+' 点漂移分再来吧。')
  life[key]=count
  const amount=n*(id===3?20:15)
  return result('已结算 '+n+(id===3?' 张照片':' 份奖金')+'，收入 '+amount+' 元。',amount)
 }
 if(id===4){
  if(bag.includes('猫粮'))return result('你还有猫粮。靠近猫按 E 就能喂它。')
  if(!canTake(life,'猫粮'))return result('背包满了，先腾出一个位置。')
  if(time<life.foodAt)return result('下一批猫粮还有 '+Math.ceil(life.foodAt-time)+' 秒到。')
  bag.push('猫粮');life.foodAt=time+60
  return result('猫粮已放进背包。小猫吃完会跟你走一段路。')
 }
 return result(progressOf(life).summary)
}
