'use strict'
const $=id=>document.getElementById(id)
const en=document.documentElement.lang==='en'
const tr=(j,e)=>en?e:j
const api='https://chiero-mini-tools.nkt1214.workers.dev/tokoyo/'
async function post(path,data){
 if(location.protocol!=='https:'||location.hostname!=='chiero.jp') {
   if(!globalThis.__localTokoyoTest)throw Error('未公開')
 }
 const response=await fetch(api+path,{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)})
 if(!response.ok){
  let state
  try{state=(await response.json()).state}catch{}
  throw Error(state||String(response.status))
 }
 return response
}
const storageKey=work=>'tokoyo-order-'+work
const pending=work=>{try{return sessionStorage.getItem(storageKey(work))}catch{return null}}
function remember(work,id){
 try{if(id)sessionStorage.setItem(storageKey(work),id);else sessionStorage.removeItem(storageKey(work))}catch{}
}
if($('buy')){
 const scenes={
  '001':$('scene').textContent,
  '026':tr('明かりを落とすと、画面の中で白い鱏がひれを広げ、静かに泳ぎます。','Dim the lights and watch a white ray spread its fins and glide across your screen.'),
  '006':tr('明かりを落とすと、画面の中で白い糸を重ねたような繭が静かに回ります。','Dim the lights and watch a cocoon of fine white threads turn silently on your screen.')
 }
 const choices=[...document.querySelectorAll('[data-work]')]
 let sequence=0,offer,working=false
 async function select(button) {
  if(working)return
  const version=++sequence,work=button.dataset.work
  offer=null
  $('buy').disabled=true
  $('retry').hidden=true
  $('notice').textContent=''
  choices.forEach(x=>x.setAttribute('aria-pressed',String(button===x)))
  $('scene').textContent=scenes[work]
  $('image').src=button.dataset.image
  $('image').alt=button.dataset.alt
  $('caption').textContent='TOKOYO '+work+'　'+button.textContent
  $('view').href='../'+work+'/'
  $('quote').textContent=tr('番号を確認中です','Checking availability…')
  try{
   const id=pending(work)
   const r=await (await post(id?'resume':'current',id?{work,id}:{work})).json()
   if(version!==sequence)return
   if(r.state==='paid'||r.state==='checking'){
    $('quote').textContent=r.state==='paid'?tr('決済済みです。受け取り用のメールをご確認ください。','Already paid. Check your delivery email.'):tr('決済状況を確認中です。','Checking your payment.')
    $('retry').hidden=r.state==='paid'
    return
   }
   if(!r.resumed)remember(work,null)
   if(r.state){
    $('quote').textContent=r.state==='sold'?tr('完売しました','Sold out'):tr('ただいま決済が混み合っています。しばらくしてからご確認ください。','Checkouts are busy. Please check again later.')
    $('retry').hidden=r.state==='sold'
    return
   }
   if(r.work!==work||!Number.isInteger(r.num)||!Number.isInteger(r.amount))throw Error()
   offer={work,num:r.num,amount:r.amount,lang:r.lang||(en?'en':'ja'),id:r.resumed?id:crypto.randomUUID()}
   $('quote').textContent=button.textContent+'　'+r.num+'/30　¥'+r.amount.toLocaleString('ja-JP')+tr('（税込）',' incl. tax')
   $('buy').textContent=r.resumed?tr('この番号で決済を再開する','Resume checkout'):tr('この番号でカード決済へ','Continue to card checkout')
   $('buy').disabled=false
  } catch(e) {
   if(version!==sequence)return
   $('quote').textContent=e.message==='closed'?tr('販売を休止しています。','Sales are paused.'):tr('いまは番号を確認できません。','Availability is temporarily unavailable.')
   $('retry').hidden=false
  }
 }
 choices.forEach(x=>x.onclick=()=>select(x))
 const chosen=()=>choices.find(x=>x.getAttribute('aria-pressed')==='true')||choices[0]
 $('retry').onclick=()=>select(chosen())
 $('buy').onclick=async()=>{
  if(working||!offer)return
  remember(offer.work,offer.id)
  working=true
  $('buy').disabled=true
  choices.forEach(x=>x.disabled=true)
  try{
   const r=await (await post('buy',offer)).json()
   if(new URL(r.url).origin!=='https://checkout.stripe.com')throw Error()
   location.assign(r.url)
  }catch(e){
   working=false
   choices.forEach(x=>x.disabled=false)
   if(['closed','source-held'].includes(e.message)){
    $('notice').textContent=e.message==='closed'?tr('販売を休止しています。','Sales are paused.'):tr('同じ回線で決済中の注文があります。お支払いを済ませるか、予約が切れてからもう一度ご確認ください。','A checkout is in progress on this network. Complete it or wait for the hold to expire.')
    $('retry').hidden=false
   }else if(e.message==='409'){
    await select(chosen())
    if(offer)$('notice').textContent=tr('番号と金額をもう一度ご確認ください。','Check the edition number and price before continuing.')
   }else{
    $('notice').textContent=tr('決済を開始できませんでした。もう一度お試しください。','Checkout could not start. Please try again.')
    $('buy').disabled=false
   }
  }
 }
 const first=choices.find(x=>x.dataset.work===new URLSearchParams(location.search).get('work'))||choices[0]
 select(first)
 addEventListener('pageshow',e=>{if(e.persisted){working=false;choices.forEach(x=>x.disabled=false);select(chosen())}})
}else{
 const [ticket,target]=location.hash.slice(1).split('/')
 const fail=()=>{$('status').textContent=tr('支払いを確認できません。購入し直さずに、このページを再読み込みしてください。','We could not verify payment. Reload this page without placing another order.')}
 async function load(){
  if(!/^[0-9a-f]{64}$/.test(ticket))return fail()
  const r=await (await post('receive',{ticket})).json()
  remember(r.work,null)
  $('status').textContent=r.title+'　'+r.num+'/30'
  $('again').textContent=$('again').href=r.url
  $('paper').srcdoc=r.certificate
  $('files').hidden=false
  const save=(blob,filename)=>{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob);a.download=filename
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }
  $('save').onclick=()=>save(new Blob([r.certificate],{type:'text/html;charset=utf-8'}),'TOKOYO-'+r.work+'-'+r.num+'.html')
  $('zip').onclick=async()=>{
   $('zip').disabled=true
   try{const file=await post('zip',{ticket});save(await file.blob(),'TOKOYO-'+r.work+'.zip')}
   catch(e){
    if(e.message==='429')$('status').textContent=tr('本日の保存は20回までです。日本時間の午前0時以降にもう一度お試しください。','Daily download limit reached. Try again after midnight in Japan.')
    else fail()
   }finally{$('zip').disabled=false}
  }
  if(target==='certificate')$('paper').scrollIntoView()
 }
 load().catch(fail)
}
