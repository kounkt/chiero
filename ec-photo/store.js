'use strict'
const api='https://chiero-mini-tools.nkt1214.workers.dev/ec/',q=s=>document.querySelector(s)
const current=new URL(location.href)
const live=current.hostname==='chiero.jp'&&!navigator.webdriver&&!current.searchParams.has('qa')
let src='direct'
try {
 const via=current.searchParams.get('via')
 if(['home','request','direct','search','x','threads','note','video','free','link'].includes(via))sessionStorage.setItem('ec-via',via)
 src=sessionStorage.getItem('ec-via')||src
} catch {}
const post=(path,b)=>fetch(api+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b),keepalive:true})
const done=new Set()
function track(action){
 if(live&&!done.has(action)){done.add(action);post('track',{action,src}).catch(()=>{})}
}
if(document.body.dataset.page==='main'){
 track('view')
 document.querySelectorAll('a[href="/ec-photo/trial/"]').forEach(a=>a.onclick=()=>track('try'))
 const pay=q('#pay'),nonce=crypto.randomUUID()
 pay.onclick=async()=>{
 if(!live)return
 pay.disabled=true;track('intent')
 try{
 const res=await post('buy',{nonce,src}),b=await res.json()
 if(!res.ok||!b.url.startsWith('https://checkout.stripe.com/'))throw Error()
 location.assign(b.url)
 }catch{q('#status').textContent='決済画面を開けませんでした。決済が済んでいない場合のみ、更新して再度お試しください。';pay.disabled=false}
 }
 window.addEventListener('pageshow',()=>pay.disabled=false)
}
if(document.body.dataset.page==='trial'){
 track('trial')
 window.addEventListener('message',e=>{
 if(e.source===q('iframe').contentWindow&&['sample','own','export','guide'].includes(e.data))track(e.data)
 })
}
if(q('#get')){
 const sid=new URLSearchParams(location.hash.slice(1)).get('session')
 q('#get').onclick=async()=>{
 q('#get').disabled=true
 try{
 if(!sid)throw Error()
 const response=await post('file',{sid})
 if(!response.ok)throw Error()
 const a=document.createElement('a');a.href=URL.createObjectURL(await response.blob());a.download='chiero-ec-photo.html';document.body.append(a);a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000);a.remove()
 q('#status').textContent='パソコンの保存先をご確認ください。'
 }catch{q('#status').textContent='決済の確認ができませんでした。再購入せず、お支払い後に表示されたページでお試しください。'}finally{q('#get').disabled=false}
 }
}
