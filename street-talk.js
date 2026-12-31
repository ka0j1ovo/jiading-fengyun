// Walk-up dialogue. Only permanent characters own a service.
const greetings=['嗨，刚下课？','同学，今天怎么样？','你好啊。','嘿，最近忙吗？']
const replies=['嗯，刚出来透透气。','我正赶去食堂呢。','挺好，你也出来逛？','嗯？哦，你好！','等我一下，我好像走反了。','赶着去见人，下次聊！','这条路今天可真热闹。','我在找刚才那只猫。']
const again=['怎么啦，还有事？','咱俩刚才是不是见过？','你也走这边啊。','你今天挺闲啊。']
const oldFriends=['好久不见！','又碰上了，真巧。','上次那个饭团还挺好吃的。','我就知道会在这儿遇到你。']
const pick=(pool,m)=>{
 let i=Math.floor(Math.random()*pool.length)
 if(pool[i]===m.reply)i=(i+1)%pool.length
 return pool[i]
}
export function streetTalk(api){
 const {life,voices,jobs,remember}=api
 let focus=null,expires=0,next=0
 const me={id:888,name:'我',p:{root:api.hero.root,speak(){}},self:true}
 const engaged=o=>o===focus&&api.now()<expires
 const affinity=o=>life.friends[o.id]||0
 function clear(){focus=null;expires=next=0}
 function tick(p){
  if(focus&&(expires<=api.now()||focus.down||focus.dead||!focus.p.root.visible||api.dist(focus.p.root.position,p)>5.2||api.away())){
   if(focus.pause>0)focus.pause=0
   clear()
  }
 }
 function prompt(o){
  if(api.danger())return '喊话'
  if(o.angry||affinity(o)<0)return '道歉'
  if(engaged(o)&&o.home)return o.role===1?'补修爱车 ¥5':o.role===2?'出售废书 ¥18/本':jobs[o.role][2]
  return engaged(o)?'再聊一句':'打招呼'
 }
 function reply(o,words,myLine){
  o.watch=null;o.pause=Math.min(5,1.65+words.length*.075+(myLine?.55+myLine.length*.06:0))
  if(myLine)voices.exchange(me,myLine,o,words)
  else voices.chat(o,words)
 }
 function retreat(o,now){
  o.angry=0;o.emotion='害怕';o.fearPoint=api.hero.root.position.clone()
  o.freezeUntil=now+.34;o.waveUntil=0
 }
 function talk(o){
  const now=api.now(),continuing=engaged(o)
  if(!o||o.dead||o.down||now<next&&continuing)return
  if(focus&&focus!==o)focus.pause=0
  focus=o;expires=now+8;next=now+.94
  if(api.danger()){
   reply(o,'别过来！我什么都没看见！')
   retreat(o,now);o.until=now+9;o.pause=0;return
  }
  if(o.angry||affinity(o)<0){
   o.angry=0;o.fearPoint=null;o.freezeUntil=0;o.emotion='平静';life.friends[o.id]=0;remember(o,'apology')
   reply(o,'行了，下次注意点。','刚才对不起。');return
  }
  if(continuing&&o.home){
   next=now+2
   reply(o,api.service(o));return
  }
  const m=remember(o,'talks')
  const repeated=continuing&&now-(m.called??-100)<7
  m.count=repeated?(m.count||0)+1:1;m.called=now
  if(m.count>=3&&affinity(o)<4){
   const pushBack=o.id%4===0
   reply(o,pushBack?'你有完没完？':'我还有事，别跟着我了！')
   if(pushBack){o.angry=3;o.emotion='生气'}
   else retreat(o,now)
   o.until=now+7;o.pause=0;life.friends[o.id]=-1;m.count=0
   return
  }
  const {night,rain,sky,car,cat}=api.context(o)
  let text
  if(o.home)text=jobs[o.role][3]
  else if(repeated)text=pick(again,m)
  else if(m.help)text='上回多亏你帮我，谢啦！'
  else if(m.gifts&&Math.random()<.55)text=oldFriends[2]
  else if(affinity(o)>=3)text=pick(oldFriends.slice(0,2),m)
  else if(sky)text='刚才那道光，你也看见了吧？'
  else if(car)text='那辆车是你的？颜色挺好看。'
  else if(cat)text='小心脚边，那只猫一点都不怕人。'
  else if(rain)text=pick(['没带伞？去那边屋檐下躲会儿。','我出门的时候还晴着呢。','当心，前面有水。'],m)
  else if(night)text=pick(['你也睡不着啊？','这么晚了，路上小心。','刚才跑道上那个人呢？'],m)
  else text=pick(replies,m)
  if(now-(m.lastFriendly??-100)>15){
   m.lastFriendly=now;life.friends[o.id]=affinity(o)+1
  }
  if(!continuing){o.waveUntil=now+1.35;o.helloAt=now+55}
  m.reply=text
  reply(o,text,o.home?null:repeated?'对了，等一下。':pick(greetings,m))
 }
 function extra(o){
  if(!o||!engaged(o)||o.angry||affinity(o)<0||api.danger())return
  if(life.date===o.id||affinity(o)>=4)return [life.date===o.id?'结束同行':'邀请散步',()=>{
   life.date=life.date===o.id?-1:o.id
   reply(o,life.date<0?'好，回头见。':'好啊，走吧！')
  }]
  if(life.bag.includes('饭团'))return ['送饭团',()=>{
   const i=life.bag.indexOf('饭团');if(i<0)return
   api.gift?.(o);life.bag.splice(i,1);life.friends[o.id]=affinity(o)+2;remember(o,'gifts')
   reply(o,'正好饿了，谢谢！')
  }]
 }
 return {prompt,talk,tick,extra,clear,get focus(){return focus}}
}
