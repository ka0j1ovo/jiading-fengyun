// Price, health, stamina, sprint bonus seconds, label colour.
export const foods={
 矿泉水:[2,0,40,0,'#60cffa'],苏打水:[4,5,50,15,'#5ce4ac'],牛奶:[4,15,25,0,'#eff8ff'],咖啡:[7,0,50,60,'#ab6848'],
 面包:[4,20,20,0,'#ebb064'],饼干:[3,10,25,0,'#ed9549'],苹果:[3,15,15,0,'#ee5956'],香蕉:[3,5,40,0,'#ffdc45'],巧克力:[5,10,45,20,'#854839'],酸奶:[5,20,30,0,'#e5b7f0'],
 番茄炒蛋饭:[9,45,60,15,'#f36241'],葱油拌面:[6,20,55,20,'#95b14d'],小馄饨:[7,35,40,0,'#f4db9b'],牛肉盖饭:[14,75,90,45,'#b35033'],豆浆:[2,5,25,0,'#ffe8bb'],生煎包:[5,30,30,0,'#edb870']
}
export const shelves=[['矿泉水'],['牛奶'],['咖啡'],['面包'],['饭团'],['矿泉水']]
export const windowsMenu=[['生煎包'],['番茄炒蛋饭'],['热汤面'],['牛肉盖饭'],['豆浆']]
export const price=n=>foods[n]?.[0]??({饭团:5,猫粮:4,热汤面:8})[n]
import {treasure,buffs} from './rewards.js'
export const recycle={旧瓶:6,废书:12,旧报纸:3,易拉罐:5,旧电池:8,纸箱:4}
for(const [n,[v]] of Object.entries(treasure))recycle[n]=v
export const books={
 校园观鸟图鉴:'轻步走到草坪边，白天对准鸟群按 K，别追着鸟跑。',
 老校舍影集:'从北门花园到大礼堂，地图上的「拍」是五处取景点。',
 流浪猫手册:'随身带一包猫粮，遇到小猫按 E，没带猫粮也可以喂饭团。',
 校园夜谈:'夜里去田径场南边看看。有人说那里有一道光，会把自行车吸上天。',
 旧物再生指南:'废书送去东门能卖 12 元，交给旧书商能卖 18 元。',
 漂移笔记:'进弯短按空格甩出车尾，及时反打方向，出弯时再补油。'
}
export const stationery=['铅笔','橡皮','直尺','笔记本']
export function goods(){
 const result={}
 function add(n,type,note,tint,shape){
  result[n]=[type,note,tint,'<g fill="'+tint+'">'+shape+'</g><text x="32" y="39" text-anchor="middle" font-size="17" fill="#132734" stroke="white" stroke-width="3" paint-order="stroke" font-weight="bold">'+n[0]+'</text>']
 }
 const pack='<rect x="11" y="9" width="42" height="48" rx="6"/><path d="M12 16H52M12 50H52" fill="none"/>'
 const bottle='<path d="M24 4H40V16L48 24V57H16V24L24 16Z"/><path fill="#256180" d="M22 4H42V11H22Z"/>'
 for(const [n,[,h,e,t,c]] of Object.entries(foods)){
  const drink=['矿泉水','苏打水','牛奶','咖啡','酸奶','豆浆'].includes(n)
  add(n,drink?'饮品':'食物','生命 +'+h+' · 体力 +'+e+' · '+(buffs[n]||['省力',45]).slice(0,2).join(' ')+' 秒',c,drink?bottle:pack)
 }
 const book='<rect x="10" y="6" width="44" height="52" rx="3"/><path d="M16 7V58M20 16H48" stroke="#fff"/>'
 for(const [i,n] of Object.keys(books).entries())add(n,'借阅','使用可阅读，携书到图书馆服务台退押金。',['#9cda79','#e2a87c','#f5c15b','#9b9deb','#55ccc4','#e86264'][i],book)
 for(const n of Object.keys(recycle).slice(2,6))add(n,'回收','东门回收价 ¥'+recycle[n],'#aacaaf',pack)
 for(const n of stationery)add(n,'文具','集齐铅笔、橡皮、直尺和笔记本，在讲台提交一套，奖励 ¥20。','#ffd469',n==='笔记本'?book:pack)
 return result
}
