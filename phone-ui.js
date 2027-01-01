import {taskPanel,progressOf} from './campus-life.js'
import {catalogBag,layout} from './inventory.js'

const apps=[
 ['route','校园导航','#75e4bf','M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
 ['tasks','主线进度','#ffd076','M5 22V3m0 1q4-2 8 0t7 0v10q-4 2-7 0t-8 0'],
 ['garage','爱车管理','#8fc6ff','M3 12l3-7h12l3 7v7H3ZM3 12h18M6 15h2m8 0h2M5 19v2m14-2v2'],
 ['news','校园动态','#ff998c','M3 4h15v16H5a2 2 0 0 1-2-2ZM18 9h3v9q0 2-3 2M7 8h7M7 12h7M7 16h4'],
 ['profile','个人档案','#d7baff','M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z'],
 ['day','时间天气','#8ce3e9','M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2']
]
const btn=(id,label,cl='')=>'<button type="button" class="'+cl+'" data-do="'+id+'">'+label+'</button>'
const tiles=(...buttons)=>'<div class="phoneTiles">'+buttons.join('')+'</div>'
const box=(title,body)=>'<section class="phoneBox"><b>'+title+'</b><p>'+body+'</p></section>'
const svg=path=>'<svg viewBox="0 0 24 24" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="currentColor"><path d="'+path+'"/></svg>'
export function phoneUI({page,note,life,doors,outing,car,own,live,cash,sky,clock,style,owned,best}){
 const title=apps.find(x=>x[0]===page)?.[1],home=!title
 const task=progressOf(life),condition=v=>Math.round(100-(v.damage||0))+'%'
 let content
 switch(page){
 case 'route':
  content=tiles(btn('mine','找爱车','hot'),btn('junk','东门回收站'),...doors.map(d=>btn(d.id,d.name)),btn('home','田径场'))+outing.panel(btn).replace('<details ','<details open ')
  break
 case 'tasks':content=taskPanel(life,doors,btn);break
 case 'garage':
  content=box(own.name,'爱车耐久 '+condition(own)+'　动力 '+life.tune+' / 4')+
   tiles(btn('mine','定位爱车','hot'),btn('paint','喷漆　¥15'),btn('tune',life.tune>=4?'动力已满级':'动力升级　¥40'))+
   box('当前载具',car?car.name+'　'+condition(car):'在室外靠近车辆后可以维修')+btn('repair','维修当前载具　¥20','wide');break
 case 'news':
  content=box('校园热搜',life.news)+(life.skyNews&&life.news!==life.skyNews?box('田径场异闻',life.skyNews):'')+(life.reNews&&life.news!==life.reNews?box('最近发生',life.reNews):'')+
   (life.lastChase?box('逃亡战绩',live.summary()):box('逃亡战绩','暂无记录'))
  break
 case 'profile':
  content=box('漫游记录','恶名 '+life.evil+'　运气 '+life.luck+'　漂移 '+Math.floor(life.drift)+'<br>观鸟 '+(life.birdPhotos?.length||0)+' / 3　跑道单圈最佳 '+(best?best.toFixed(2)+' s':'暂无'))+
  btn('coat','切换外套　'+(owned.includes((style+1)%4)?'已拥有':'¥30'),'wide')+box('背包　'+layout(life).filter(Boolean).length+' / 10',catalogBag(life))+
  '<p>收起手机后按 Tab 整理背包。</p>';break
 case 'day':
  content=box('嘉定校区',clock+'　'+sky)+tiles(btn('weather','切换天气','hot'),btn('dusk','等到日落'),btn('night','等到夜晚'),btn('midnight','等到凌晨'))+'<p>在室外步行且未被通缉、未比赛时可以调整时间。</p>';break
 default:
  content='<div class="phoneHero"><span>嘉定校区　/　'+sky+'</span><strong>'+clock+'</strong><div>'+task.summary+'</div></div>'+
  '<div class="phoneGrid">'+apps.map(([id,label,color,path])=>btn('app-'+id,'<i style="--tint:'+color+'">'+svg(path)+'</i>'+label)).join('')+'</div>'+
  btn('save','立即存档','wide hot')
 }
 return '<header>'+btn(home?'close':'back',home?'×':'‹','phoneBack')+'<b>'+(title||'嘉定风云')+'</b><span>¥ '+cash+'</span></header><main>'+content+'</main><footer>'+(note?'<div role="status">'+note+'</div>':'')+'<kbd>P</kbd> 收起手机　<kbd>Esc</kbd> '+(home?'关闭':'返回首页')+'</footer>'
}
