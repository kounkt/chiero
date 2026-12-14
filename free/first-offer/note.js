'use strict';
const $=id=>document.getElementById(id);
const val=id=>$(id).value.trim();
const form=document.querySelector('form');
const samples=[
 ['動画を短くしたいんだけど','話の流れを残して、重複を見つける','どの話を削るか','大事な話は残して、自分で短くしたい','self','動画を1本見て、削れる箇所を理由と時刻つきで3つ書き出す'],
 ['パン教室の案内、見てくれる？','初めて読む人が迷うところを見つける','写真の選び方','初めての人も参加できると一目で伝えたい','both','案内の冒頭を読み、初心者向けだと伝わる見出しを一つ決める'],
 ['新しい仕事を引き受けるか、ちょっと相談したい','話を聞いて、迷いを短い言葉にまとめる','今の仕事と両立できるか','返事をする前に、先方に何を確認すればいいか整理したい','done','お話を聞いて、先方に聞きたいことを3つに絞ったメールの下書きを作る']
];
const hints={
 self:['相手が自分で試せるように、どこを見ればいいか伝えましょう。','削れる箇所を理由と時刻つきで3つ書き出す'],
 both:['一緒に決めることを、一つだけ選びましょう。','一緒に動画を見て、残す場面を3つ選ぶ'],
 done:['何を仕上げて渡すのか、数や長さを決めましょう。','動画1本を60秒以内に編集して渡す']
};
const tabs=[...document.querySelectorAll('.tabs button')];
tabs.forEach((b,i)=>b.onclick=()=>{
 tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
 $('gift').textContent=i?hints.done[1]:'削れる箇所を時刻つきで3つ書き出す';
 draw(i);
});
function draw(i){
 const c=document.querySelector('canvas'),w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio,2);
 c.width=w*d;c.height=h*d;
 const g=c.getContext('2d');g.scale(d,d);
 const step=w<330?4:5;
 for(let x=0;x<w;x+=step){
  let t=x/w;
  for(let j=-11;j<=11;j++){
   let y=h*(.5+.18*Math.sin(t*9+i*2+j*.16)+.09*Math.cos(14*t-j*.065)+j*.022*Math.sin(6*t+.2+i));
   g.fillStyle='rgba(255,255,255,'+(.78-.05*Math.abs(j))+')';
   g.beginPath();g.arc(x,y,.85,0,7);g.fill();
  }
 }
 g.fillStyle='#ff3f2b';g.beginPath();g.arc(w*(i?.31:.72),h*(i?.27:.61),8,0,7);g.fill();
}
new ResizeObserver(()=>draw(Number(tabs[1].getAttribute('aria-pressed')==='true'))).observe(document.querySelector('canvas'));
const statusText=$('status');
function reveal(id){
 $(id).hidden=false;
 const title=$(id).querySelector('h3');
 title.focus({preventScroll:true});
 title.scrollIntoView({block:'start'});
}
function hideOffer(){
 $('result').hidden=true;
 $('proposal').value='';
}
function modeChange(){
 const hint=hints[val('mode')];
 $('strength').textContent='あなたが得意なこと　「'+val('skill')+'」';
 $('give').value=''; $('terms').value='';
 $('scope').hidden=!hint;
 $('waiting').hidden=!!hint;
 $('give').placeholder=hint?hint[1]:'';
 $('hint').textContent=hint?hint[0]:'';
 hideOffer();
}
function reset(){
 form.reset();$('question').hidden=true;modeChange();statusText.textContent='';
 form.querySelectorAll('input,textarea').forEach(e=>e.setCustomValidity(''));
}
reset();
$('mode').onchange=modeChange;
function clean(s){return s.replace(/^[「『]|[」』。]+$/gu,'')||s}
function question(){
 const ask=clean(val('ask')),point=clean(val('point'));
 return '「'+ask+'」というお話、もう少し聞かせてください。今いちばん迷っているのは「'+point+'」というところですか？ 別のことでも大丈夫です。どうなったら助かりますか？';
}
function offer(){
 const style={self:'次からご自身で進められるように、まずはこちらをお渡しするのはいかがでしょうか。',both:'まずは一緒に、次のことから始めませんか？',done:'まずは次の作業を私が引き受けるのはいかがでしょうか。'}[val('mode')];
 const terms=val('terms')?'条件のご提案は「'+clean(val('terms'))+'」です。':'料金と日程は、始める前にご相談させてください。';
 return '「'+clean(val('reply'))+'」というご希望で合っていますか？\n\n'+style+'\n・'+clean(val('give'))+'\n\n'+terms+'\n思っていたことと違うところがあれば、教えてください。';
}
function valid(ids){
 for(const id of ids){
  const el=$(id);
  el.setCustomValidity(val(id)?'':'ここに言葉を入力してください。');
  if(!el.reportValidity())return false;
 }
 return true;
}
form.noValidate=true;
form.addEventListener('input',e=>{
 const el=e.target;el.setCustomValidity('');statusText.textContent='';
 if(el.id==='reply'){ $('mode').value='unknown';modeChange(); }
 if(el.id==='skill')$('strength').textContent='あなたが得意なこと　「'+val('skill')+'」';
 if((el.id==='ask'||el.id==='point')&&!$('question').hidden){
  $('q').value='';$('reply').value='';$('mode').value='unknown';
  modeChange();
  $('question').hidden=true;
 }
 if(el.id!=='proposal'&&el.id!=='q'&&el.id!=='skill')hideOffer();
});
form.addEventListener('submit',e=>{
 e.preventDefault();
 if(!valid(['ask','skill','point']))return;
 const first=e.submitter?.closest('#first')||$('question').hidden;
 if(first){
  if($('question').hidden)$('q').value=question();
  reveal('question');return;
 }
 if(val('mode')==='unknown'||!valid(['ask','skill','point','q','reply','give']))return;
 if($('result').hidden)$('proposal').value=offer();
 reveal('result');
});
const hasData=()=>['ask','skill','point','q','reply','give','terms','proposal'].some(val);
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{
 if(hasData()&&!confirm('今の入力を消して例に切り替えますか？'))return;
 reset();
 const values=samples[Number(b.dataset.n)];
 ['ask','skill','point','reply','mode','give'].forEach((id,j)=>{
  $(id).value=values[j];if(id==='mode')modeChange();
 });
 $('q').value=question();
 $('question').hidden=false;
 $('proposal').value=offer();
 $('result').hidden=false;
 $('ask').focus();
 statusText.textContent='架空の例を入れました。';
});
$('clear').onclick=()=>{
 if(hasData()&&!confirm('入力した内容をすべて消しますか？'))return;
 reset();$('ask').focus();
};
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
 const el=$(b.dataset.copy);
 if(!val(el.id)){el.focus();return;}
 try{
  await navigator.clipboard.writeText(el.value);
  const original=b.dataset.label||(b.dataset.label=b.textContent);b.textContent='コピーしました';
  setTimeout(()=>b.textContent=original,2000);
 }catch{el.select();b.textContent='選択した文を手動でコピーしてください';}
});
$('save').onclick=()=>{
 if(!hasData()){statusText.textContent='先に相談の内容を書いてください。';return;}
 const lines=['仕事づくりのノート'];
 form.querySelectorAll('input,textarea,select').forEach(el=>{
  if(el.closest('[hidden]')||!val(el.id))return;
  lines.push(el.labels[0].textContent+'\n'+(el.tagName==='SELECT'?el.selectedOptions[0].textContent:val(el.id)));
 });
 const url=URL.createObjectURL(new Blob([lines.join('\n\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='仕事づくりのノート.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
};

for(const id of ['scopeCopy','share']){
 const button=$(id),label=button.textContent;
 button.onclick=async()=>{
  const message=id==='share'?'https://chiero.jp/free/first-offer/':document.querySelector('.follow p').textContent.slice(1,-1);
  try{await navigator.clipboard.writeText(message);button.textContent='コピーしました';setTimeout(()=>button.textContent=label,2000);}
  catch{window.prompt('以下をコピーしてください',message);}
 };
}
