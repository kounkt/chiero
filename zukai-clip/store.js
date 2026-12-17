'use strict'
const api='https://chiero-mini-tools.nkt1214.workers.dev/clip/',q=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const here=new URL(location.href),page=document.body.dataset.page
const live=here.origin==='https://chiero.jp'&&!navigator.webdriver&&!here.searchParams.has('qa')
let src='direct'
try {
 const via=here.searchParams.get('via')
 if('request guide article free direct video note mail line search youtube example press form demo home'.split(' ').includes(via))sessionStorage.setItem('clip-src',via)
 else if(!sessionStorage.getItem('clip-src')&&/google\.|bing\.com|yahoo\.co\.jp/.test(document.referrer))sessionStorage.setItem('clip-src','search')
 src=sessionStorage.getItem('clip-src')||src
} catch {}
const post=(path,b)=>fetch(api+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b),referrerPolicy:'no-referrer',keepalive:true})
const seen=new Set()
function track(action){
 if(live&&!seen.has(action)){seen.add(action);post('track',{src,action}).catch(()=>{})}
}
if(page==='main'||page==='example'){
 track(page==='main'?'view':'guide')
 all('a[data-try]').forEach(a=>a.onclick=()=>track('try'))
 all('[href$=".pdf"]').forEach(a=>a.onclick=()=>track('pdf'))
 all('video').forEach(v=>{
  const fig=v.closest('figure'),hero=fig.classList.contains('intro')
  let btn=document.createElement('button'),user=false
  v.muted=true;v.controls=false;btn.type='button';btn.className='playButton'
  v.tabIndex=0;v.setAttribute('role','button')
  const label=()=>{btn.textContent=v.paused?'▶ 再生':'Ⅱ 停止';v.setAttribute('aria-pressed',String(!v.paused))}
  function play(){v.play().catch(()=>label())}
  function toggle(){user=true;v.loop=false;if(v.paused){track('preview');play()}else v.pause()}
  btn.onclick=toggle;v.onclick=toggle;v.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}}
  fig.querySelector('.jump').append(btn);label()
  v.onpause=label;v.onplay=()=>{label();all('video').forEach(other=>{if(other!==v)other.pause()})}
  v.onended=()=>{label();if(user)track('watch')}
  fig.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>{user=true;v.loop=false;track('preview');v.currentTime=+b.dataset.skip;play()})
  if(hero&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData){
   v.loop=true;play()
   if('IntersectionObserver' in window)new IntersectionObserver(entries=>{for(let e of entries)if(!e.isIntersecting)v.pause();else if(!user)play()}).observe(v)
  }
 })
}
if(page==='main'){

 q('#plan').oninput=()=>q('#fixed').setCustomValidity('')
 q('#plan').onsubmit=e=>{
  e.preventDefault()
  if(+q('#fixed').value < +q('#rate').value){q('#fixed').setCustomValidity('単価以上の金額を入れてください');q('#fixed').reportValidity();return}
  try{sessionStorage.setItem('clip-price',JSON.stringify([+q('#rate').value,+q('#fixed').value]))}catch{}
  track('try');location.href='/zukai-clip/trial/#price'
 }
 all('[data-notify]').forEach(a=>a.onclick=()=>track('notify_'+a.dataset.notify))
}
if(page==='trial'){
 track('trial');const frame=q('iframe')
 addEventListener('message',e=>{
 if(e.origin!==here.origin||e.source!==frame.contentWindow)return
 if(e.data?.type==='height'&&Number.isFinite(e.data.h)){frame.style.height=Math.ceil(Math.max(650,Math.min(5200,e.data.h+24)))+'px';return}
 if(e.data==='modal'){frame.scrollIntoView({block:'start',behavior:'instant'});frame.contentWindow.postMessage({maxDialog:innerHeight-52},here.origin);return}
 if(e.data==='available'){
 let vals=location.hash==='#price'?[]:[600,2200]
 if(location.hash==='#price')try{const temp=JSON.parse(sessionStorage.getItem('clip-price'));if(Array.isArray(temp)&&temp.length===2)vals=temp;sessionStorage.removeItem('clip-price')}catch{}
 frame.contentWindow.postMessage({init:location.hash==='#parts'?'parts':location.hash==='#guide'?'guide':location.hash==='#empty'?'empty':'price',vals},here.origin)
 }
 if(['sample','own','export','error','inspect'].includes(e.data))track(e.data)
 })
 frame.src='editor.html'
}
