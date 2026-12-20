import {guides} from './guides.js'
const $=id=>document.getElementById(id)
const url='https://chiero-voice-guides.nkt1214.workers.dev/guide'
let edited=false,submitting=false
for(const [k,v] of Object.entries(guides))$('topic').add(new Option(v[0],k))
function show(k){
 $('topic').value=k
 $('example').textContent=guides[k][1]
 $('jump').textContent=guides[k][0]+'を無料で受け取る ↓'
 $('tips').replaceChildren(...guides[k].slice(1).map((s,i)=>{const el=document.createElement([1,3].includes(i)?'strong':'p');el.textContent=s;return el}))
}
export function suggest(k){
 if(!edited&&!submitting&&!$('request').hidden)show(k)
}
// Keep the visitor's choice when clearing a conversation or starting another request.
function resetFields(form){
 const wanted=$('want').checked
 form.reset()
 $('want').checked=wanted
}
export function clean(){
 if(submitting){$('mail').value='';return}
 edited=false;resetFields($('request'));$('request').hidden=false;$('report').textContent='';$('read').hidden=true;$('read').open=false;show('ai')
}
show('ai')
$('topic').onchange=()=>{edited=true;show($('topic').value)}
$('request').onsubmit=async e=>{
 e.preventDefault()
 if(submitting||$('trap').value)return
 submitting=true
 const form=e.currentTarget,selected=$('topic').value,wanted=$('want').checked
 const body=JSON.stringify({email:$('mail').value.trim(),topic:$('topic').value,wanted,website:$('trap').value,source:$('handoff').hidden?'start':'desk'})
 for(const x of form.elements)x.disabled=true
 $('report').textContent='送信しています…'
 try{
  const r=await fetch(url,{method:'POST',body,headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(18000)})
  if(!r.ok){
   if(r.status===400){$('report').textContent='メールアドレスの形式をご確認ください。';return}
   throw Error()
  }
  resetFields(form);form.hidden=true;show(selected);$('example').textContent=guides[selected][0];$('read').open=true
  $('report').textContent='ガイドを下に表示しました。'+(wanted?'案内メールの配信を希望する方は、届いたメールのリンク先で、7日以内に「案内を受け取る」を押してください。':'')+'同じ資料の再送は24時間お休みします。'
 }catch{
  $('read').open=true;
  $('report').textContent='メールの受付を確認できません。こちらでガイドをお読みいただけます。届かない場合は info@chiero.jp へご連絡ください。'
 }finally{
  submitting=false;for(const x of form.elements)x.disabled=false
  $('read').hidden=false;$('report').focus()
 }
}
