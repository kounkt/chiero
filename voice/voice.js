"use strict";const lines={
"hours":"今のホームページは残したいんですね。お知らせの文章を用意すれば足りますか？　それとも、掲載作業まで相談したいですか？",
"copy":"では、ホームページとインスタグラム、それぞれに載せるお知らせの文案を依頼に入れますね。掲載はお店の方が担当します。",
"post":"両方への掲載もご希望ですね。今のホームページの仕組みを確認してから、どこまでお手伝いできるかをお伝えします。",
"video":"動画は、どこからお手伝いしましょうか？　撮影した映像の編集ですか？　それとも、資料から動画を作りたいですか？",
"cut":"撮影済みの映像を編集するご相談ですね。元の映像の長さと、完成後の長さが分かると、見積もりがしやすくなります。",
"slide":"資料から動画を作りたいんですね。どんな人に、何を伝えたいか、分かる範囲でお聞かせください。",
"desk":"お客様がよく尋ねるのは、営業時間ですか？　それとも、予約の方法でしょうか？",
"open":"営業時間のご案内ですね。祝日など、いつもと違う日はどこを見れば分かるかも、一緒に案内できます。",
"book":"予約方法のご案内ですね。予約できるページをご案内し、変更やキャンセルは担当の方に相談できるようにしましょう。"
}
;
'use strict';
const $=id=>document.getElementById(id);
const people={chiero:'チエロくん',yumi:'ゆみ'};
const topics={
 hours:['今のホームページは残したいです。営業時間が変わるたびに、Instagramとホームページを両方直すのが大変です。','copy','post'],
 video:['初めて会社紹介の動画を作ります。何を用意したらいいですか？','cut','slide'],
 desk:['お店のホームページにも、声で答える受付をつけたいです。','open','book']
};
const options={
 copy:['文章だけお願いしたい',/文章|文案|ぶんしょう|原稿|お知らせ/,'今のホームページを残し、営業時間の変更をホームページとInstagramで案内したいです。両方に載せる文章の作成をお願いします。掲載作業は自分で行います。'],
 post:['掲載まで相談したい',/掲載|けいさい|投稿|更新/,'今のホームページを残し、営業時間の変更をホームページとInstagramで案内したいです。文章の作成から両方への掲載まで相談したいです。今の仕組みで対応できる範囲も教えてください。'],
 cut:['撮影した映像を編集',/撮影|編集|映像|へんしゅう/,'撮影した映像を編集して会社紹介の動画を作りたいです。元の映像と完成後の長さについても相談したいです。'],
 slide:['資料から動画を制作',/資料|しりょう|スライド/,'手元の資料を使って会社紹介の動画を作りたいです。視聴者に合う構成や準備する資料についても相談したいです。'],
 open:['営業時間の案内',/時間|じかん|営業|祝日/,'自社のホームページに、営業時間と祝日などの例外を声と文字で案内する受付を設置したいです。'],
 book:['予約方法の案内',/予約|よやく|キャンセル/,'自社のホームページに、予約方法を声と文字で案内する受付を設置したいです。新規の予約と変更・キャンセルを別の窓口へ案内したいです。']
};
let topic='hours', step=topic, selected='', playing=null, mic=null;
const memo={}, baseNote=$('player').textContent;
const voices=[...document.querySelectorAll('[data-voice]')];
const tabs=[...document.querySelectorAll('[data-topic]')];
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const css=document.querySelector('.orbit');
css.innerHTML='<svg viewBox="0 0 1440 150" preserveAspectRatio="none" fill="none" aria-hidden="true">'+Array.from({length:32},(_,i)=>{
const a=i*2.6,b=145-a;
return '<path d="M0 '+(40+a)+' C 290 '+(-110+a*3)+' 450 '+(224-a*2)+' 720 '+(75+Math.sin(i/8)*19)+' S1100 '+(b-120)+' 1440 '+(32+a)+'" stroke="'+(i<17?'#ef5d67':'#f5bca4')+'" stroke-width=".7" opacity=".48"/>';
}).join('')+'</svg>';
function stop(note=baseNote){
 if(playing){playing.pause();playing=null}
 $('again').textContent='返答を聴く';
 $('player').textContent=note;
 voices.forEach(b=>{b.classList.remove('talk');b.querySelector('.play').textContent='声を聴く';b.setAttribute('aria-label',people[b.dataset.voice]+'の声を聴く')});
}
function cancelMic(){
 if(mic){const old=mic;mic=null;old.abort()}
 $('listen').textContent='同意して録音を始める';
}
function play(name){
 cancelMic();stop();selected=name;
 const audio=new Audio(name+'-'+step+'.mp3');playing=audio;
 const b=voices.find(v=>v.dataset.voice===name);
 $('again').textContent='再生を止める';b.classList.add('talk');b.querySelector('.play').textContent='停止';b.setAttribute('aria-label',people[name]+'の声を停止');
 $('who').textContent=people[name];$('player').textContent=people[name]+'の声を再生中';
 audio.onended=()=>{if(playing===audio)stop()};
 audio.onerror=()=>{if(playing===audio)stop('再生できませんでした。下の文字でもお試しいただけます。')};
 audio.play().catch(audio.onerror);
}
voices.forEach(b=>b.onclick=()=>playing&&selected===b.dataset.voice?stop():play(b.dataset.voice));
function render(id){
 stop();cancelMic();step=id;
 const final=!!options[id];
 $('who').textContent=people[selected]||'AI受付';
 $('query').textContent=topics[topic][0]+(final?'　→ '+options[id][0]:'');
 $('reply').textContent=lines[id];
 $('mic').open=false;$('heard').textContent='';$('message').textContent='';
 $('audioIn').hidden=final||!SR;$('finish').hidden=!final;
 $('choices').replaceChildren();
 tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===topic)));
 if(final){
 $('draft').value=memo[id]??(options[id][2]+'\n\n作業範囲と費用、納期の目安を教えてください。');
 }else topics[topic].slice(1).forEach(k=>{
 const b=document.createElement('button');b.textContent=options[k][0];b.onclick=()=>choose(k);$('choices').append(b);
 });
}
function choose(k){
 const speak=!!selected;
 render(k);$('back').focus({preventScroll:true});
 if(speak)play(selected);
 document.querySelector('.answer').scrollIntoView({block:'nearest'});
}
tabs.forEach(b=>b.onclick=()=>{topic=b.dataset.topic;render(topic)});
$('back').onclick=()=>{render(topic);$('choices').firstChild.focus()};
$('again').onclick=()=>playing?stop():play(selected||'chiero');
$('draft').oninput=()=>{memo[step]=$('draft').value;$('message').textContent=''};
function draft(){
 const s=$('draft').value.trim();
 if(!s){$('message').textContent='下書きにご希望を入力してください。';$('draft').focus()}
 return s;
}
$('copy').onclick=async()=>{
 const s=draft();if(!s)return;
 try{await navigator.clipboard.writeText(s);$('message').textContent='コピーしました。'}
 catch{$('draft').select();$('message').textContent='選択した文章をコピーしてください。'}
};
$('mail').onclick=()=>{
 const s=draft();if(!s)return;
 const subject={desk:'音声受付の導入相談',hours:'営業時間のお知らせの相談',video:'動画制作の相談'}[topic];
 location.href='mailto:info@chiero.jp?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(s.replace(/\n/g,'\r\n'));
};
$('mic').ontoggle=()=>{if(!$('mic').open)cancelMic()};
$('listen').onclick=()=>{
 stop();
 if(mic){cancelMic();$('heard').textContent='録音を止めました。';return}
 const failure='音声を確認できませんでした。上のボタンでお選びください。';
 try{
 const r=new SR();mic=r;r.lang='ja-JP';r.continuous=false;r.interimResults=false;
 $('heard').textContent='選択肢を一つお話しください。';$('listen').textContent='録音を止める';
 r.onresult=e=>{
 if(r!==mic)return;
 const phrase=e.results[0][0].transcript;
 const matches=topics[topic].slice(1).filter(k=>options[k][1].test(phrase));
 cancelMic();
 if(matches.length!==1||/しない|違う|いらない|不要|ません|ではなく/.test(phrase)){$('heard').textContent=failure;return}
 choose(matches[0]);
 };
 r.onerror=r.onend=()=>{if(r===mic){mic=null;$('listen').textContent='同意して録音を始める';$('heard').textContent=failure}};
 r.start();
 setTimeout(()=>{if(mic===r){cancelMic();$('heard').textContent=failure}},12500);
 }catch{cancelMic();$('heard').textContent=failure}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();cancelMic()}});
window.addEventListener('pagehide',()=>{stop();cancelMic()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){stop();cancelMic();$('heard').textContent=''}});
render(topic);
