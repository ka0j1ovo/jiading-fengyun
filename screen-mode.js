export function screenMode(toggle,notify){
 const keyboard=navigator.keyboard
 let epoch=0,locked=false
 try{toggle.checked=localStorage.getItem('jiading.screen')!=='window'}catch{}
 function hint(){
  document.getElementById('quick').textContent='M 地图　P 手机　'+(document.fullscreenElement&&!locked?'Tab 背包':'Esc 返回')+'　V 声音　H 界面'
 }
 async function changed(){
  const id=++epoch
  locked=false
  if(!document.fullscreenElement){keyboard?.unlock?.();hint();return}
  try{
   if(keyboard?.lock){await keyboard.lock(['Escape']);if(id!==epoch)return;locked=true}
  }catch{}
  if(id!==epoch)return
  hint()
  if(!locked)notify('浏览器保留 Esc · Tab 打开背包')
 }
 document.addEventListener('fullscreenchange',changed)
 toggle.onchange=()=>{
  try{localStorage.setItem('jiading.screen',toggle.checked?'full':'window')}catch{}
  if(!toggle.checked&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 }
 return ()=>{
  if(toggle.checked&&!document.fullscreenElement){
   try{document.documentElement.requestFullscreen?.().catch(()=>notify('已使用窗口模式 · Esc 返回'))}catch{}
  }
 }
}
