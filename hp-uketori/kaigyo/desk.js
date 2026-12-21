// 教室の受付（COO134）から端末内の分類・読み上げ・再質問を引き継ぐ
const $=id=>document.getElementById(id)
const desk=[{items:{
hours:['営業時間は？','通常は火曜から土曜の午前十時から午後五時までです。日曜と月曜はお休みです。'],
off:['定休日は？','通常は日曜と月曜です。祝日や年始の特別営業は工房にご確認ください。'],
light:['何を作っていますか？','机に飾る切り絵の照明です。波と月の間にクジラを重ね、後ろから照らします。'],
place:['どこに飾りますか？','机の上に置き、正面からクジラの尾が見える位置を探してください。']
}}]
let which=0,prev='',voice=null;const syn=window.speechSynthesis;
function voices(){voice=syn?.getVoices().find(v=>v.localService&&/^ja/i.test(v.lang));$('speaker').disabled=!voice;$('speaker').textContent=voice?'▶ 回答を声で聞く':'読み上げ非対応'}
voices();if(syn)syn.onvoiceschanged=voices;

const extra={
booking:['予約はできますか？','この見本では予約や在庫の確認はできません。希望日は工房に直接ご確認ください。'],
unknown:['確認が必要なご質問','この見本には答えがありません。工房に確認が必要です。'],
privacy:['入力内容を消去しました','お名前や連絡先を含めずにご質問ください。']}
function show(k,q){
syn?.cancel();const a=desk[which].items[k]||extra[k]||extra.unknown;
$('ask').textContent=q||a[0];$('answer').textContent=a[1];
$('input').value='';$('choices').replaceChildren();
for(const [i,v] of Object.entries(desk[which].items)){if(i!==k){let b=document.createElement('button');b.textContent=v[0];b.onclick=()=>show(i);$('choices').append(b)}}
if(prev){$('desk').scrollIntoView({block:'center'});$('desk').tabIndex=-1;$('desk').focus({preventScroll:true})}
prev=k
}
const samples=[{hours:['お店が開く時刻を教えて','いつからやっていますか','営業する曜日は'],off:['おやすみを教えて','閉まっている曜日を知りたい'],light:['どんな作品があるの','工房の仕事について'],place:['おすすめの置き場所は','どこに置くの']}]
function gram(t){const a=Array.from(t.replace(/[？。、 !?]/g,''));return new Set(a.slice(1).map((c,i)=>a[i]+c))}
const models=samples.map((rows,n)=>{
const docs=Object.entries(rows).flatMap(([k,x])=>[...x,desk[n].items[k][0]].map(t=>[k,gram(t)]));
const freq=new Map;for(const [,d] of docs)for(const g of d)freq.set(g,(freq.get(g)||0)+1);
const w=g=>Math.log((docs.length+1)/(1+(freq.get(g)||0)))**2;
const norm=d=>Math.sqrt([...d].reduce((s,g)=>s+w(g),0))||1;
return q=>{const d=gram(q);let hit='unknown',v=.38;for(const [k,x] of docs){const overlap=[...x].filter(g=>d.has(g));const a=overlap.reduce((s,g)=>s+w(g),0)/(norm(x)*norm(d));if(a>v&&overlap.length>=3){hit=k;v=a}}return hit}
});
function read(){
const q=$('input').value.normalize('NFKC').trim();if(!q)return;
if(/@|\d[\d\s()-]{6,}|氏名|私の住所|自宅住所|名前は/.test(q)){show('privacy','入力内容を消去しました');return}

// 設定と照合できる質問だけに答える。日付・複合質問を曜日や時刻の部分一致で判定しない。
const clean=q.replace(/[?。、!\s]/g,'').replace(/^(?:この)?(?:工房|お店|おみせ|店)(?:では|の|は|が)/,'')
const forms={
 hours:/^(?:(?:通常の|平日の|普段の)?(?:営業時間|営業日|開店時間|閉店時間|開いている時間|営業する曜日|営業は何曜日|何曜日|何曜|何時|なんじ|いつから|いつまで|いつ)(?:は|を|って)?(?:何時|なんじ|何曜(?:日)?|いつ)?(?:から|まで)?(?:何時まで)?(?:に)?(?:営業してい|営業してる|営業|開店|閉店|開い(?:てい|て)|やってい|やって|開き|閉まり|開く|開いてる|開けてい)?|[月火水木金土日]曜(?:日)?(?:も|は)?(?:営業|開いてい|開いて|何時から|何時まで|休み)?)$/,
 off:/^(?:定休日|休業日|お?休み(?:の日)?|おやすみ|休みの曜日)(?:は|を|って)?(?:何曜日|何曜|いつ)?$/,
 light:/^(?:何を作って(?:い|る)?|何を作る|どんな(?:作品|照明|商品)(?:がある|を作ってい|を作って|があり)?|作品|切り絵の照明|商品|クジラの照明)(?:について|は)?$/,
 place:/^(?:どこに(?:飾り|置き|飾る|置く)|飾る場所|おすすめの置き場所|置き場所|飾り方)(?:は|を)?$/
}
const stem=clean.replace(/(?:を教えてください|を教えて|教えてください|教えて|が知りたい|ですか|でしょうか|ますか|ます|です|なの|の|か)$/,'')
let k='unknown'
for(const [id,re] of Object.entries(forms))if(re.test(stem)){k=id;break}
if(k==='unknown'&&Object.values(samples[0]).flat().includes(clean))k=models[0](clean)
if(/予約|空き|在庫|申込|注文|購入/.test(q))k='booking'
show(k)}
$('input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)read()};$('submit').onclick=read;
$('speaker').onclick=()=>{if(!voice)return;syn.cancel();const u=new SpeechSynthesisUtterance($('answer').textContent);u.voice=voice;u.lang='ja-JP';syn.speak(u)};

show('hours')
window.onpagehide=()=>{syn?.cancel();$('input').value=''}
const film=$('film'),play=$('play')
film.controls=false;play.hidden=false
play.onclick=async()=>{
 play.hidden=true;film.controls=true
 try{await film.play();film.scrollIntoView({block:'center'})}
 catch{play.hidden=false;play.textContent='映像を再生できません'}
}
film.onended=()=>{film.controls=false;film.load();play.hidden=false}
