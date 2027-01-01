import {goals,qualifies} from './arcade-goals.js'
import games from './arcade/games.json'
export const list=[
 ['darts','飞镖','点击或空格投掷'],['disc','飞碟射击','鼠标瞄准并点击'],['bowl','保龄球','按提示控制方向和力度'],['dance','跳舞机','跟随节拍按方向键'],
 ['aim','移动靶','点击移动的靶心'],['claw','抓娃娃','依次按住两个方向按钮定位'],['brick','碎砖街机','左右移动挡板'],['space','星际突围','方向键移动 · 空格射击'],
 ['art','校园涂鸦','按住左键沿线描画'],['maze','随机迷宫','方向键走到出口'],['mole','打地鼠','点击冒头的地鼠'],['moto','沙丘摩托','W S 油门刹车 · A D 重心'],
 ['reaction','反应测试','等待变色再点击'],['bubble','泡泡射手','瞄准同色泡泡发射'],['cross','校园猫过街','方向键躲避车流'],['scratch','每日刮刮乐','校园超市收银台按 F']
]
export function arcade(life,pause,resume,day,earn,prize){
 const ui=document.createElement('section')
 ui.id='arcRoom';document.body.append(ui);ui.hidden=true
 ui.innerHTML=`<style>
 #arcRoom:not([hidden]){position:fixed;inset:0;margin:auto;width:min(76vw,104vh);height:82vh;z-index:99999;display:flex;flex-direction:column;background:#102637dc;color:#fff;padding:0 1.1vh 1.1vh;cursor:auto;font:600 min(1.85vh,1.35vw) system-ui;box-shadow:0 12px 45px #00182465;border:1px solid #ffffff65;border-radius:2vh;backdrop-filter:blur(9px)}
 #arcRoom header,#arcRoom footer{display:flex;align-items:center;gap:1vw;padding:0 1vw;min-height:7vh}
 #arcRoom b{font-size:1.28em;margin-right:auto;color:#90ffdf}
 #arcRoom button{background:#ffffff17;color:white;font:inherit;cursor:pointer;border:1px solid #ffffff42;padding:.48em .83em;border-radius:8px}
 #arcRoom button:hover{background:#89ffda;color:#092633}
 #arcRoom main{flex:1;position:relative;overflow:hidden;border-radius:1vh}
 #arcRoom footer{color:#ffe194;justify-content:center;min-height:6vh}
 #arcRoom aside{position:absolute;bottom:9vh;left:50%;transform:translateX(-50%);background:#113c37f5;color:#afffe0;padding:1em 2em;border:1px solid #81f3c9;border-radius:12px;white-space:nowrap;pointer-events:none}
 #arcRoom iframe{position:absolute;border:none;transform-origin:0 0;background:#102030}
 </style><header><b></b><span></span><button>退出　Esc</button></header><main></main><footer></footer><aside hidden></aside>`
 const [close]=ui.querySelectorAll('button'),title=ui.querySelector('b'),info=ui.querySelector('span'),main=ui.querySelector('main')
 const goal=ui.querySelector('footer'),toast=ui.querySelector('aside')
 let frame,id,reward,timer
 function showGoal(){
  const [,,hint,name,item]=goals[id]
  goal.textContent=(data().wins?.[id]?'✓ 已达成':'目标')+'　'+hint+'　·　「'+name+'」　首次奖励 '+item+' + ¥30'
 }
 function unlock(value){
  const wins=data().wins??={}
  if(wins[id]||!qualifies(id,value))return
  wins[id]=true
  const [,,,name,item]=goals[id]
  toast.textContent='★ 解锁「'+name+'」　'+prize(item)
  showGoal();toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,4800)
 }
 const data=()=>life.arcade??={}
 function size(){
  if(!frame)return
  const w=main.clientWidth,h=main.clientHeight,k=Math.min(1,w/1050,h/850)
  Object.assign(frame.style,{width:w/k+'px',height:h/k+'px',transform:'scale('+k+')'})
 }
 addEventListener('resize',size)
 function play(key){
  if(ui.hidden){pause();ui.hidden=false}
  if(!key)throw Error('missing game')
  const [,label,hint]=list.find(row=>row[0]===key)
  id=key;toast.hidden=true;showGoal();title.textContent=label;info.textContent=hint
  frame=null;main.replaceChildren()
  if(id==='scratch'){
   if(data().day===day()){info.textContent='今天已领取，明天再来';return}
   if(![5,10,15,20,50].includes(data().ticket))data().ticket=[5,10,15,20,50][Math.floor(Math.random()*5)]
   reward=data().ticket
  }
  if(key!=='scratch')unlock(data()[id]?.[goals[id][0]])
  const saved=JSON.stringify(data()[id]||{}).replaceAll('<','\\u003c')
  const init=`<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline';img-src data: blob:"><script>
  (()=>{window.arcadeVariant=false;const db=${saved};window.ticket=${id==='scratch'?reward:'null'}
  window.jdStore={getItem:k=>db[k]??null,setItem:(k,v)=>{db[k]=String(v);parent.postMessage({k,v:String(v)},'*')}}
  addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();parent.postMessage('back','*')}},true)
  })()</script>`
  frame=document.createElement('iframe');frame.setAttribute('sandbox','allow-scripts')
  frame.srcdoc='<!doctype html><meta charset=utf-8>'+init+games[key==='scratch'?'art':key].replace(/<!doctype html>/i,'')
  main.append(frame);size();frame.focus()
 }
 function leave(){if(ui.hidden)return;frame=null;main.replaceChildren();ui.hidden=true;resume()}
 close.onclick=leave
 addEventListener('keydown',e=>{if(!ui.hidden&&e.key==='Escape'){e.stopImmediatePropagation();leave()}},true)
 addEventListener('message',e=>{
  if(!frame||e.source!==frame.contentWindow)return
  if(e.data==='back')return leave()
  const {k,v,claim,liveScore}=e.data||{}
  if(Number.isFinite(liveScore)&&liveScore>0&&id!=='scratch')unlock(id==='dance'?JSON.stringify([liveScore]):liveScore)
  if(claim&&id==='scratch'&&data().day!==day()){data().day=day();delete data().ticket;earn(reward);unlock(1);info.textContent='已到账 ¥ '+reward}
  if(typeof k==='string'&&/^\w{1,40}$/.test(k)&&!(k in Object.prototype)&&typeof v==='string'&&v.length<4096){(data()[id]??={})[k]=v;if(k===goals[id][0])unlock(v)}
 })
 return {play,leave,get opened(){return !ui.hidden}}
}
