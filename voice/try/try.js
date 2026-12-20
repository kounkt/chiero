import {compose} from '../mail.js?v=1220a'
import {items} from './examples.js?v=1'
const $=id=>document.getElementById(id),host='chiero-voice-live.nkt1214.workers.dev'
const names={chiero:'チエロくん',yumi:'ゆみ'}
const failure={today:'現在は利用が多いため、同じ回線からの通話は直近24時間に2回までです。',busy:'ただいま通話中です。少し待ってからもう一度お試しください。',full:'現在、音声の受付は利用枠に達しました。',offline:'ただいま音声通話を利用できません。',network:'接続が途切れました。',error:'通話を開始できませんでした。',mic:'マイクを使えません。ブラウザの設定でマイクを許可してください。',audio:'音声を再生できません。文字の例をお試しください。',idle:'会話が45秒間途切れたため、通話を終了しました。',limit:'5分間の通話を終了しました。',end:'通話を終了しました。'}
let voice='yumi',call=null,lines=[],current=items[0],slot,selected
const industry=$('industry'),buttons=[...document.querySelectorAll('nav button')]
const keys={hair:'salon',salon:'esthe',home:'estate',repair:'remodel'}
const note=t=>$('message').textContent=t
const requests=new Map(), drafts=new Map()
let group
industry.replaceChildren()
for(const item of items){
 if(group?.label!==item.group){group=document.createElement('optgroup');group.label=item.group;industry.append(group)}
 group.append(new Option(item.name,item.key))
}
const resetMail=compose($('mail'),$('inquiry'),()=>'info@chiero.jp',()=>current.name+'のホームページへのAI受付導入のご相談',()=>finish('end'))
function select(i){
 if(call)return
 selected=current.examples[i]
 slot=current.key+'-'+i
 const [topic,q,a,t,r]=selected,saved=drafts.get(slot)
 buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));b.textContent=current.examples[j][0]})
 $('worry').textContent='「'+q+'」'
 $('ask').textContent=q;$('answer').textContent=a
 $('draftLabel').textContent=current.to+'への下書き'
 $('dest').textContent=current.to+'に見える文面'
 $('draft').value=saved?.text??t;$('draft').setCustomValidity('')
 $('why').checked=saved?.add??false;$('reason').textContent=r
 $('draftBox').hidden=false;$('view').hidden=true;$('note').textContent='';$('status').textContent=''
 $('pitch').textContent='例えば「'+topic+'」のご質問に、普段はどう答えていますか？ よくある質問を一つお知らせいただければ、御社の受付での受け答えをご提案します。'
 $('leadTitle').textContent=current.name+'のAI受付について相談する'
 $('inquiry').value=requests.get(slot)??[
 '株式会社CHIERO ご担当者様','',
 current.name+'の音声AI受付について、自社サイトへの導入を検討しています。',
 '「'+topic+'」のような問い合わせにAIが答え、必要な場合は担当者に引き継ぐ仕組みを希望します。','',
 '設置に必要な準備と、制作費・月々の運用費、導入までの期間について教えていただけますか。',
 'よろしくお願いいたします。'].join('\n')
 $('feedback').textContent='';$('edit').open=false;$('lineBox').hidden=true;$('linePrep').setAttribute('aria-expanded','false');resetMail()
}
function choose(k){
 current=items.find(x=>x.key===k)||items[0];industry.value=current.key;select(0)
}
function save(){drafts.set(slot,{text:$('draft').value,add:$('why').checked})}
$('draft').oninput=()=>{$('draft').setCustomValidity('');save()}
$('why').onchange=save
$('preview').onclick=()=>{
 const t=$('draft').value.trim()
 if(!t){$('draft').setCustomValidity('聞きたいことを入力してください。');$('draft').reportValidity();return}
 $('note').textContent=t+($('why').checked?'\n'+$('reason').textContent:'')
 $('view').hidden=false;$('draftBox').hidden=true;$('dest').focus()
}
$('back').onclick=()=>{$('view').hidden=true;$('draftBox').hidden=false;$('draft').focus()}
$('inquiry').oninput=()=>{requests.set(slot,$('inquiry').value);$('feedback').textContent=''}
async function copy(text,notice,field){
 try{if(!text.trim())throw Error();await navigator.clipboard.writeText(text);notice.textContent='コピーしました。'}
 catch{if(field){$('edit').open=true;field.focus();field.select()}else{getSelection().selectAllChildren($('note'))}
 notice.textContent='文面を選んでコピーしてください。'}
}
$('linePrep').onclick=()=>{
 $('lineBox').hidden=!$('lineBox').hidden
 $('linePrep').setAttribute('aria-expanded',String(!$('lineBox').hidden))
 if(!$('lineBox').hidden){$('edit').open=true;$('lineBox').scrollIntoView({block:'nearest'})}
}
$('copyLead').onclick=()=>copy($('inquiry').value,$('feedback'),$('inquiry'))
$('copy').onclick=()=>copy($('note').textContent,$('status'))
industry.onchange=()=>{choose(industry.value);note('')}
buttons.forEach((b,i)=>b.onclick=()=>select(i))
function pickVoice(btn){
 if(call)return
 voice=btn.dataset.voice
 document.querySelectorAll('[data-voice]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)))
 $('start').textContent=names[voice]+'と通話を始める'
 $('speaker').textContent=names[voice]+'の返答例'
}
document.querySelectorAll('[data-voice]').forEach(btn=>btn.onclick=()=>pickVoice(btn))
function caption({role,text,time}){
 let last=lines.at(-1),prior=lines.at(-2)
 // Punctuation can arrive after the other speaker has started.
 if(last?.role!==role&&prior?.role===role&&(time-prior.latest<1500||/^[\s、。！？!?,.]+$/.test(text)||time<last.time))last=prior
 if(!last||last.role!==role){
  let node=document.createElement('p'),label=document.createElement('strong'),span=document.createElement('span')
  label.textContent=role==='user'?'あなた':names[voice];node.className=role
  node.append(label,span);$('log').append(node)
  last={role,text:'',time,span};lines.push(last)
 }
 last.latest=time;last.text+=text;last.span.textContent=last.text.replaceAll('株式会社チエロ','株式会社CHIERO')
 $('log').scrollTop=$('log').scrollHeight

 $('state').textContent=role==='user'?'お聞きしています':names[voice]+'が応答中'
 note('')
}
function cleanup(c){
 clearTimeout(c.connect);clearInterval(c.tick)
 if(c.mic){c.mic.port.onmessage=null;c.mic.disconnect()}
 c.stream?.getTracks().forEach(t=>t.stop())
 try{if(c.ws?.readyState===1)c.ws.send('end')}catch{}
 c.ws?.close()
 if(c.ctx&&c.ctx.state!=='closed')c.ctx.close().catch(()=>{})
}
function inCall(on){
 for(const id of ['contact','sample','faq'])$(id).hidden=on
 document.querySelector('footer').hidden=on
 document.querySelector('.toplink').hidden=on
}
function finish(reason){
 if(!call)return
 const c=call;call=null;cleanup(c);inCall(false)
 $('agree').checked=false;$('start').disabled=true
 $('state').textContent='マイクはオフです';$('controls').hidden=$('resume').hidden=true
 $('clock').textContent=''
 $('after').hidden=!lines.length
 if(!lines.length){$('setup').hidden=false;$('active').hidden=true}
 note(failure[reason]||failure.offline)
 if(!lines.length&&reason!=='end'&&!document.hidden)$('message').scrollIntoView({block:'nearest'})
}
function reset(){
 finish('end');lines=[];$('log').replaceChildren();$('agree').checked=false;$('start').disabled=true
 $('setup').hidden=false;$('active').hidden=true;note('')
}
function clear(){
 reset();drafts.clear();requests.clear();choose(items[0].key);pickVoice(document.querySelector('[data-voice=yumi]'))
}
function play(c,buf){
 const pcm=new Int16Array(buf),ctx=c.ctx
 const b=ctx.createBuffer(1,pcm.length,24000),data=b.getChannelData(0)
 for(let j=0;j<pcm.length;j++)data[j]=pcm[j]/32768
 const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination)
 const next=Math.max(c.playAt,ctx.currentTime+.018)
 if(next-ctx.currentTime>3.5)return finish('network')
 s.start(next);c.playAt=next+b.duration
}
function clock(c){
 const left=Math.max(0,Math.ceil((c.until-Date.now())/1000))
 $('clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 if(!left)return finish('limit')
 if(c.ctx.currentTime>=c.playAt&&c.ready)$('state').textContent=c.muted?'マイクはオフです':'お聞きしています'
}
async function start(){
 if(call||!$('agree').checked)return
 $('edit').open=false
 inCall(true)
 const c=call={muted:false,ready:false,playAt:0}
 $('setup').hidden=$('after').hidden=$('resume').hidden=true;$('controls').hidden=$('active').hidden=false
 $('calling').textContent=current.name+'のAI受付・'+names[voice];$('avatar').src='../'+voice+'.webp';window.scrollTo(0,0)

 $('mute').disabled=true;$('mute').textContent='マイクを切る';$('clock').textContent='';$('state').textContent='マイクを確認中';note('')
 let step='audio'
 c.connect=setTimeout(()=>{if(call===c)finish('error')},40000)
 try{
  const ctx=c.ctx=new AudioContext({latencyHint:'interactive'})
  const unlocked=ctx.resume().catch(()=>{})
  const check=fetch('https://'+host+'/status',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(6000)}).then(r=>r.json()).then(r=>r.status).catch(()=>'offline')
  const prime=ctx.createBufferSource();prime.buffer=ctx.createBuffer(1,128,ctx.sampleRate);prime.connect(ctx.destination);prime.start()
  if(ctx.sampleRate<24000||!ctx.audioWorklet)throw Error()
  $('state').textContent='空き状況を確認中'
  const status=await check
  if(c!==call)return
  if(status!=='available')return finish(status)
  step='mic';$('state').textContent='マイクを確認中'
  c.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})
  if(c!==call){cleanup(c);return}
  const track=c.stream.getAudioTracks()[0];track.onended=()=>{if(call===c)finish('mic')}
  step='audio'
  await Promise.all([unlocked,ctx.audioWorklet.addModule('../gpt/mic.js')])
  if(c!==call)return
  if(ctx.state!=='running')await ctx.resume()
  if(c!==call)return
  if(ctx.state!=='running')throw Error()
  ctx.onstatechange=()=>{if(c===call)$('resume').hidden=ctx.state==='running'}
  c.mic=new AudioWorkletNode(ctx,'voice-mic')
  c.input=ctx.createMediaStreamSource(c.stream);c.input.connect(c.mic);c.mic.connect(ctx.destination)
  c.mic.port.onmessage=({data})=>{
   if(c!==call||!c.ready||c.ws.readyState!==1)return
   if(c.ws.bufferedAmount>96000)return finish('network')
   c.ws.send(c.muted?new ArrayBuffer(1920):data)
  }
  step='network';$('state').textContent='受付に接続中'
  c.until=Date.now()+298000
  const ws=c.ws=new WebSocket('wss://'+host+'/call/demo/'+(keys[current.key]||current.key)+'/'+voice,'chiero-voice-consent-v1')
  ws.binaryType='arraybuffer'
  ws.onmessage=({data})=>{
   if(c!==call)return
   if(data instanceof ArrayBuffer){play(c,data);return}
   if(data==='ready'){
    clearTimeout(c.connect);c.ready=true;$('mute').disabled=false
    c.tick=setInterval(()=>clock(c),250);clock(c);return
   }
   if(data==='idle-warning')return note('このまま会話がないと約15秒後に通話を終了します。')
   if(data.startsWith('{')){try{caption(JSON.parse(data))}catch{finish('network')}return}
   finish(data)
  }
  ws.onclose=ws.onerror=()=>{if(c===call)finish('network')}
 }catch{if(c===call)finish(step);else cleanup(c)}
}
$('agree').onchange=()=>{$('start').disabled=!$('agree').checked}
$('start').onclick=async()=>{
 if(call||!$('agree').checked)return
 // Unlock iOS audio in this very tap. Do not await a network request first.
 await start()
}
$('end').onclick=()=>finish('end');$('reset').onclick=()=>{reset();industry.focus();window.scrollTo(0,0)}
$('resume').onclick=()=>call?.ctx.resume()
$('mute').onclick=()=>{
 const c=call;if(!c?.ready)return
 c.muted=!c.muted;c.stream.getAudioTracks()[0].enabled=!c.muted
 $('mute').textContent=c.muted?'マイクを入れる':'マイクを切る'
}
$('clear').onclick=()=>{clear();window.scrollTo(0,0)}
$('inquiry').addEventListener('focus',()=>finish('end'))

document.addEventListener('visibilitychange',()=>{if(document.hidden)finish('end')})
document.addEventListener('click',e=>{if(e.target.closest('a'))finish('end')},true)
window.addEventListener('pagehide',clear)
window.addEventListener('pageshow',()=>{if(!call){$('agree').checked=false;$('start').disabled=true}})
choose(location.hash.slice(1));industry.disabled=false;$('agree').disabled=false
