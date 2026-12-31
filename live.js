import {T,s,V,$} from './campus.js'
import {group,block} from './actors.js'
export function broadcast(life,flight){
 const craft=group(s),rotor=group(craft,0,1.36,0)
 craft.visible=false
 block(craft,0,0,0,2,1.9,4.5,0xff5424,.8)
 block(craft,0,.2,-1.31,2.02,1.28,2.18,0x15314a,.59)
 block(craft,0,.29,3,.46,.5,4.8,0xfff3db).rotation.x=-.1
 block(craft,0,.99,5,.2,1.8,.83,0xdf3427)
 block(craft,0,1.15,0,.22,.53,.22,0x23344a)
 block(craft,0,-1.11,-.94,.65,.66,.91,0x162434,.28)
 for(let a of [-1,1]){
  block(rotor,0,0,0,11,.06,.2,0x253448).rotation.y=a*.7854
  block(craft,a*.84,-1.22,0,.13,.14,3.62,0x233344)
  block(craft,a*.78,-.92,0,.12,.71,.15,0x233344)
 }
 const camera=new T.PerspectiveCamera(47,1,.3,1400)
 let run=null,watch=false,age=0,recordTime=0,orbit=0
 const report=$('bulletin'),result=$('result')
 function start(n){
  if(!run){run={peak:n,seconds:0,speed:0,cars:0,gates:0,blasts:0,buildings:0,foot:0,story:'追逐开始'};recordTime=0;result.hidden=true}
  run.peak=Math.max(n,run.peak)
 }
 function event(type,story){if(run){run[type]++;run.story=story;age=4}}
 function finish(outcome){
  if(!run)return 0
  const won=outcome==='成功脱离',score=Math.round(run.seconds*2+run.peak*80+run.gates*50+run.cars*12+run.blasts*15+(won?180:0))
  const rank=score>=850?'S':score>=600?'A':score>=370?'B':'C'
  const reward=won?Math.min(500,Math.round(score/6)):0
  const a={...run,outcome,rank,score,reward}
  life.lastChase=a
  life.bestChase=Math.max(life.bestChase||0,score)
  result.innerHTML=summary();result.hidden=false;recordTime=9
  run=null;watch=false;report.hidden=true;craft.visible=false
  return reward
 }
 function summary(){
  const a=life.lastChase
  if(!a)return ''
  return '<b>'+a.outcome+'　'+a.rank+'　'+a.score+' 分</b><br>'+a.peak+' 星　'+Math.round(a.seconds)+' 秒　极速 '+a.speed+' km/h<br>换车 '+a.cars+'　破障 '+a.gates+'　爆车 '+a.blasts+'　坍塌 '+a.buildings+'<br>徒步 '+Math.round(a.foot)+' m　奖金 ¥'+a.reward+'　最佳 '+life.bestChase
 }
 function update(dt,n,p,v,walk,searching){
  if(recordTime>0){recordTime-=dt;if(recordTime<=0)result.hidden=true}
  if(n)start(n)
  if(!run)return
  run.seconds+=dt;run.speed=Math.max(run.speed,Math.round(Math.abs(v?.speed||0)*3.6))
  if(!v)run.foot+=dt*walk
  if(this.offline){report.hidden=true;watch=false;return}
  if(n<5){report.hidden=true;craft.visible=false;watch=false;return}
  orbit+=dt*.25;age-=dt
  const dst=new V(p.x+Math.cos(orbit)*19,32,p.z+Math.sin(orbit)*19)
  if(!craft.visible){craft.position.copy(dst);craft.position.y=Math.max(32,flight.floor(dst,dst))}
  craft.visible=true;flight.move(craft.position,dst,dt,Math.min(38,craft.position.distanceTo(dst)*3.5))
  craft.lookAt(2*craft.position.x-p.x,32,2*craft.position.z-p.z)
  rotor.rotation.y+=dt*32
  camera.position.copy(craft.position);camera.position.y-=2
  watch=true;camera.aspect=16/9;camera.updateProjectionMatrix()
  camera.lookAt(p.x,p.y+1,p.z)
  report.hidden=false
  report.innerHTML='<b>● LIVE　嘉定快讯</b>　'+Math.floor(run.seconds)+' s　'+Math.round(Math.abs(v?.speed||0)*3.6)+' km/h<br>'+(age>0?run.story:searching?'巡逻队失去目标，正在搜寻':n===5?'警用直升机加入追捕':v?'车辆追逐持续中':'目标正在徒步移动')
 }
 function reset(){watch=false;run=null;report.hidden=result.hidden=true;recordTime=age=0;craft.visible=false}
 return {camera,craft,start,event,finish,summary,update,reset,get run(){return run},get watching(){return watch&&craft.visible}}
}
