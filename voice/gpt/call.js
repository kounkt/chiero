import {desks,turn,fresh} from '../live/desk.js?v=1220talk'
const $=id=>document.getElementById(id),host='chiero-voice-live.nkt1214.workers.dev'
const names={chiero:'チエロくん',yumi:'ゆみ'}
const failure={today:'現在は利用が多いため、同じ回線からの通話は直近24時間に2回までです。',busy:'ただいま通話中です。少し待ってからもう一度お試しください。',full:'現在、音声の受付は利用枠に達しました。',offline:'ただいま音声通話を利用できません。',network:'接続が途切れました。',error:'通話を開始できませんでした。',mic:'マイクを使えません。ブラウザの設定でマイクを許可してください。',audio:'音声を再生できません。端末内の受付でもご相談いただけます。',idle:'会話が45秒間途切れたため、通話を終了しました。',limit:'5分間の通話を終了しました。',end:'通話を終了しました。'}
let voice='chiero',call=null,topic='other',edited=false,lines=[]
const note=text=>{$('message').textContent=text}
function draft(){
 const heard=lines.filter(l=>l.role==='user').map(l=>l.text.trim()).filter(t=>t.length>1)
 const label=desks[topic][0]
 if(!edited)$('draft').value='株式会社CHIERO ご担当者様\n\n'+(topic==='other'?'AI受付を利用し、ご連絡しました。':label+'について相談したく、ご連絡しました。')+(heard.length?'\n\n【AI受付でお話しした内容】\n'+heard.join('\n').slice(0,760):'')+'\n\n'+(['support','press','belief','company'].includes(topic)?'担当の方からメールでご回答いただけますか。':'対応できる内容と、お見積もりに必要な情報をメールで教えていただけますか。')+'\nよろしくお願いいたします。'
}
function route(){
 const state=fresh()
 for(const l of lines.filter(l=>l.role==='user').slice(-5))topic=turn(state,l.text,names[voice]).key
 const [title,path,text]=desks[topic]
 $('topic').textContent=title;$('link').href=path;$('link').textContent=text+' ↗'
 draft()
}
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
 if(role==='user')route()
 $('state').textContent=role==='user'?'お聞きしています':names[voice]+'が応答中'
 note('')
}
function cleanup(c){
 clearTimeout(c.connect);clearInterval(c.tick)
 if(c.mic){c.mic.port.onmessage=null;c.mic.disconnect()}
 c.stream?.getTracks().forEach(t=>t.stop())
 if(c.ws?.readyState===1)c.ws.send('end')
 c.ws?.close()
 if(c.ctx&&c.ctx.state!=='closed')c.ctx.close().catch(()=>{})
}
function finish(reason){
 if(!call)return
 const c=call;call=null;cleanup(c)
 $('agree').checked=false;$('start').disabled=true
 $('state').textContent='マイクはオフです';$('controls').hidden=$('resume').hidden=true;$('reset').hidden=false
 $('clock').textContent='';note(failure[reason]||failure.offline)
 if(!lines.length){showForm();note(failure[reason]||failure.offline)}
}
function showForm(){
 document.body.classList.remove('session')
 $('before').hidden=false;$('active').hidden=true
 document.querySelectorAll('[data-voice]').forEach(b=>b.disabled=false)
 $('feedback').textContent='';$('edit').open=false
}
function reset(){
 finish('end');lines=[];edited=false;topic='other';$('log').replaceChildren();$('agree').checked=false;$('start').disabled=true
 route();showForm();note('')
}
function play(c,buf){
 const pcm=new Int16Array(buf),ctx=c.ctx
 const b=ctx.createBuffer(1,pcm.length,24000),data=b.getChannelData(0)
 for(let j=0;j<pcm.length;j++)data[j]=pcm[j]/32768
 const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination)
 const next=Math.max(c.playAt,ctx.currentTime+.018)
 if(next-ctx.currentTime>2.5)return finish('network')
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
 const c=call={muted:false,ready:false,playAt:0}
 $('before').hidden=$('reset').hidden=$('resume').hidden=true;$('controls').hidden=$('active').hidden=false
 document.body.classList.add('session')
 document.querySelectorAll('[data-voice]').forEach(b=>b.disabled=true)
 $('mute').disabled=true;$('mute').textContent='マイクを切る';$('clock').textContent='';$('state').textContent='マイクを確認中';note('')
 let step='audio'
 c.connect=setTimeout(()=>finish('error'),40000)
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
  await Promise.all([unlocked,ctx.audioWorklet.addModule('mic.js')])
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
  const ws=c.ws=new WebSocket('wss://'+host+'/call/'+voice,'chiero-voice-consent-v1')
  ws.binaryType='arraybuffer'
  ws.onmessage=({data})=>{
   if(c!==call)return
   if(data instanceof ArrayBuffer){play(c,data);return}
   if(data==='ready'){
    clearTimeout(c.connect);c.ready=true;$('mute').disabled=false
    c.tick=setInterval(()=>clock(c),250);clock(c);return
   }
   if(data==='idle-warning')return note('このまま会話がないと約15秒後に通話を終了します。')
   if(data.startsWith('{')){caption(JSON.parse(data));return}
   finish(data)
  }
  ws.onclose=ws.onerror=()=>{if(c===call)finish('network')}
 }catch{if(c===call)finish(step)}
}
$('agree').onchange=()=>{$('start').disabled=!$('agree').checked}
$('start').onclick=async()=>{
 if(call||!$('agree').checked)return
 // Unlock iOS audio in this very tap. Do not await a network request first.
 await start()
}
$('end').onclick=()=>finish('end');$('reset').onclick=reset
$('resume').onclick=()=>call?.ctx.resume()
$('mute').onclick=()=>{
 const c=call;if(!c?.ready)return
 c.muted=!c.muted;c.stream.getAudioTracks()[0].enabled=!c.muted
 $('mute').textContent=c.muted?'マイクを入れる':'マイクを切る'
}
document.querySelectorAll('[data-voice]').forEach(btn=>btn.onclick=()=>{
 if(call)return
 voice=btn.dataset.voice;document.querySelectorAll('[data-voice]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)))
})
$('draft').oninput=()=>edited=true
$('mail').onclick=()=>{
 finish('end')
 location.href='mailto:'+(topic==='press'?'press':'info')+'@chiero.jp?subject='+encodeURIComponent('AI受付からの相談　'+desks[topic][0])+'&body='+encodeURIComponent($('draft').value.replace(/\n/g,'\r\n'))
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);$('feedback').textContent='コピーしました。'}
 catch{$('feedback').textContent='コピーできませんでした。文字を選択してコピーしてください。'}
}
$('copy').onclick=()=>copy($('draft').value)
$('share').onclick=async()=>{
 const url=$('link').href
 if(navigator.share){try{await navigator.share({title:desks[topic][0],url});return}catch(e){if(e.name==='AbortError')return}}
 await copy(url)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)finish('end')})
document.addEventListener('click',e=>{if(e.target.closest('a'))finish('end')},true)
window.addEventListener('pagehide',reset)
reset()

if(window.self!==window.top){
 document.documentElement.classList.add('embedded')
 document.querySelectorAll('a:not([target])').forEach(a=>a.target='_top')
 window.addEventListener('chiero:end',reset)
 window.addEventListener('keydown',e=>{if(e.key==='Escape')parent.postMessage('voice-exit',location.origin)})
}
if(location.hash==='#yumi')document.querySelector('[data-voice="yumi"]').click()
