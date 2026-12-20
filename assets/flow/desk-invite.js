(()=>{
 const byId=id=>document.getElementById(id)
 const box=byId('desk-invite'),tab=byId('welcome-tab'),card=byId('welcome-card'),close=byId('welcome-close')
 const key='chiero.invited.v1',caption=document.querySelector('.hero-bottom')
 let used=false,armed=false,manual=false,openAt=0,timer,settle,frame,dragging=false
 try{used=sessionStorage.getItem(key)==='1'}catch{}
 function remember(){
  used=true
  try{sessionStorage.setItem(key,'1')}catch{}
 }
 function fold(focus=false){
  remember();card.hidden=true;tab.hidden=false;tab.setAttribute("aria-expanded","false");manual=false
  if(focus)tab.focus({preventScroll:true})
  place()
 }
 function show(clicked){
  remember();manual=clicked;openAt=scrollY;tab.hidden=true;tab.setAttribute("aria-expanded","true");card.hidden=false
  if(clicked)card.querySelector('a').focus({preventScroll:true})
  place()
 }
 function blocked(){
  return document.hidden||dragging||document.querySelector('#nav.show,dialog[open],:fullscreen')||
   document.activeElement?.matches('input,textarea,select,[contenteditable="true"],iframe')||
   document.querySelector('#seminar iframe')?.getBoundingClientRect().bottom>0&&byId('seminar').getBoundingClientRect().top<innerHeight
 }
 function place(){
  const hidden=blocked()||byId('contact').getBoundingClientRect().top<innerHeight-60
  box.hidden=!!hidden||(!used&&!armed)
  if(box.hidden)return
  const bounds=caption.getBoundingClientRect()
  const lift=innerHeight-bounds.top
  const near=lift>0&&lift<box.offsetHeight+bounds.height+22
  box.style.setProperty('--lift',near?Math.ceil(lift)+'px':'0px')
  if(!box.contains(document.activeElement)&&document.activeElement?.matches(':focus-visible')){
   const a=document.activeElement.getBoundingClientRect(),b=box.getBoundingClientRect()
   if(a.bottom>b.top&&a.top<b.bottom&&a.right>b.left)box.hidden=true
  }
 }
 function update(){
  frame=0
  if(armed&&!used&&!blocked()&&byId('contact').getBoundingClientRect().top>=innerHeight-60){
   if(innerHeight<430)fold()
   else show(false)
  }
  if(!card.hidden&&!manual&&!box.contains(document.activeElement)&&Math.abs(scrollY-openAt)>innerHeight*.6)fold()
  place()
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 function arm(){armed=true;schedule()}
 function restart(){
  clearTimeout(timer)
  if(!used&&!document.hidden)timer=setTimeout(arm,7000)
  schedule()
 }
 window.addEventListener('scroll',()=>{
  if(!used&&scrollY>=Math.min(280,innerHeight*.38)){clearTimeout(settle);settle=setTimeout(arm,350)}
  schedule()
 },{passive:true})
 window.addEventListener('resize',schedule)
 window.addEventListener('pageshow',()=>{if(used)fold();restart()})
 window.addEventListener('pagehide',()=>{clearTimeout(timer);clearTimeout(settle);if(used)fold()})
 for(const ev of ['focusin','focusout','fullscreenchange'])document.addEventListener(ev,schedule)
 document.addEventListener('visibilitychange',restart)
 document.addEventListener('pointerdown',e=>{if(e.target.closest('.silk-touch'))dragging=true})
 for(const ev of ['pointerup','pointercancel'])document.addEventListener(ev,()=>{dragging=false;schedule()})
 new MutationObserver(schedule).observe(byId('hamb'),{attributes:true,attributeFilter:['aria-expanded']})
 new MutationObserver(schedule).observe(byId('drawer'),{attributes:true,attributeFilter:['open']})
 new MutationObserver(schedule).observe(byId('seminar'),{childList:true,subtree:true})
 const dialog=byId('voice-window')
 const talk=card.querySelector('a')
 const dismiss=()=>{
  const frame=dialog.querySelector('iframe')
  try{frame?.contentWindow?.dispatchEvent(new Event('chiero:end'))}catch{}
  frame?.remove()
  dialog.close()
  fold(true)
 }
 talk.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!dialog.showModal)return
  event.preventDefault()
  const f=document.createElement('iframe')
  f.title='CHIEROのAI音声受付'
  f.allow='microphone '+location.origin
  f.src=talk.href
  dialog.append(f)
  dialog.showModal()
 })
 dialog.querySelector('button').onclick=dismiss
 dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
 dialog.addEventListener('click',e=>{
  if(e.target===dialog&&(e.clientX<dialog.getBoundingClientRect().left||e.clientY<dialog.getBoundingClientRect().top))dismiss()
 })
 window.addEventListener('message',e=>{
  if(e.origin===location.origin&&e.source===dialog.querySelector('iframe')?.contentWindow&&e.data==='voice-exit')dismiss()
 })
 window.addEventListener('pagehide',()=>{if(dialog.open)dismiss()})
 tab.onclick=()=>show(true)
 close.onclick=()=>fold(true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden&&!card.hidden)fold(box.contains(document.activeElement))})
 restart()
})()
