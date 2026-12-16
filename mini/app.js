'use strict'
const item=document.body.dataset.item, $=s=>document.querySelector(s), host='https://chiero-mini-tools.nkt1214.workers.dev'
const jst=d=>new Date(+d+32400000).toISOString().slice(0,10), day=jst(Date.now())
const get=k=>{try{return localStorage.getItem('chiero-mini-'+k)}catch{return null}}
function set(k,v){try{v===null?localStorage.removeItem('chiero-mini-'+k):localStorage.setItem('chiero-mini-'+k,v);return true}catch{return false}}
const params=new URLSearchParams(location.search)
let src=params.get('via')
try{if(src)sessionStorage.setItem('mini-origin',src);src=sessionStorage.getItem('mini-origin')}catch{}
src=src||'direct'
const post=(path,b)=>fetch(host+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b),keepalive:true})
const measured=location.hostname==='chiero.jp'&&!navigator.webdriver&&!params.has('qa')
const done=new Set()
function count(action){
 if(!measured||done.has(action))return
 done.add(action)
 post('/count',{item,action,src}).catch(()=>{})
}
if(!['download','law'].includes(item))count('view')
if($('#offer'))$('#offer').onclick=()=>count('interest')
if(item==='index')document.querySelectorAll('.tool').forEach(a=>a.onclick=()=>count('open'))
const yen=n=>Number(n).toLocaleString('ja-JP',{maximumFractionDigits:2})+'円'
function calc([a,b,c,d,e]){
 switch(item){
 case 'quote': if(!a||!b)throw '本数と編集単価は1以上にしてください。'
 return 'お見積もり　'+yen(a*b+c*d)+'（税込）\n編集 '+a+'本 × '+yen(b)+'\n追加修正 '+c+'回 × '+yen(d)
 case 'points': if(e<d)throw '問い合わせ予定日は付与予定日以降にしてください。'
 return '未付与　'+Math.max(b-c,0).toLocaleString('ja-JP')+'ポイント\n'+(c>b?'予定より'+(c-b)+'ポイント多く受け取っています。':c===b?'予定分を受け取りました。':(day<d?'付与予定日は'+d+'です。':day<e?'付与予定日を迎えました。':'問い合わせ予定日を迎えました。')+'\n問い合わせの目安　'+e+'（通知はありません）')
 case 'market': {const fee=Math.floor(a*Math.round(d*100)/10000);return '利益　'+yen(a-b-c-fee)+'\n販売手数料 '+yen(fee)+'、送料 '+yen(c)+'、仕入れと梱包 '+yen(b)}
 case 'coupon': {const x=Math.min(Math.floor(a*Math.round(b*100)/10000),c),y=Math.min(d,a);return (x===y?'同額です':(x>y?'割合引き':'定額引き')+'が'+yen(Math.abs(x-y))+'お得')+'\n割合引き後 '+yen(a-x)+'、定額引き後 '+yen(a-y)}
 case 'unit': if(!b||!d)throw 'どちらの個数も1以上にしてください。'
 return (a*d===c*b?'単価は同じです':(a*d<c*b?'A':'B')+'の方が割安です')+'\n1個あたり A 約'+yen(a/b)+'、B 約'+yen(c/d)
 case 'shift': if(!c)throw '勤務時間を1分以上にしてください。'
 return '1時間あたり 約'+yen((a-b)*60/(c+d))+'\n交通費を引いた日給 '+yen(a-b)+'、拘束時間 '+(c+d)+'分'
 case 'clip': if(!a||!c||b>=a)throw '話す時間と速さを確認してください。'
 {const n=Math.floor((a-b)*c/60),m=Array.from(d.replace(/\s/g,'')).length;return '目安は'+n+'文字です\n'+(m?'今の台本は'+m+'文字。'+(m>n?(m-n)+'文字分、目安を超えています。':'目安に収まります。'):'話せる時間は'+(a-b)+'秒です。')}
 case 'meeting': {const t=a*b*(c-d);return '月に'+Math.floor(Math.abs(t)/60)+'時間'+Math.abs(t)%60+'分'+(t<0?'増えます':t===0?'の差です':'空きます')+'\n参加者全員分の合計です。'}
 case 'renewal': if(c>12||!a||!b||!c)throw '月数は1〜12、料金は1円以上にしてください。'
 return (a*c===b?'支払いは同額です':(a*c<b?'月払い':'年払い')+'が'+yen(Math.abs(a*c-b))+'お得')+'\n月払い計 '+yen(a*c)+'、年払い '+yen(b)+'\n'+(b>=a*12?'12か月使っても年払いの方が安くなる月はありません。':(Math.floor(b/a)+1)+'か月以上なら年払いの方が安くなります。')
 case 'deadline': if(!b||b+c>3650)throw '制作は1日以上、合計は3,650日以内にしてください。'
 {const dt=new Date(a+'T00:00:00Z');for(let i=b+c;i;){dt.setUTCDate(dt.getUTCDate()-1);if(dt.getUTCDay()%6)i--}return '開始日　'+dt.toISOString().slice(0,10)+'\n納品日の前に平日を'+(b+c)+'日確保します。'}
 }
}
const form=$('#calc')
if(form){
 const list=[...form.querySelectorAll('input,textarea')],out=$('output')
 for(const f of list)if(f.dataset.day)f.value=jst(Date.now()+(f.dataset.day==='later'?7:0)*86400000)
 const values=()=>list.map(el=>el.type==='number'?el.valueAsNumber:el.value)
 const initial=JSON.stringify(values())
 let changed=false
 form.oninput=()=>{changed=true;out.hidden=true}
 function result(){
 if(!form.reportValidity())return
 out.hidden=false
 try{out.textContent=calc(values());return true}catch(e){out.textContent=typeof e==='string'?e:'入力を確認してください。';return false}
 }
 form.onsubmit=ev=>{ev.preventDefault();if(result()&&changed&&JSON.stringify(values())!==initial){
 count('use');const last=get(item)
 if(last&&last<day)count('return')
 set(item,day)
 }}
 if(item==='points'){
 const saved=$('#saved')
 try{let old=JSON.parse(get('point-record'));if(old&&old.length===5){list.forEach((f,i)=>f.value=old[i]);saved.textContent='前回保存した内容です。'}}catch{}
 $('#save').onclick=()=>{if(result()){saved.textContent=set('point-record',JSON.stringify(values()))?'このブラウザに保存しました。':'保存できませんでした。';if(changed)count('save')}}
 $('#erase').onclick=()=>{if(set('point-record',null)){saved.textContent='保存内容を消しました。';form.reset();list.forEach(f=>{if(f.dataset.day)f.value=jst(Date.now()+(f.dataset.day==='later'?7:0)*86400000)});out.hidden=true}}
 }
}
const pay=$('#pay'),download=$('#get'),msg=$('#status')
if(pay){
 const nonce=crypto.randomUUID()
 pay.onclick=async()=>{if(location.hostname!=='chiero.jp')return;pay.disabled=true;count('buy')
 try{const r=await post('/buy',{nonce,src}),b=await r.json();if(!r.ok||!b.url.startsWith('https://checkout.stripe.com/'))throw Error();location.assign(b.url)}
 catch{msg.textContent='決済画面を開けませんでした。決済が済んでいないことをご確認のうえ、ページを更新してお試しください。';pay.disabled=false}}
 window.addEventListener('pageshow',()=>pay.disabled=false)
}
if(download){
 const sid=new URLSearchParams(location.hash.slice(1)).get('session')
 download.onclick=async()=>{download.disabled=true
 try{
 if(!sid)throw Error()
 const r=await post('/file',{sid});if(!r.ok)throw Error()
 const link=document.createElement('a');link.href=URL.createObjectURL(await r.blob());link.download='chiero-quote.html';document.body.append(link);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);link.remove();msg.textContent='保存先をご確認ください。'}
 catch{msg.textContent='支払いを確認できませんでした。再購入せず、決済後に開いたページから再度お試しください。'}finally{download.disabled=false}}
}
