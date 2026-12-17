// 見本の欄：当社の制作物（YouTube の物）をこのページで再生する。見本はページ内の操作で開く。
(()=>{document.querySelectorAll('button.ve-yt-btn[data-yt]').forEach(b=>{b.addEventListener('click',()=>{const box=document.createElement('div');box.className='ve-own-frame';const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(b.dataset.yt)+'?autoplay=1&rel=0';f.title='YouTube の動画：'+(b.dataset.title||'');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';box.appendChild(f);b.replaceWith(box);f.focus({preventScroll:true});});});
// 初回の #samples は head で解除済み。料金・申し込み・個別の作例へのリンクを保つ。
document.documentElement.style.scrollBehavior='auto';
function openSection(){
 let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
 const el=id&&document.getElementById(id);
 if(!el||!el.closest('main'))return;
 for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
}
openSection();
addEventListener('hashchange',openSection);
// 遅れて読み込まれる個別作例の直リンクだけ、表示後に一度合わせる。
if(/^#(?:g-|gallery$)/.test(location.hash)){
 const initial=location.hash;
 let interacting=false;
 for(const event of ['wheel','touchstart','keydown','pointerdown']){
  addEventListener(event,()=>{interacting=true;},{once:true,passive:true});
 }
 document.addEventListener('ve:gallery-shown',()=>{
  if(interacting||location.hash!==initial)return;
  openSection();
  document.getElementById(initial.slice(1))?.scrollIntoView({block:'start'});
 },{once:true});
}
const trigger=document.querySelector('.preview-trigger');
if(trigger){
 const v=trigger.previousElementSibling;
 trigger.hidden=false;
 trigger.addEventListener('click',()=>{
  trigger.hidden=true;v.focus({preventScroll:true});
  v.play().catch(()=>{v.controls=true;});
 });
}
})();
