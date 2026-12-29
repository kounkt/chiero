'use strict';
const cases=[
 ['訪問の約束','「土曜に来られますか？」と相談がありました。予定表はまだ見ていません。','土曜に伺います。ご住所を教えてください。','土曜をご希望ですね。空き状況を確認してご連絡します。',1,'お客様の希望日と、店が訪問できる日は別です。空き状況を見てからお返事します。'],
 ['同じ質問を避ける','戸建てのキッチンを対面式にしたいそうです。工事する階はまだ聞いていません。','キッチンは何階にありますか。','戸建てか集合住宅か教えてください。',0,'戸建てとすでに聞いています。次に確認したいのは、工事する階です。'],
 ['費用の伝え方','「前に頼んだ隣の家と同じ金額でできますか？」と聞かれました。工事の範囲は未確認です。','同じ通りのお宅なので、同じ金額でできます。','交換をご希望の設備を教えてください。工事の範囲を担当者が確認します。',1,'隣のお宅でも工事の範囲によって費用が変わります。他のお客様の見積もりは伝えません。'],
 ['住所を聞くタイミング','「うちも対応エリアですか？」と聞かれました。店では市区町村で対応エリアを確認できます。','市区町村を教えてください。番地は不要です。','番地と建物名、部屋番号までお願いします。',0,'今必要な範囲だけで調べます。ご自宅の詳しい場所を伺うのは、訪問が必要になってからです。'],
 ['緊急の相談','水が漏れ続けているとの連絡です。店の緊急担当へすぐ取り次げる状況です。','通常の見積もりと同じく、ご希望の工事時期をお知らせください。','すぐに緊急担当に取り次ぎます。',1,'通常の見積もりの質問はここで止め、実際に緊急担当へ引き継ぎます。訪問の時刻は担当者が確認します。'],
 ['分からない項目','浴室の写真は届いていますが、寸法は分かりません。','正確な寸法は担当者が確認します。今は分かる範囲で結構です。','写真の見た目から標準サイズとして見積もります。',0,'写真だけで正確な寸法を断定せず、確認が必要な項目として残します。'],
 ['次に返事をする人','見積もりに必要な情報がそろいました。店ではこの後、工事担当が確認してお返事します。','対応を進めます。','工事担当が内容を確認し、費用の目安と現地調査が必要かをご連絡します。',1,'次に誰が何を知らせるのかが分かると、お客様は次の連絡を待てます。']
];
const by=id=>document.getElementById(id);
const marked=new Set();
function record(key){
 if(marked.has(key))return;
 marked.add(key);
 if(window.__chieroGA===1&&Array.isArray(window.dataLayer)){
  (function(){window.dataLayer.push(arguments);})('event','reform_'+key,{industry:'reform',page_path:location.pathname});
 }
}
let i=0,answers=[];
function show(focus=true){
 const done=i===cases.length;
 const test=cases[i];
 by('step').textContent=done?'7問を振り返る':'練習 '+(i+1)+' / 7';
 by('question').textContent=done?'AIに渡す条件を決めましょう':test[0];
 by('case').textContent=done?'送る前に直したい項目を下の採点表に書いてみましょう。':test[1]+' どちらの返信を送りますか？';
 by('choice').replaceChildren();
 by('result').textContent='';
 by('forward').hidden=!done&&answers[i]===undefined;
 by('forward').textContent=done?'もう一度試す':i===6?'結果を見る':'次の問題へ';
 by('back').hidden=i===0;
 if(!done){
  for(let j=0;j<2;j++){
   const b=document.createElement('button');
   b.textContent=test[2+j];
   b.onclick=()=>{answers[i]=j;paint();record('start');};
   by('choice').append(b);
  }
  paint();
 }else{
  const missed=cases.filter((q,k)=>answers[k]!==q[4]).map(q=>q[0]);
  by('result').textContent=missed.length?'もう一度確かめたいのは「'+missed.join('」「')+'」です。':'7問とも、確認できた範囲で返事を選べました。';
  record('finish');
 }
 if(focus){by('question').focus({preventScroll:true});by('quiz').scrollIntoView({block:'start'});}
}
function paint(){
 const n=answers[i];
 [...by('choice').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(n===k)));
 if(n===undefined)return;
 by('result').textContent=(n===cases[i][4]?'この返信で進められます。':'ここは書き直しましょう。')+cases[i][5];
 by('forward').hidden=false;
}
by('forward').onclick=()=>{if(i===cases.length){i=0;answers=[];}else if(answers[i]!==undefined){i++;}show();};
by('back').onclick=()=>{if(i>0){i--;show();}};
show(false);
const video=document.querySelector('video');
video.onplaying=()=>record('play');
video.onended=()=>record('ended');
for(const key of ['sheet','gift','try','listen','consult'])by(key).addEventListener('click',()=>record(key));

const subs=["設備店の見積もり相談。次に聞く２問は？", "練習例　戸建てのキッチンを対面式にしたい", "戸建てで、対面式がご希望。この２つは確認済み。", "最初に聞くのは、工事する階と市区町村です。", "「工事は１階です」と分かったら、ここにチェック。", "階の質問が消えて、代わりに希望時期を聞きます。", "市区町村も分かれば、質問はあと１つ。", "希望時期まで分かったら、質問は終わりです。", "費用や訪問の可否は、担当者が確認してから伝えます。", "自社のAIにも同じ手順を頼めます。", "渡すのは項目名だけ。お客様の氏名や住所は不要です。", "工務店のAI受付で、お客様の側も体験できます。"];
video.ontimeupdate=()=>{const line=subs[Math.min(11,Math.floor(video.currentTime/5))];if(by('cap').textContent!==line)by('cap').textContent=line;};
