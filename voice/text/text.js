import {compose} from '../mail.js?v=1220a'
import {suggest,clean} from './lead.js?v=1220opt'
import {desks,turn,fresh} from './desk.js?v=1220talk'
const $=id=>document.getElementById(id), btns=[...document.querySelectorAll('[data-name]')]
let name=location.hash==='#text-yumi'?'ゆみ':'チエロくん',local=fresh(),key='',drafted=false
function bubble(label,text,mine=false){
 const p=document.createElement('p'),b=document.createElement('b');
 b.textContent=label;p.append(b,document.createTextNode(text));if(mine)p.className='mine';
 const log=$('scroll');log.append(p);if(log.children.length>14)log.firstChild.remove();log.scrollTop=log.scrollHeight;return p;
}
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
 resetMail()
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
$('letter').oninput=()=>{drafted=true;edits.set(key,$('letter').value);$('feedback').textContent=''};
function letter(){const s=$('letter').value.trim();if(!s){$('edit').open=true;$('feedback').textContent='送る内容を入力してください。';}return s}
const resetMail=compose($('email'),$('letter'),()=>key==='press'?'press@chiero.jp':'info@chiero.jp',()=>'AI受付からの相談　'+(desks[key]||desks.other)[0],()=>{})
$('copy').onclick=async()=>{const s=letter();if(!s)return;try{await navigator.clipboard.writeText(s);$('feedback').textContent='コピーしました。'}catch{$('edit').open=true;$('letter').select();$('feedback').textContent='選択した文章をコピーしてください。'}};

function choose(value){
 name=value
 for(const btn of btns)btn.setAttribute('aria-pressed',String(btn.dataset.name===name))
}
for(const btn of btns)btn.onclick=()=>choose(btn.dataset.name)
choose(name)
function clear(){
 edits.clear();key='';drafted=false;local=fresh()
 $('handoff').hidden=true;$('gift').hidden=false;document.querySelector('.guide').before($('gift'))
 $('edit').open=false;$('scroll').replaceChildren();$('letter').value=$('text').value=''
 $('feedback').textContent='';$('address').textContent='';$('status').textContent='ご相談を入力してください。'
 $('direct').href='/contact/';$('route').textContent='総合お問い合わせ'
 resetMail();clean()
}
$('end').onclick=clear
$('ask').onclick=()=>{
 const text=$('text').value.trim()
 if(!text){$('text').focus();return}
 $('text').value='';bubble('あなた',text,true)
 const r=turn(local,text,name)
 bubble(name,r.answer);$('status').textContent=name+'の回答'
 handoff(r)
}
$('text').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229)$('ask').click()}
window.addEventListener('pagehide',clear)

$('status').textContent='ご相談を入力してください。'
for(const control of [...btns,$('ask'),$('send')])control.disabled=false
