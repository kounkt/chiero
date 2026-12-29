'use strict';
const el=id=>document.getElementById(id);
const subjects=[
  ['キッチンの移動',['type','floor','city','layout','period']],
  ['洗面台の交換',['city','width','type','floor','period']],
  ['浴室の改修',['type','bath','city','floor','period']]
];
const info={
  type:['戸建てか集合住宅か','お住まいは戸建てでしょうか、集合住宅でしょうか。','集合住宅では管理規約によって工事できる範囲が変わることがあります。'],
  floor:['工事する階','工事する場所は何階でしょうか。','工事する階が分かると、配管や資材の搬入について担当者が確認する項目を絞れます。'],
  city:['市区町村','工事場所の市区町村を教えていただけますか。番地は不要です。','対応エリアを調べるため、まずは市区町村まで伺います。'],
  layout:['希望するキッチンの配置','どのような配置をご希望ですか。対面式など、大まかなご希望で結構です。','希望の配置によって、移動する設備や配管の確認箇所が変わります。'],
  width:['今の洗面台の幅','分かる範囲で、今の洗面台のおおよその幅を教えていただけますか。','今の洗面台の幅が分かると、交換先の候補を絞れます。'],
  bath:['今の浴室の種類','今のお風呂はユニットバスでしょうか。分からなければ、その旨をお知らせください。','今の浴室の種類によって、解体や設置の方法が変わります。'],
  period:['工事を希望する時期','工事のご希望時期はお決まりですか。未定でも大丈夫です。','希望する時期を聞いてから、担当者が対応できる日程を確認します。']
};
const job=el('job'),facts=el('facts'),reply=el('reply');
subjects.forEach(([name],i)=>job.add(new Option(name,i)));
let last=0,original='',keys=[];
const track=name=>window.dispatchEvent(new Event('tool-'+name));
function ok(){return reply.value===original||!reply.value.trim()||confirm('編集した下書きを新しい文に置き換えますか？');}
function fit(){reply.style.height='auto';reply.style.height=(reply.scrollHeight+6)+'px';}
window.addEventListener('resize',fit);document.fonts.ready.then(fit);
function draw(){
  const [name,all]=subjects[last], todo=all.filter(k=>!keys.includes(k)).slice(0,2);
  let qs=todo.map(k=>info[k][1]);
  original=name+'について、お問い合わせありがとうございます。\n\n'+(qs.length?'お見積もりの前に、次の'+qs.length+'点を教えていただけますか。\n'+qs.map(q=>'・'+q).join('\n')+'\n\n':'お知らせいただいた条件をもとに、現地調査が必要か確認します。\n\n')+'費用の目安や訪問できるかどうかは、担当者が内容を確認してからご連絡いたします。';
  reply.value=original;fit();
  el('count').textContent=qs.length?'下書きの質問　'+qs.length+'点':'追加の質問はありません';
  el('reason').textContent=qs.length?'なぜ、この順番で聞く？':'次は担当者が確認します';
  el('why').textContent=qs.length?todo.map(k=>info[k][2]).join(''):'基本の5項目がそろいました。担当者が対応エリアや工事の条件を確認してから、現地調査が必要かどうかをお客様に伝えます。';
  el('prompt').textContent='あなたはリフォーム店の受付です。「'+name+'」の見積もり相談に、丁寧な日本語で短い返信文を1通作ってください。\nすでに聞いた項目は'+(keys.map(k=>info[k][0]).join('、')||'なし')+'。これらは再度質問しないでください。\n'+(qs.length?'今回尋ねる項目は'+todo.map(k=>info[k][0]).join('、')+'だけです。':'追加の質問は不要です。')+'氏名、番地、写真は求めず、金額や訪問日、対応の可否を約束しないでください。最後に、担当者が確認後に連絡すると伝えてください。';
  el('msg').textContent=el('aiMsg').textContent='';
}
function reset(){
  facts.replaceChildren();
  for(const key of subjects[last][1]){
    let label=document.createElement('label'),input=document.createElement('input');
    label.className='fact';input.type='checkbox';input.checked=keys.includes(key);
    input.onchange=()=>{if(!ok()){input.checked=!input.checked;return;}
      keys=input.checked?[...keys,key]:keys.filter(k=>k!==key);draw();track('start');};
    label.append(input,info[key][0]);facts.append(label);
  }
  draw();
}
job.onchange=()=>{if(!ok()){job.value=last;return;}last=job.selectedIndex;keys=[];reset();track('start');};
el('blank').onclick=()=>{if(ok()){keys=[];reset();track('start');}};
el('again').onclick=()=>{if(ok()){draw();track('start');}};
reply.oninput=()=>{el('count').textContent=reply.value.trim()?'編集中の下書き':'下書きは空です';fit();el('msg').textContent='';track('start');};
el('clear').onclick=()=>{if(!ok())return;reply.value='';el('count').textContent='下書きは空です';el('msg').textContent='下書きを消しました。';};
async function copy(target,txt,field){
  const box=el(target);
  if(!txt.trim()){box.textContent='下書きが空です。入力するか、作り直してください。';return;}
  try{await navigator.clipboard.writeText(txt);box.textContent='コピーしました。';track('export');}
  catch{
    if(field===reply)reply.select();else{const r=document.createRange();r.selectNodeContents(field);getSelection().removeAllRanges();getSelection().addRange(r);}
    box.textContent='選択した文を手動でコピーしてください。';
  }
}
el('copy').onclick=()=>copy('msg',reply.value,reply);
el('copyAI').onclick=()=>copy('aiMsg',el('prompt').textContent,el('prompt'));
el('save').onclick=()=>{
  if(!reply.value.trim()){el('msg').textContent='保存する下書きが空です。';return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([reply.value],{type:'text/plain;charset=utf-8'}));
  a.download='返信の下書き.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);track('export');
  el('msg').textContent='保存を開始しました。端末のダウンロード先をご確認ください。';
};
job.value='0';keys=['type','layout'];reset();
