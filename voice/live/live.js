import {pipeline,join} from './stream.js?v=1220talk'
import {useMedia,mediaOutput,route} from './output.js'
import {suggest,clean} from './lead.js'
import {desks,turn,fresh} from './desk.js?v=1220talk'
import {detector} from './vad.js'
const $=id=>document.getElementById(id), meter=document.querySelector('.meter div'), btns=[...document.querySelectorAll('[data-name]')];
let name='チエロくん',worker=null,ctx=null,stream=null,audioInput,source,player,active=false,ready=false,listen=false,micWanted=false,busy=false,gen=0,token=0,idle,timeout,local=fresh(),key='',drafted=false,loaded=false;
let lastAudio=null,batch=null,mediaPlaying=false,opening=null,releaseOpening=null;
const media=mediaOutput($('output'));
function wakeMic(context){
 if(context.state==='running')return Promise.resolve();
 let timer;
 return Promise.race([
  context.resume(),
  new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('audio paused')),3500)})
 ]).finally(()=>clearTimeout(timer))
}
function stopMedia(){
 media.stop();mediaPlaying=false;
 if(releaseOpening){releaseOpening();releaseOpening=null}
}
function startWelcome(){
 const welcome='こんにちは、'+name+'です。音声の準備ができたら、お困りのことをひと言どうぞ。';
 bubble(name,welcome);
 opening=new Promise(resolve=>{releaseOpening=resolve});
 const finish=()=>{
  mediaPlaying=false;$('skip').hidden=true;
  releaseOpening?.();releaseOpening=null;
 };
 mediaPlaying=true;block(true);
 media.play(name==='ゆみ'?'hello-yumi.mp3':'hello-chiero.mp3',{
  started:()=>{$('skip').hidden=false},
  ended:finish,failed:()=>{finish();note('最初の音声を再生できませんでした。返答の音声は字幕と一緒にご案内します。')}
 })
}

const status=s=>$('status').textContent=s;
function note(s){$('message').textContent=s}
function bubble(label,text,mine=false){
 const p=document.createElement('p'),b=document.createElement('b');
 b.textContent=label;p.append(b,document.createTextNode(text));if(mine)p.className='mine';
 const log=$('scroll');log.append(p);if(log.children.length>14)log.firstChild.remove();log.scrollTop=log.scrollHeight;return p;
}
function block(v){busy=v;btns.forEach(b=>b.disabled=v);$('ask').disabled=v;$('skip').hidden=!player&&!mediaPlaying;$('replay').hidden=v||!lastAudio}
function listenOff(){
 clearTimeout(idle);listen=false;
 audioInput?.port.postMessage(false);
 stream?.getTracks().forEach(t=>t.enabled=false);
 meter.style.width='0';
}
let micEpoch=0,resumeTimer;
function closeMic(keep=false){
 ++micEpoch;clearTimeout(resumeTimer);
 listenOff();micWanted=keep&&micWanted;
 if(audioInput){audioInput.port.onmessage=null;audioInput.disconnect();audioInput=null}
 source?.disconnect();source=null;
 stream?.getTracks().forEach(t=>t.stop());stream=null;
 $('mic').textContent=micWanted?'マイクを切る':'マイクを使う';
}
function pauseForReply(){
 // Release the Safari capture route for audible playback. Keep the user's
 // choice to talk until an explicit opt-out, loss of focus or idle timeout.
 closeMic(true);
 if(useMedia&&ctx){route('playback');if(ctx.state==='running')ctx.suspend().catch(()=>{})}
}
function restartMic(){
 const session=gen,epoch=++micEpoch;
 clearTimeout(resumeTimer);
 status('次のお話を聞く準備をしています…');
 const allowed=()=>active&&session===gen&&epoch===micEpoch&&micWanted&&!document.hidden&&!busy;
 resumeTimer=setTimeout(async()=>{
  if(!allowed())return;
  try{
   await openMic(epoch);
   if(!allowed())return;
   if(!stream||!stream.active)throw Error('inactive');
   standby()
  }catch{
   if(!allowed())return;
   closeMic();standby();status('「マイクを使う」で会話を再開できます。');
   note('マイクを自動で再開できませんでした。文字でもご相談いただけます。')
  }
 },240)
}
function resetSound(){
 clearTimeout(timeout);listenOff();++token;batch=null;worker?.cancel();stopMedia();$('hear').hidden=true;
 if(player){player.onended=null;try{player.stop()}catch{}player.disconnect();player=null}
 block(false);
}
function standby(){
 if(!active)return;
 clearTimeout(timeout);block(false);
 if(micWanted&&ready&&!document.hidden&&!stream){restartMic();return}
 if(!micWanted||!stream||!audioInput){status(key?'相談先と下書きをご用意しました。':'文字でご相談ください');return}
 if(ctx.state!=='running'){closeMic();status('マイクをもう一度オンにしてください。');return}
 const detect=detector();listen=true;status(key?'マイクがオンです。続けてお話しください。':'お話しください。話し終えるとお答えします。');
 stream.getAudioTracks().forEach(t=>t.enabled=true);
 audioInput.port.onmessage=e=>{
 if(!listen||!active||busy)return;
 const {level,samples}=detect(e.data);meter.style.width=Math.min(100,level*1000)+'%';
 if(samples){
 pauseForReply();
 block(true);status('聞き取っています…');
 const id=++token;worker.postMessage({id,samples},[samples.buffer]);watch(id)
 }
 };
 audioInput.port.postMessage(true);
 clearTimeout(idle);idle=setTimeout(()=>{if(listen){closeMic();standby();note('しばらく音声がなかったためマイクを切りました。もう一度オンにできます。')}},60000);
}
function watch(id){clearTimeout(timeout);timeout=setTimeout(()=>{if(id===token&&active){resetSound();closeMic();note('応答に時間がかかっています。文字での案内に切り替えました。');worker?.terminate();worker=null;ready=false;$('mic').hidden=true;standby()}},22000)}
const edits=new Map()
const closeByKey={
 voice:'自社サイトでの導入方法と、準備するもの、費用や納期の目安を教えていただけますか。',
 ai:'この仕事のどこをAIに任せられるか、導入の流れと費用の目安を教えていただけますか。',
 video:'手持ちの素材でどこまで制作できるか、必要な素材とお見積もり、納期の目安を教えていただけますか。',
 web:'今の環境を生かして改善できる範囲と、作業にかかる費用や日数の目安を教えていただけますか。',
 press:'取材や出演について、対応の可否と、お送りすべき企画資料をお知らせいただけますか。',
 art:'作品を利用する際の条件と、確認に必要な資料を教えていただけますか。',
 support:'状況の確認と、必要な手続きについてご案内をお願いいたします。',
 coaching:'代表に相談できる内容や進め方、費用の目安を教えていただけますか。',
 belief:'御社の考え方に関心があります。どのような形で相談できるか教えていただけますか。',
 company:'サービスの内容と、依頼までの流れを教えていただけますか。',
 other:'担当の方から、対応できる内容と次の手順を教えていただけますか。'
}
function draft(r){
 const notes=r.notes.filter(x=>!/^([はハ]い|よろしく|お願いします|ありがとう|見積もりをお願いします|料金はいくらですか|メールで相談したい)[。？！!?]*$/.test(x)).map(x=>x.replace(/^.*(?:じゃなくて|じゃなく|ではなく|やっぱり)/,'').trim()).filter(Boolean)
 const context=notes.length?'\n\n相談内容\n'+notes.map(t=>'・'+t).join('\n'):''
 const first=r.key==='other'?'公式サイトのAI受付からお問い合わせします。':desks[r.key][0]+'についてご連絡しました。'
 return '株式会社CHIERO '+(r.key==='press'?'広報ご担当者':'ご担当者')+'様\n\n'+first+context+'\n\n'+closeByKey[r.key]+'\nこのメールにご返信いただけると助かります。\nよろしくお願いいたします。'
}
function handoff(r){
 if(!r.done)return
 const target=desks[r.key],to=r.key==='press'?'press@chiero.jp':'info@chiero.jp';
 if(key!==r.key){
  drafted=edits.has(r.key)
  if(drafted)$('letter').value=edits.get(r.key)
  $('edit').open=false
 }
 key=r.key;$('handoff').hidden=false;$('route').textContent=target[0];
 $('direct').href=target[1];$('direct').textContent=target[2]+' ↗';
 $('address').textContent='宛先　'+to;
 if(!drafted)$('letter').value=draft(r)
 $('feedback').textContent=drafted?'編集中の文面を残しています。':'';
 const unrelated=['press','art','support'].includes(key)
 $('gift').hidden=unrelated;$('jump').hidden=unrelated
 if(!unrelated){
 suggest(r.topic)
 $('handoff').append($('gift'))
}
 $('text').blur()
 if($('handoff').getBoundingClientRect().top>innerHeight*.64||$('status').getBoundingClientRect().top<0)$('status').scrollIntoView({block:'start'})
}
async function copyRoute(){
 try{await navigator.clipboard.writeText($('direct').href);$('feedback').textContent='相談先のURLをコピーしました。'}
 catch{$('feedback').textContent=$('direct').href}
}
$('copylink').onclick=copyRoute
$('share').onclick=async()=>{
 const url=$('direct').href
 if(!navigator.share)return copyRoute()
 try{await navigator.share({title:'株式会社CHIERO　'+desks[key][0],url})}
 catch(e){if(e.name!=='AbortError')await copyRoute()}
}
function say(text,initial=false){
 if(!active||!text.trim())return;
 if(initial&&stream&&!useMedia&&!key&&text.startsWith('こんにちは'))listenOff();
 else if(stream||micWanted)pauseForReply();
 resetSound();block(true);note('');
 lastAudio=null;if(!initial){bubble('あなた',text,true);$('text').value=''}
 const id=token;status('お答えを考えています…');
 if(!worker||!ready){
 const r=turn(local,text,name);bubble(name,r.answer);handoff(r);standby();return
 }
 worker.postMessage({id,name,...(initial?{say:text}:{text})});watch(id)
}
function receive(d){
 if(!active||d.id!==token)return;
 if(d.failed){resetSound();closeMic();note('うまく処理できませんでした。文字でご相談ください。');standby();return}
 if('recognized' in d){
 // Restrict sound-alike correction to unambiguous correspondence phrases.
 const text=d.recognized.trim().replace(/(他の|ほかの|別の|違う)解答(?=を|も|で|に|し|[。？！]|$)/g,'$1回答').replace(/(予約|問[い]?合わせ|問合せ|メール|メッセージ|ライン|LINE)(の|への|に対する)変身(?=が|を|に|で|は|し|[。？！]|$)/g,'$1$2返信');
 if(!text){
  if(!key)handoff({key:'other',done:true,notes:[],topic:'ai'});
  say('すみません、もう一度お話しいただけますか。',true);return
 }
 if(/^(終了|会話を終わります|通話を終了|終わりにします|通話を終了して)[。！!？?]*$/.test(text)){end();return}
 say(text);return
 }
 if(d.part){
  const {info,index,total,text}=d.part;
  if(!index){
   batch={caption:bubble(name,text),total,parts:[],index:0,playing:false,reply:!!info};
   if(info)handoff(info);
   status('返答を読み上げます…');watch(token);
  }else if(batch){
   batch.caption.lastChild.appendData(text);
   const log=$('scroll');log.scrollTop=log.scrollHeight;
  }
  return
 }
 if(!d.audio||!ctx||!batch)return;
 try{
  if(d.index!==batch.parts.length||!d.audio.length)throw Error('audio')
  const data=ctx.createBuffer(1,d.audio.length,d.sampleRate);data.copyToChannel(d.audio,0);
  batch.parts.push(data)
  if(batch.reply&&batch.parts.length===batch.total){
   lastAudio={data:join(ctx,batch.parts),name};
   if(batch.failed){recoverPlayback(token);return}
   if(batch.playing&&useMedia&&mediaPlaying){$('hear').textContent='タップで聴き直す';$('hear').hidden=false}
  }
  advance()
 }catch{recoverPlayback(token)}
}
function advance(){
 if(!batch||batch.playing)return
 if(batch.index===batch.total){batch=null;standby();return}
 const part=batch.parts[batch.index]
 if(!part){status('続きの音声を準備しています…');watch(token);return}
 clearTimeout(timeout);batch.index++;batch.playing=true;
 playVoice(part,name)
}
function played(){
 $('skip').hidden=true
 if(!batch){standby();return}
 batch.playing=false;advance()
}
function recoverPlayback(id){
 if(id!==token||!active)return;
 if(batch?.reply&&batch.parts.length<batch.total){
  batch.failed=true;mediaPlaying=false;$('skip').hidden=true;
  status('聞き直せるように音声を準備しています…');watch(id);return
 }
 resetSound();closeMic();standby();
 if(lastAudio){
  $('replay').hidden=true;$('hear').hidden=false;
  $('hear').textContent='音声を再生する';status('音声の再生が止まりました。');
  note('「音声を再生する」を押すと、字幕と同じ内容を聴けます。')
 }else note('音声を再生できませんでした。字幕でご確認ください。')
}
async function playVoice(data,speaker,manual=false){
 const id=token;
 if(useMedia){
  mediaPlaying=true;block(true);
  $('skip').hidden=true;status('音声を準備しています…');
  media.play(data,{
   started:()=>{
    if(id!==token)return;
    status(speaker+'がお話ししています');$('skip').hidden=false;
    if(lastAudio&&!manual){$('hear').textContent='タップで聴き直す';$('hear').hidden=false}
   },
   ended:()=>{if(id===token){mediaPlaying=false;$('hear').hidden=true;played()}},
   failed:()=>{if(id===token){$('hear').textContent='音声を再生する';recoverPlayback(id)}}
  });
  return
 }

 block(true);
 try{
  // The audio output can be suspended while the microphone is closing.
  if(ctx.state!=='running'){
   timeout=setTimeout(()=>recoverPlayback(id),3000);
   await ctx.resume();
   if(!active||id!==token)return;
   clearTimeout(timeout);
   if(ctx.state!=='running')throw Error('suspended')
  }
  const node=ctx.createBufferSource();player=node;node.buffer=data;node.connect(ctx.destination);
  node.onended=()=>{
   if(id!==token)return;
   clearTimeout(timeout);node.disconnect();player=null;
   $('skip').hidden=true;
   setTimeout(()=>{if(token===id)played()},batch&&batch.index<batch.total?110:300)
  };
  const before=ctx.currentTime;
  node.start();status('音声を準備しています…');$('skip').hidden=false;
  setTimeout(()=>{if(id===token&&player===node&&ctx.currentTime>before)status(speaker+'がお話ししています')},140);
  timeout=setTimeout(()=>recoverPlayback(id),Math.ceil(data.duration*1000)+3500);
 }catch{recoverPlayback(id)}
}
$('hear').onclick=()=>{
 if(!lastAudio||!active)return;
 pauseForReply();resetSound();note('');playVoice(lastAudio.data,lastAudio.name,true)
};
$('replay').onclick=()=>{
 if(!lastAudio||!active||busy)return;
 pauseForReply();resetSound();note('');playVoice(lastAudio.data,lastAudio.name)
};
async function openMic(epoch=micEpoch){
 const id=gen;if(!active||!ready)return;
 if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode)throw Error('support');
 route('auto');
 if(!ctx)ctx=new AudioContext();
 await wakeMic(ctx);
 if(id!==gen||epoch!==micEpoch||!active||!micWanted||document.hidden)return;
 if(!loaded){await ctx.audioWorklet.addModule('./mic.js');if(id!==gen||epoch!==micEpoch)return;loaded=true}
 if(id!==gen||epoch!==micEpoch||!active||!micWanted||document.hidden)return;
 const s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
 if(!active||id!==gen||epoch!==micEpoch||!micWanted||document.hidden){s.getTracks().forEach(t=>t.stop());return}
 stream=s;stream.getAudioTracks().forEach(t=>t.enabled=false);
 source=ctx.createMediaStreamSource(s);audioInput=new AudioWorkletNode(ctx,'voice-input',{numberOfOutputs:1,outputChannelCount:[1]});
 source.connect(audioInput);audioInput.connect(ctx.destination);$('mic').textContent='マイクを切る';
}
async function begin(audio){
 if(active)return;
 active=true;const id=++gen;$('mic').disabled=false;micWanted=audio;note('');local=fresh();
 $('intro').hidden=true;$('session').hidden=false;document.querySelector('.studio').classList.add('active');
 if(!audio){
 $('composer').hidden=false;$('mic').hidden=true;
 bubble(name,'こんにちは。'+name+'です。お困りのことをひと言どうぞ。')
 standby();$('text').focus();return
 }
 status('この端末で使うモデルを準備しています…');$('end').focus({preventScroll:true});
 if(useMedia)startWelcome();
 if(audio){try{ctx=new AudioContext();await wakeMic(ctx)}catch{if(id===gen){micWanted=false;ctx?.close().catch(()=>{});ctx=null}}}
 if(!active||id!==gen)return;
 const fallback=()=>{
 if(!active||id!==gen)return;
 clearTimeout(timeout);resetSound();closeMic();worker?.terminate();worker=null;ready=false;$('mic').hidden=true;$('composer').hidden=false;
 note('この端末では音声の準備ができませんでした。文字での簡易案内をお使いください。');standby();
 };
 try{
 worker=pipeline();worker.onerror=fallback;
 timeout=setTimeout(fallback,120000);
 worker.onmessage=async({data:d})=>{
 if(id!==gen||!active)return;
 if(d.progress){meter.style.width=Math.min(100,d.progress/831514.46)+'%';status('端末内で準備中　'+Math.round(d.progress/1000000)+' / 83 MB');return}
 if(d.failed==='load'){fallback();return}
 if(d.ready){
 clearTimeout(timeout);
 if(opening){await opening;if(!active||id!==gen)return;opening=null}
 ready=true;
 if(micWanted){status('マイクの使用を許可してください');try{await openMic()}catch{if(id!==gen)return;closeMic();note('マイクを使えないため、文字でご相談ください。')}}
 if(id!==gen||!active)return;
 $('composer').hidden=false;$('mic').hidden=false;$('mic').textContent=stream?'マイクを切る':'マイクを使う';
 if(!stream)$('text').focus({preventScroll:true});
 if(useMedia)standby();
 else say('こんにちは、'+name+'です。お困りのことをひと言どうぞ。',true);
 if(audio&&!stream)note('マイクが使えない場合は文字でお話しください。');return
 }
 receive(d)
 };
 worker.postMessage({boot:true})
 }catch{fallback()}
}
function end(){
 active=false;gen++;lastAudio=null;resetSound();closeMic();opening=null;route('auto');
 worker?.terminate();worker=null;if(ctx){ctx.close().catch(()=>{});ctx=null}
 $('gift').hidden=false;document.querySelector('.guide').before($('gift'));clean();$('direct').href='/contact/';$('route').textContent='総合お問い合わせ';$('direct').textContent='詳しい案内を見る';$('address').textContent='';
 edits.clear();key='';drafted=ready=loaded=false;local=fresh();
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
 if(busy){micWanted=true;$('mic').textContent='マイクを切る';return}
 const id=gen,epoch=++micEpoch;micWanted=true;$('mic').disabled=true;
 try{await openMic(epoch)}catch{if(id!==gen||epoch!==micEpoch)return;closeMic();note('マイクの許可と端末の設定をご確認ください。')}
 finally{if(gen===id){$('mic').disabled=false;if(active&&!busy)standby()}}
};
$('skip').onclick=()=>{if(opening&&!ready){stopMedia();$('skip').hidden=true;return}resetSound();standby()};
$('text').oninput=()=>{if(micWanted&&$('text').value){closeMic();if(!busy)standby()}};
$('ask').onclick=()=>{if(!busy&&$('text').value.trim())say($('text').value.trim())};
$('text').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229)$('ask').click()};
$('gift').addEventListener('focusin',()=>{if(micWanted){closeMic();if(!busy)standby()}});
$('letter').oninput=()=>{drafted=true;edits.set(key,$('letter').value);$('feedback').textContent=''};
$('edit').addEventListener('toggle',()=>{if($('edit').open&&micWanted){closeMic();if(!busy)standby()}});
function letter(){const s=$('letter').value.trim();if(!s){$('edit').open=true;$('feedback').textContent='送る内容を入力してください。';}return s}
$('email').onclick=()=>{const s=letter();if(!s)return;closeMic();if(!busy)standby();location.href='mailto:'+(key==='press'?'press':'info')+'@chiero.jp?subject='+encodeURIComponent('AI受付からの相談　'+desks[key][0])+'&body='+encodeURIComponent(s.replace(/\n/g,'\r\n'))};
$('copy').onclick=async()=>{const s=letter();if(!s)return;try{await navigator.clipboard.writeText(s);$('feedback').textContent='コピーしました。'}catch{$('edit').open=true;$('letter').select();$('feedback').textContent='選択した文章をコピーしてください。'}};
$('clear').onclick=async()=>{if(active){$('cleared').textContent='会話を終了してからお試しください。';return}
 try{await caches.delete('chiero-voice-models-1');$('cleared').textContent='この受付が管理するモデルの保存領域を消去しました。'}catch{$('cleared').textContent='ブラウザのサイトデータ設定から削除してください。'}};
window.addEventListener('pagehide',end);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){stopMedia();closeMic();route('auto');if(ready){resetSound();standby();note('画面が切り替わったため、マイクを切りました。')}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active)end()});

if(location.hash==='#text-yumi'){document.querySelector('[data-name="ゆみ"]').click();begin(false)}
