'use strict';
const el = id => document.getElementById(id);
const scenes = [
  {
    name:'お位牌', example:'「四十九日の法要までに、お位牌を用意できますか」',
    hint:'法要の日を伺っていても、お受け取りの希望日は別に確かめます。',
    labels:['受取希望日','文字の準備状況'],
    questions:['いつ頃のお受け取りをご希望でしょうか。','お入れする文字はお決まりでしょうか。'],
    reasons:['法要に向かう前に受け取りたい場合もあります。ご希望の日を伺い、法要の日から推測しません。','文字入れの準備がどこまで進んでいるかを伺います。文字そのものはここでは求めません。'],
    closing:'担当者が文字入れの予定を確認し、お渡しできる時期をご連絡いたします。',
    staff:'在庫と文字入れの予定を照らし、受け渡しの方法を確かめます。法要が迫っているときや文字の食い違いがあるときは、返信を待たず担当者へ。'
  },{
    name:'お仏壇のお引き取りとご供養',example:'「実家の仏壇を引き取ってもらえますか。供養のことも相談したいです」',
    hint:'訪問先は市区町村まで伺い、ご供養については担当者がご希望を確かめます。',
    labels:['市区町村','仏壇の大きさ'],
    questions:['お仏壇のある市区町村を教えていただけますか。','お仏壇のおよその大きさはお分かりでしょうか。'],
    reasons:['ご自宅とお仏壇のある場所が違う場合もあります。訪問できる地域かどうかは市区町村までで確かめます。','運び出し方を考えるための目安です。測るためにお仏壇を動かしていただく必要はありません。'],
    closing:'お引き取りやご供養について、担当者が当店でお手伝いできる範囲を確認してご連絡いたします。',
    staff:'訪問できる地域、運び出し方、仏具の扱いを確かめます。供養の要否や作法を聞かれたら担当者へ。ご家族の希望やお寺からのご案内を伺います。'
  },{
    name:'お仏壇の修理やお洗い',example:'「長く使ってきた仏壇です。修理か、お洗いをお願いできますか」',
    hint:'気になる箇所と状態を伺い、部分修理で済むかは担当者が確認します。',
    labels:['気になる箇所','傷みや汚れの状態'],
    questions:['お仏壇のどの部分が気になりますか。','どのような状態か、分かる範囲でお聞かせいただけますか。'],
    reasons:['扉や金具など、気になる部分を伺ってから、担当者が確認する箇所を絞ります。','汚れが気になるのか、扉が閉まらないのかによって、担当者が確かめる内容が変わります。'],
    closing:'担当者がご相談の内容を拝見し、現物の確認が必要かどうかをご連絡いたします。',
    staff:'部分修理やお洗いができるか、現物の確認が必要かを担当者が判断します。破損が進んでいるときは、手入れの方法を案内せず担当者へ。'
  }
];
const job=el('job'),reply=el('reply'),stopBox=el('stop'),facts=[el('f0'),el('f1')];
let scene=0, original='';
function fit(){
  reply.style.height='auto';
  reply.style.height=(reply.scrollHeight+4)+'px';
}
function mayReplace(){
  return !reply.value.trim() || reply.value===original || window.confirm('編集中の下書きを置き換えますか？');
}
function draw(){
  const s=scenes[scene], hold=stopBox.checked;
  const ask=hold?[]:[0,1].filter(i=>!facts[i].checked);
  const asked=s.labels.filter((_,i)=>facts[i].checked);
  el('example').textContent=s.example;
  el('hint').textContent=s.hint;
  facts.forEach((box,i)=>{el('l'+i).textContent=s.labels[i];box.disabled=hold;});
  original=[s.name+'について、ご相談いただきありがとうございます。',
    ...ask.map(i=>s.questions[i]),hold?'担当者がご相談の内容を確認し、改めてご連絡いたします。':s.closing].join('\n');
  reply.value=original;
  fit();
  el('count').textContent=hold?'先に担当者へ':ask.length?'質問 '+ask.length+'点':'追加の質問なし';
  el('staff').textContent=(hold?'このまま送らず、まず担当者に相談を渡してください。':'')+s.staff;
  el('reason').textContent=hold?'質問を止めるとき':ask.length?'なぜ、この質問をする？':'次は担当者が確認します';
  el('why').textContent=hold?'担当者が先に内容を読み、受付の返事が必要か判断します。急ぎや苦情、宗派や作法の相談では、定型の質問を続けません。':ask.length?ask.map(i=>s.reasons[i]).join(''):'お聞きした項目はもう尋ねません。日取りや費用を答える前に、上の「店内での確認」を担当者と照らしてください。';
  el('prompt').textContent='仏壇仏具店の受付として、'+s.name+'のご相談に対する短い返信案を書いてください。\n伺った項目は'+(asked.join('、')||'なし')+'。'+(hold?'先に担当者へ渡すため、質問せず受付の一文だけを書いてください。':ask.length?'尋ねるのは'+ask.map(i=>s.labels[i]).join('、')+'だけです。':'質問は不要です。')+'\n氏名・住所・戒名・写真は求めず、日取り・費用・対応の可否や宗派の作法を断定しません。担当者が確認して連絡すると伝えてください。送信はしません。';
  el('msg').textContent=el('aiMsg').textContent='';
}
function reset(){[...facts,stopBox].forEach(box=>box.checked=false);draw();}
job.onchange=()=>{if(!mayReplace()){job.value=String(scene);return;}scene=Number(job.value);reset();};
[...facts,stopBox].forEach(box=>box.onchange=()=>{if(mayReplace())draw();else box.checked=!box.checked;});
el('blank').onclick=()=>{if(mayReplace())reset();};
el('again').onclick=()=>{if(mayReplace())draw();};
reply.oninput=()=>{el('count').textContent=reply.value.trim()?'編集中':'下書きは空です';el('msg').textContent='';fit();};
el('clear').onclick=()=>{if(mayReplace()){reply.value='';reply.oninput();}};
async function copy(field,msg){
  const value=field===reply?reply.value:field.textContent;
  if(!value.trim()){msg.textContent='下書きが空です。作り直してからコピーしてください。';return;}
  try{await navigator.clipboard.writeText(value);msg.textContent='コピーしました。';}
  catch{
    if(field===reply){reply.focus();reply.select();}
    else{const r=document.createRange();r.selectNodeContents(field);getSelection().removeAllRanges();getSelection().addRange(r);}
    msg.textContent='選択した文を手動でコピーしてください。';
  }
}
el('copy').onclick=()=>copy(reply,el('msg'));
el('copyAI').onclick=()=>copy(el('prompt'),el('aiMsg'));
el('save').onclick=()=>{
  if(!reply.value.trim()){el('msg').textContent='保存する下書きが空です。';return;}
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([reply.value],{type:'text/plain;charset=utf-8'}));
  a.download='返信の下書き.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  el('msg').textContent='端末のダウンロード先をご確認ください。';
};
window.addEventListener('resize',fit);
document.fonts.ready.then(fit);
job.value='0';reset();
