'use strict';
/* chiero.jp/video-edit/ の申込フォーム。sponsor/sponsor.js と同じ「確認→送信」の流れ。
   見える項目は6つ：お名前か屋号・メール・チャンネルの URL・ご希望（plan）・ご相談の内容（topic）・同意（consent）。
   受け口の length・monthly は任意（空で可）。フォームに無いので空で送る。
   portfolio_ok は既定の「ng（紹介しない）」を送り、紹介してよいかは受付後のメールで聞く。reference_url は空（参考の動画は topic に書いてもらう）。
   data-api に受け口の URL が入っている時は、確認の後に POST {api}/apply（JSON）→ {ok, receipt, mail:"sent"|"queued"}。
   送れなかった時（通信の失敗・4xx・5xx）は、メールの下書きかコピーの道を案内する。data-api が空の時は、最初からメールの下書きを開く。 */
(function(){
const form=document.getElementById('edit-form');if(!form)return;
const api=(form.getAttribute('data-api')||'').trim().replace(/\/$/,''),mode=api?'api':'mail';
const review=document.getElementById('edit-review'),done=document.getElementById('edit-done'),status=document.getElementById('edit-status');
const TO='info@chiero.jp';
let body=null,rows=null,busy=false;

/* 画面の字を、送り方に合わせる（mail＝メールの下書き／api＝送信） */
document.querySelectorAll('[data-mode-mail]').forEach(el=>{el.hidden=mode!=='mail';});
document.querySelectorAll('[data-mode-api]').forEach(el=>{el.hidden=mode!=='api';});

function message(t){status.textContent=t;}
/* form.elements.length は要素の数になるので、名前で querySelector する */
const el=n=>form.querySelector('[name="'+n+'"]');
const val=n=>{const x=el(n);return x?x.value.trim():'';};
const checked=n=>form.querySelector('input[name="'+n+'"]:checked');

/* プランのリンク（#apply へ・data-plan）で、プランを先に選んでおく */
document.querySelectorAll('a[data-plan]').forEach(a=>a.addEventListener('click',()=>{const r=form.querySelector('input[name="plan"][value="'+a.dataset.plan+'"]');if(r)r.checked=true;}));

form.addEventListener('submit',e=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 {const v=val('channel_url');if(v&&!/^https?:\/\//i.test(v)){el('channel_url').setCustomValidity('URL は https:// から入力してください。');form.reportValidity();el('channel_url').setCustomValidity('');return;}}
 const plan=checked('plan');
 body={name:val('name'),email:val('email'),channel_url:val('channel_url'),topic:val('topic'),length:'',monthly:'',plan:plan.value,reference_url:'',portfolio_ok:'ng',consent:!!el('consent').checked,website:val('website')};
 rows=[['お名前か屋号',body.name],['メールアドレス',body.email],['チャンネルの URL',body.channel_url],['ご希望',plan.dataset.label],['ご相談の内容',body.topic],['同意','利用の約束と、作り方（AI のこと）の説明に同意']];
 const dl=document.getElementById('edit-review-content');dl.replaceChildren();
 rows.forEach(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;dl.append(dt,dd);});
 form.hidden=true;review.hidden=false;message('');document.getElementById('edit-review-title').focus();
});

form.hidden=false;
document.getElementById('edit-back').onclick=()=>{if(busy)return;document.getElementById('edit-fallback').hidden=true; message('');review.hidden=true;form.hidden=false;el('name').focus();};

const summary=()=>rows.map(([k,v])=>k+'：'+v).join('\n');
function mailHref(){
 const plan=rows[3][1];
 const subject='動画編集の申し込み（'+plan+'）';
 const text='株式会社CHIERO 動画編集の窓口へ\n\n下の内容で申し込みます。\n\n'+summary()+'\n\n（このメールは chiero.jp/video-edit/ の申込フォームから作られました）';
 return 'mailto:'+TO+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
}
function showFallback(){const a=document.getElementById('edit-mailto'),box=document.getElementById('edit-fallback');if(a)a.href=mailHref();if(box)box.hidden=false;}
function showDone(){review.hidden=true;done.hidden=false;message('');document.getElementById('edit-done-title').focus();}

document.getElementById('edit-send').onclick=async()=>{
 if(busy||!body)return;
 if(mode==='mail'){if(!body.website)location.href=mailHref();setTimeout(showDone,400);return;}
 busy=true;const btn=document.getElementById('edit-send');btn.disabled=true;message('送信しています…');
 try{
  {const b=document.getElementById('edit-fallback');if(b)b.hidden=true;}
  const r=await fetch(api+'/apply',{method:'POST',mode:'cors',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(25000)});
  let j={};try{j=await r.json();}catch{}
  if(r.ok&&j&&j.ok&&j.receipt){
   document.getElementById('edit-done-api').textContent='受付番号は '+j.receipt+' です。'+(j.mail==='sent'?'受付メールをお送りしました。2営業日以内に、お返事のメールで、お支払いの方法（カード）と素材の送り方をご案内します（届かない時は、迷惑メールの欄もご確認ください）。':'受付メールは順次お送りします。2営業日以内に、お返事のメールをお送りします。届かない時は、受付番号を添えて info@chiero.jp へご連絡ください。');
   form.reset();body=null;showDone();
  }else if(j&&j.error==='validation'){
   const L={name:'お名前か屋号',email:'メールアドレス',channel_url:'チャンネルの URL',topic:'ご相談の内容',length:'ご相談の内容',monthly:'ご相談の内容',plan:'ご希望',reference_url:'ご相談の内容',consent:'同意'};
   message('次の項目を確かめてください：'+(j.fields||[]).map(k=>L[k]||k).join('、'));showFallback();status.focus();
  }else if(r.status===429){message('混み合っています。しばらくしてから、もう一度お試しください。急ぐ時は、下の方法でも申し込めます。');showFallback();status.focus();}
  else throw Error('');
 }catch(e){message('送信できませんでした。');showFallback();status.focus();}
 finally{busy=false;btn.disabled=false;}
};

document.querySelectorAll('[data-copy-review]').forEach(copyBtn=>{copyBtn.onclick=async()=>{if(!rows)return;try{await navigator.clipboard.writeText(summary());message('内容をコピーしました。info@chiero.jp へ貼り付けて送ってください。');}catch{message('内容を選んでコピーしてください。');}};});

/* 見本：押した時だけ YouTube を読み込む（youtube-nocookie） */
// 見本：押すと読み込む YouTube の枠（JS が無い時は YouTube へのリンクのまま）
document.querySelectorAll('a.ve-yt[data-yt]').forEach(a=>{a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();const box=document.createElement('div');box.className=a.className.replace('ve-yt','ve-yt-on');const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(a.dataset.yt)+'?autoplay=1&rel=0';f.title='YouTube の動画：'+(a.dataset.title||'');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';box.appendChild(f);a.replaceWith(box);f.focus();});});
// 見本：形式の切り替え（JS が無い時は全部の形式が縦に並ぶ）
(()=>{const bar=document.querySelector('.ve-tabs');if(!bar)return;const tabs=[...bar.querySelectorAll('[role=tab]')];const show=(t,focus)=>{tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;const p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!on;});if(focus)t.focus();};document.querySelectorAll('.ve-fmt2').forEach(p=>p.setAttribute('role','tabpanel'));bar.hidden=false;tabs.forEach((t,i)=>{t.addEventListener('click',()=>show(t));t.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(e.key==='Home'||e.key==='End'){e.preventDefault();show(e.key==='Home'?tabs[0]:tabs.at(-1),true);}else if(d){e.preventDefault();show(tabs[(i+d+tabs.length)%tabs.length],true);}});});const tabOf=h=>{if(!h)return null;const t=tabs.find(x=>x.getAttribute('aria-controls')===h);if(t)return t;const el=document.getElementById(h);const p=el&&el.closest('.ve-fmt2');return p?tabs.find(x=>x.getAttribute('aria-controls')===p.id):null;};const goItem=h=>{const el=h&&document.getElementById(h);if(el&&el.classList.contains('ve-vid')){const go=()=>el.scrollIntoView({block:'start'});requestAnimationFrame(go);addEventListener('load',go,{once:true});}};const h=location.hash.replace('#','');show(tabOf(h)||tabs[0]);goItem(h);addEventListener('hashchange',()=>{const k=location.hash.slice(1);const t=tabOf(k);if(t)show(t);goItem(k);});})();

/* スマホの下の固定ボタン：最初の画面・申込・会社の欄が見えている間は隠す */
const sticky=document.querySelector('.ve-sticky');
if(sticky&&'IntersectionObserver' in window){const seen=new Set();const io=new IntersectionObserver(es=>{es.forEach(e=>{e.isIntersecting?seen.add(e.target):seen.delete(e.target);});sticky.classList.toggle('is-hidden',seen.size>0);});['apply','fluid-hero','company'].forEach(i=>{const x=document.getElementById(i);if(x)io.observe(x);});}
})();
