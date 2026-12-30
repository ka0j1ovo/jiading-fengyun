import {V,c,$} from './campus.js'
const pairs=[
 ['你看见我那辆蓝车了吗？','你今天走路来的。','……差点又报失了。'],
 ['今天食堂排得长吗？','从窗口排到我梦里了。'],
 ['你怎么还抱着这本书？','等它自己把重点告诉我。'],
 ['刚才是不是有人在漂移？','那声音，我还以为开水烧好了。'],
 ['你捡到一串钥匙没？','先摸摸你右边口袋。','还真在！'],
 ['图书馆几点关门？','反正凌晨两点别去。','你倒是说完啊。'],
 ['跑道上有几个人？','六个啊。','可我照片里有七个。'],
 ['小橘是不是又胖了？','人家那叫毛蓬松。'],
 ['谁把饭团放在长椅上了？','猫坐旁边看着呢，别碰。'],
 ['今天从哪个门出去？','东门吧，顺路卖两本旧书。'],
 ['你昨天钓到什么了？','一只左脚的鞋。','那我那只右脚的有伴了。'],
 ['晚上去操场看星星吗？','上次那颗星还拐弯了。']
]
const solo=['我刚刚要去哪儿来着？','这条路今天怎么这么长……','好像忘了锁车。','小橘，别钻车底下！','拍了半天，镜头盖没开。','一会儿去河边坐坐。','刚才那个人怎么跟我长得一样？','下次一定早点起。','食堂的最后一个饭团，等我！','今天的风有点适合发呆。']
const work=['天晴的时候，河边拍照特别好看。','刚才谁的车在响？','有旧教材的话，可以拿来给我。','这个角度的光正好。','小橘今天吃过几顿了？','这个弯，稍微松一点油门。']
const pick=a=>a[Math.floor(Math.random()*a.length)]
// Short, voiced electronic syllables. Each has its own glide and vowel filter.
export function syllable(ctx,id,ch,level){
 if(!ctx||(ctx.state!=='running'&&!ctx.startRendering)||!level)return
 const n=ch.codePointAt(0),t=ctx.currentTime,d=.042+.005*(n%5)
 const hz=[196,274,160,231,315,208][id%6]*(.92+(n%11)*.018)
 const osc=ctx.createOscillator(),filter=ctx.createBiquadFilter(),amp=ctx.createGain()
 osc.type=id%2?'square':'sawtooth'
 osc.frequency.setValueAtTime(hz*(n%2?1.28:.82),t)
 osc.frequency.exponentialRampToValueAtTime(hz,t+.016)
 osc.frequency.exponentialRampToValueAtTime(hz*.84,t+d)
 filter.type='bandpass';filter.Q.value=1.7
 filter.frequency.setValueAtTime(680+id%4*160+n%7*88,t)
 filter.frequency.exponentialRampToValueAtTime(530+n%5*155,t+d)
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(.23*level,t+.005)
 amp.gain.setValueAtTime(.19*level,t+d*.52);amp.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.connect(filter).connect(amp).connect(ctx.destination)
 osc.start(t);osc.stop(t+d+.003)
}
export function chatter(folks,dist,blocked,tone){
 const bubble=$('speech'),label=$('speaker'),line=$('words'),said=$('said')
 let seq=[],due=2.5,speaker=null,full='',index=0,delay=0,wait=0,direct=false,last='',clock=0
 const ok=o=>o&&!o.dead&&!o.down&&!o.stun&&o.p.root.visible&&!o.offDuty
 function screen(o,p){
  if(!ok(o)||dist(o.p.root.position,p)>19)return null
  const v=o.p.root.position.clone().add(new V(0,2.17,0)).project(c)
  if(Math.abs(v.x)>.83||v.y>.92||v.y<-.58||Math.abs(v.z)>1||blocked(o.p.root.position,p))return null
  return v
 }
 function clear(){speaker=null;seq=[];direct=false;bubble.hidden=true;due=clock+4+Math.random()*5}
 function begin(o,text,focus){
  speaker=o;full=text;direct=focus;delay=index=0;wait=1.8
  if(focus){
   bubble.hidden=true
   // Reserve the final text height while revealing the reply.
   said.replaceChildren(document.createTextNode(''),document.createElement('span'))
   said.lastChild.style.opacity='0';said.lastChild.textContent=text
  }else{label.textContent=o.name;line.textContent='';o.pause=Math.max(o.pause||0,2+text.length*.08)}
 }
 function chat(o,text,focus=false){clear();if(o&&text)begin(o,text,focus)}
 function roll(p,rain,night){
  const nearby=folks.filter(o=>ok(o)&&!o.angry&&dist(o.p.root.position,p)<19&&screen(o,p)).sort((a,b)=>dist(a.p.root.position,p)-dist(b.p.root.position,p))
  if(!nearby.length){due=clock+.65;return}
  let a=nearby[0],b
  for(const o of nearby){b=nearby.find(x=>x!==o&&dist(o.p.root.position,x.p.root.position)<6&&!blocked(o.p.root.position,x.p.root.position));if(b){a=o;break}}
  if(b&&Math.random()<.78){
   const script=rain&&Math.random()<.5?['伞带了吗？','带了，在宿舍。']:pick(pairs.filter(x=>x[0]!==last))
   last=script[0];a.watch=b;b.watch=a;a.pause=b.pause=script.length*2.65
   seq=script.map((v,i)=>[i%2?b:a,v])
   begin(...seq.shift(),false)
  }else{
   const words=[...solo,work[a.role]||'我刚才好像路过这里了。']
   if(rain)words.push('这雨还要下多久啊？','又得晾一天鞋。')
   if(night)words.push('刚才那盏灯是不是闪了一下？','图书馆还亮着灯呢。')
   last=pick(words.filter(x=>x!==last));begin(a,last,false)
  }
 }
 function step(dt,focus,p,allowed,rain,night){
  if(!focus&&!allowed){if(speaker)clear();return}
  clock+=dt
  if(direct&&focus!==speaker)clear()
  if(!speaker&&!focus&&clock>=due)roll(p,rain,night)
  if(!speaker)return
  let volume=1
  if(!direct){
   const v=screen(speaker,p)
   if(!v){clear();return}
   bubble.hidden=false
   bubble.style.left=Math.max(125,Math.min(innerWidth-125,(v.x+1)*innerWidth/2))+'px'
   bubble.style.top=Math.max(86,(1-v.y)*innerHeight/2)+'px'
   volume=.78/(1+dist(speaker.p.root.position,p)*.1)
  }
  if(index<full.length){
   if(!direct)speaker.p.speak(clock)
   delay-=dt
   if(delay<=0){
    const ch=full[index++],pause=/[，、。！？…：；,.!?]/.test(ch)
    delay=Math.max(-.02,delay)+(pause?.15:.056+.004*(speaker.id%5))
    if(!pause&&ch.trim())tone(speaker.id,ch,volume)
    if(direct){said.firstChild.nodeValue=full.slice(0,index);said.lastChild.textContent=full.slice(index)}
    else line.textContent=full.slice(0,index)
   }
  }else if(!direct&&(wait-=dt)<=0){
   if(seq.length)begin(...seq.shift(),false);else clear()
  }
 }
 said.onclick=()=>{if(direct){index=full.length;said.textContent=full}}
 return {chat,step,clear}
}

