import {desks,turn,fresh} from './desk.js'
import {detector} from './vad.js'
const $=id=>document.getElementById(id), meter=document.querySelector('.meter div'), btns=[...document.querySelectorAll('[data-name]')];
let name='チエロくん',worker=null,ctx=null,stream=null,audioInput,source,player,active=false,ready=false,listen=false,micWanted=false,busy=false,gen=0,token=0,idle,timeout,local=fresh(),key='',drafted=false,loaded=false;
const status=s=>$('status').textContent=s;
function note(s){$('message').textContent=s}
function bubble(label,text,mine=false){
 const p=document.createElement('p'),b=document.createElement('b');
 b.textContent=label;p.append(b,document.createTextNode(text));if(mine)p.className='mine';
 const log=$('scroll');log.append(p);if(log.children.length>14)log.firstChild.remove();log.scrollTop=log.scrollHeight;
}
function block(v){busy=v;btns.forEach(b=>b.disabled=v);$('ask').disabled=v;$('skip').hidden=!v}
function listenOff(){
 clearTimeout(idle);listen=false;
 audioInput?.port.postMessage(false);
 stream?.getTracks().forEach(t=>t.enabled=false);
 meter.style.width='0';
}
function closeMic(){
 listenOff();micWanted=false;
 if(audioInput){audioInput.port.onmessage=null;audioInput.disconnect();audioInput=null}
 source?.disconnect();source=null;
 stream?.getTracks().forEach(t=>t.stop());stream=null;
 $('mic').textContent='マイクを使う';
}
function resetSound(){
 clearTimeout(timeout);listenOff();++token;
 if(player){player.onended=null;try{player.stop()}catch{}player.disconnect();player=null}
 block(false);
}
function standby(){
 if(!active)return;
 clearTimeout(timeout);block(false);
 if(!micWanted||!stream||!audioInput){status('文字でご相談ください');return}
 if(ctx.state!=='running'){closeMic();status('マイクをもう一度オンにしてください。');return}
 const detect=detector();listen=true;status('お話しください。話し終えるとお答えします。');
 stream.getAudioTracks().forEach(t=>t.enabled=true);
 audioInput.port.onmessage=e=>{
 if(!listen||!active||busy)return;
 const {level,samples}=detect(e.data);meter.style.width=Math.min(100,level*1000)+'%';
 if(samples){
 listenOff();block(true);status('聞き取っています…');
 const id=++token;worker.postMessage({id,samples},[samples.buffer]);watch(id)
 }
 };
 audioInput.port.postMessage(true);
 clearTimeout(idle);idle=setTimeout(()=>{if(listen){closeMic();standby();note('しばらく音声がなかったためマイクを切りました。もう一度オンにできます。')}},60000);
}
function watch(id){clearTimeout(timeout);timeout=setTimeout(()=>{if(id===token&&active){resetSound();closeMic();note('応答に時間がかかっています。文字での案内に切り替えました。');worker?.terminate();worker=null;ready=false;$('mic').hidden=true;standby()}},22000)}
function handoff(r){
 if(!r.notes?.length)return;
 const target=desks[r.key],to=r.key==='press'?'press@chiero.jp':'info@chiero.jp';
 if(key!==r.key){drafted=false;$('edit').open=false}
 key=r.key;$('handoff').hidden=false;$('route').textContent=target[0];
 $('direct').href=target[1];$('direct').textContent=target[2]+' ↗';
 $('address').textContent='宛先　'+to;
 if(!drafted)$('letter').value=target[0]+'について相談したいです。\n\n'+r.notes.join('\n')+'\n\n対応できる内容と、次の手順を教えてください。';
 $('feedback').textContent=drafted?'編集中の文面を残しています。':'';
 if(r.done)$('edit').open=true;
}
function say(text,initial=false){
 if(!active||!text.trim())return;
 resetSound();block(true);note('');
 if(!initial){bubble('あなた',text,true);$('text').value=''}
 const id=token;status('お答えを考えています…');
 if(!worker||!ready){
 const r=turn(local,text,name);bubble(name,r.answer);handoff(r);standby();return
 }
 worker.postMessage({id,name,mute:!ctx,...(initial?{say:text}:{text})});watch(id)
}
function receive(d){
 if(!active||d.id!==token)return;
 if(d.failed){resetSound();closeMic();note('うまく処理できませんでした。文字でご相談ください。');standby();return}
 if('recognized' in d){
 const text=d.recognized.trim();
 if(!text){note('聞き取れませんでした。もう一度お話しください。');standby();return}
 if(/^(終了|会話を終わります|通話を終了|終わりにします|通話を終了して)[。！!？?]*$/.test(text)){end();return}
 say(text);return
 }
 if(d.result){bubble(name,d.result.answer);handoff(d.result);return}
 if(d.silent){standby();return}
 if(!d.audio||!ctx){standby();return}
 clearTimeout(timeout);
 try{
 const data=ctx.createBuffer(1,d.audio.length,d.sampleRate);data.copyToChannel(d.audio,0);
 player=ctx.createBufferSource();player.buffer=data;player.connect(ctx.destination);
 const id=token;
 player.onended=()=>{if(id!==token)return;player=null;setTimeout(()=>{if(token===id)standby()},300)};
 player.start();status(name+'がお話ししています');$('skip').textContent='声を止める';
 }catch{closeMic();note('音声を再生できませんでした。文字でお答えします。');standby()}
}
async function openMic(){
 const id=gen;if(!active||!ready)return;
 if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode)throw Error('support');
 if(!ctx)ctx=new AudioContext();
 await ctx.resume();
 if(!loaded){await ctx.audioWorklet.addModule('./mic.js');loaded=true}
 if(id!==gen||!active)return;
 const s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
 if(!active||id!==gen||!micWanted||document.hidden){s.getTracks().forEach(t=>t.stop());return}
 stream=s;stream.getAudioTracks().forEach(t=>t.enabled=false);
 source=ctx.createMediaStreamSource(s);audioInput=new AudioWorkletNode(ctx,'voice-input',{numberOfOutputs:1,outputChannelCount:[1]});
 source.connect(audioInput);audioInput.connect(ctx.destination);$('mic').textContent='マイクを切る';
}
async function begin(audio){
 if(active)return;
 active=true;const id=++gen;micWanted=audio;note('');local=fresh();
 $('intro').hidden=true;$('session').hidden=false;document.querySelector('.studio').classList.add('active');
 status('この端末で使うモデルを準備しています…');$('end').focus({preventScroll:true});
 if(audio){try{ctx=new AudioContext();await ctx.resume()}catch{micWanted=false;ctx=null}}
 if(!active||id!==gen)return;
 const fallback=()=>{
 if(!active||id!==gen)return;
 clearTimeout(timeout);resetSound();closeMic();worker?.terminate();worker=null;ready=false;$('mic').hidden=true;$('composer').hidden=false;
 note('この端末では音声の準備ができませんでした。文字での簡易案内をお使いください。');standby();
 };
 try{
 worker=new Worker('engine.js');worker.onerror=fallback;
 timeout=setTimeout(fallback,120000);
 worker.onmessage=async({data:d})=>{
 if(id!==gen||!active)return;
 if(d.progress){meter.style.width=Math.min(100,d.progress/831514.46)+'%';status('端末内で準備中　'+Math.round(d.progress/1000000)+' / 83 MB');return}
 if(d.failed==='load'){fallback();return}
 if(d.ready){
 clearTimeout(timeout);ready=true;
 if(micWanted){status('マイクの使用を許可してください');try{await openMic()}catch{closeMic();note('マイクを使えないため、文字でご相談ください。')}}
 if(id!==gen||!active)return;
 $('composer').hidden=false;$('mic').hidden=false;$('mic').textContent=stream?'マイクを切る':'マイクを使う';
 if(!stream)$('text').focus({preventScroll:true});
 say('こんにちは。チエロの受付、'+name+'です。今、どんなことでお困りですか？',true);
 if(audio&&!stream)note('マイクが使えない場合は文字でお話しください。');return
 }
 receive(d)
 };
 worker.postMessage({boot:true})
 }catch{fallback()}
}
function end(){
 active=false;gen++;resetSound();closeMic();
 worker?.terminate();worker=null;if(ctx){ctx.close().catch(()=>{});ctx=null}
 key='';drafted=ready=loaded=false;local=fresh();
 for(const i of ['session','handoff','composer','mic','skip'])$(i).hidden=true;
 $('edit').open=false;$('intro').hidden=false;$('scroll').replaceChildren();$('letter').value=$('text').value='';$('feedback').textContent='';
 document.querySelector('.studio').classList.remove('active');note('会話を終了し、履歴を消しました。')
}
btns.forEach(b=>b.onclick=()=>{
 name=b.dataset.name;btns.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 if(active&&ready&&!busy&&ctx)say('ここからは、'+name+'がご案内します。',true)
});
$('call').onclick=()=>begin(true);$('type').onclick=()=>begin(false);$('end').onclick=end;
$('mic').onclick=async()=>{
 if(micWanted){closeMic();if(!busy)standby();return}
 const id=gen;micWanted=true;$('mic').disabled=true;
 try{await openMic()}catch{closeMic();note('マイクの許可と端末の設定をご確認ください。')}
 finally{$('mic').disabled=false;if(active&&gen===id&&!busy)standby()}
};
$('skip').onclick=()=>{resetSound();standby()};
$('text').oninput=()=>{if(listen&&$('text').value){closeMic();standby()}};
$('ask').onclick=()=>{if(!busy&&$('text').value.trim())say($('text').value.trim())};
$('text').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229)$('ask').click()};
$('letter').oninput=()=>{drafted=true;$('feedback').textContent=''};
$('edit').addEventListener('toggle',()=>{if($('edit').open&&micWanted){closeMic();if(!busy)standby()}});
function letter(){const s=$('letter').value.trim();if(!s)$('feedback').textContent='送る内容を入力してください。';return s}
$('email').onclick=()=>{const s=letter();if(!s)return;closeMic();if(!busy)standby();location.href='mailto:'+(key==='press'?'press':'info')+'@chiero.jp?subject='+encodeURIComponent('AI受付からの相談　'+desks[key][0])+'&body='+encodeURIComponent(s.replace(/\n/g,'\r\n'))};
$('copy').onclick=async()=>{const s=letter();if(!s)return;try{await navigator.clipboard.writeText(s);$('feedback').textContent='コピーしました。'}catch{$('letter').select();$('feedback').textContent='選択した文章をコピーしてください。'}};
$('clear').onclick=async()=>{if(active){$('cleared').textContent='会話を終了してからお試しください。';return}
 try{await caches.delete('chiero-voice-models-1');$('cleared').textContent='この受付が管理するモデルの保存領域を消去しました。'}catch{$('cleared').textContent='ブラウザのサイトデータ設定から削除してください。'}};
window.addEventListener('pagehide',end);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){closeMic();if(ready){resetSound();standby();note('画面が切り替わったため、マイクを切りました。')}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active)end()});
