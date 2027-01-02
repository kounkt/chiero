'use strict';
/* chiero.jp/video-edit/ の申込フォーム（12/17 作り替え・EASY_FORM.md）。
   打つ所は名前とメールの2つ。プランはお試しを選んでおく。動画の種類は押すだけ。ご相談の内容は最初から文を入れ、お客様が手で直していない時だけ、種類とプランに合わせて替える。
   チャンネルの URL は任意（@名前・https:// なしも受け口が補う）。確認の画面は無く、フォームの中の「この内容で申し込みます」が最後の確認。
   data-api がある時は POST {api}/apply（JSON）→ {ok, receipt}。送れなかった時は、メールの下書きかコピーの道を出す。data-api が空の時は、メールの下書きを開く。
   送る前の入力は、その端末の sessionStorage にだけ残し、送ったら消す。 */
(function(){
const form=document.getElementById('edit-form');if(!form)return;
const api=(form.getAttribute('data-api')||'').trim().replace(/\/$/,''),mode=api?'api':'mail';
const done=document.getElementById('edit-done'),status=document.getElementById('edit-status');
const TO='info@chiero.jp',KEY='ve-apply-draft';
let busy=false,lastRows=null,advice=false;
const intentButtons=form.querySelectorAll('[data-intent]');
const isConsult=()=>advice||checked('kind')?.value==='other';

document.querySelectorAll('[data-mode-mail]').forEach(e=>{e.hidden=mode!=='mail';});
document.querySelectorAll('[data-mode-api]').forEach(e=>{e.hidden=mode!=='api';});
const message=t=>{status.textContent=t;};
const el=n=>form.querySelector('[name="'+n+'"]');
const val=n=>{const x=el(n);return x?x.value.trim():'';};
const checked=n=>form.querySelector('input[name="'+n+'"]:checked');
const topic=el('topic'),chBox=document.getElementById('ve-more');

/* ご相談の内容の下書き（種類×プラン） */
const KIND={undecided:['解説動画','まだ決めていません（相談したい）'],intro:['会社やサービスを紹介する動画','会社やサービスの紹介'],explain:['仕事を解説する動画','仕事の解説'],faq:['お客様のよくある質問に答える動画','お客様のよくある質問への答え']};
const PLAN={trial:['1本','15分まで'],single:['1本','20分まで'],monthly4:['月4本','1本20分まで']};
/* 相談の対象の商品（リンクの data-item）。種類を選び直すか、ほかのリンクを押すと外れる */
const ITEM={zu10:'縦の10秒の動く図（1本4,400円）を相談したいです。\n商品ページのURL（無ければ「写真あり」）：\n伝えたい事1つ：\n声：なし・録音・AIの音声（当てはまる物を残してください）'};
let item='';
function draft(){
 if(advice&&Object.hasOwn(ITEM,item))return ITEM[item];
 const k=(checked('kind')||{}).value||'undecided',pl=(checked('plan')||{}).value||'trial';
 if(k==='other')return '声の録音から作る、ほかの形式（ショート・切り抜き・PR の縦動画など）を相談したいです。\n形式：まだ決めていません（相談したい）\n本数：まず1本\n参考にしたい動画：なし';
 if(advice)return k==='undecided'?'録音からどんな動画を作れるか、料金や納期を知りたいです。':'「'+KIND[k][1]+'」の動画を作りたいです。料金と納期を教えてください。';
 const [kn,dai]=KIND[k]||KIND.undecided,[hon,len]=PLAN[pl]||PLAN.trial;
 return '声の録音から、'+kn+'を'+hon+'お願いします。\n題材：'+dai+'\n長さ：'+len+'\n参考にしたい動画：なし';
}
let auto='';
/* /video-edit/guide/ のページから来た時の文。URL の ?guide= は、この表を引く鍵にだけ使う（build.py が content の cta から作る） */
const GUIDE={"bengoshi-neta":["explain","弁護士です。「（題の番号や案）」を解説動画にしたいです。最後の案内の入れ方も相談したいです。"],
 "henshusha-renraku":["undecided","動画編集者と連絡が取れません。手元にある物は「完成した動画・録音・台本・何も無い」です（残す物を選んでください）。次の1本の作り方を教えてください。"],
 "hikitsugi":["undecided","動画編集者を替える予定です。手元にある物は「完成した動画・録音・編集データ・無し」です（当てはまる物を残してください）。次の1本の作り方と料金を教えてください。"],
 "hojokin-arakawa":["intro","荒川区の魅力発信動画制作補助金の申請に使う、動画制作の見積書を相談したいです。契約は申請の後にします。"],
 "hojokin-arida":["intro","有田市の魅力発信動画等製作補助金の申請に使う、動画制作の見積書を相談したいです。発注の時期は市に確かめます。"],
 "hojokin-list":["intro","市区の補助金の申請に使う、動画制作の見積書を相談したいです。\n市区と制度の名前："],
 "hojokin-nagareyama":["intro","流山市の求人情報発信等支援補助金の申請に使う、求人動画の見積書を相談したいです。発注は交付の決定の後にします。"],
 "hojokin-niigata":["intro","新潟市の補助金のページを見ました。補助金は使わずに、採用向けの会社紹介の動画を相談したいです。"],
 "kaodashinashi-koe":["explain","顔を出さず、声の録音から会社のYouTube動画を作りたいです。録音は「ある・これから録る」です。作れる形と料金、納期を教えてください。"],
 "podcast-douga":["explain","ポッドキャストの音声（1回約　分・月　回）を、YouTube用の動画にしたいです。作れる形と料金、納期を教えてください。"],
 "seminar-rokuga":["explain","セミナーの録画（約　分）を、章に分けた動画にしたいです。残したい話題は「　」です。作れる形と料金、納期を教えてください。"],
 "sharoushi-neta":["explain","社労士です。「（題材の番号や案）」を、会社の担当者に分かる解説動画にしたいです。準備する物を教えてください。"],
 "shihoushoshi-neta":["explain","司法書士です。「（題の番号や案）」を、書類の流れが分かる解説動画にしたいです。録音の前に決める事を教えてください。"],
 "teams-rokuga":["explain","Teams の録画（　　分）を研修動画にしたいです。研修の内容は「　　　」です。何本に分けるとよいか、料金と納期を教えてください。"],
 "voice-memo":["explain","スマホの録音（約　　分）から解説動画を作りたいです。話す内容は「　　　」です。作れる動画の形と、料金、納期を教えてください。"],
 "webinar-short":["other","ウェビナーの録画（約　分）から、ショート動画を作りたいです。本数は「　本くらい」です。作れる形と値段、納期を教えてください。"],
 "youtube-saikai":["undecided","止まっていた会社のYouTubeを再開したいです。止まった理由は「撮影・編集者・話す事・時間」です。再開の1本目の作り方と料金を教えてください。"],
 "zeirishi-neta":["explain","税理士です。「（題の番号や案）」を解説動画にしたいです。録音から作る場合の進め方を教えてください。"],
 "zoom-rokuga":["explain","Zoomの録画（約　分）を動画にしたいです。録画は「パソコンに保存・クラウド・まだ録っていない」です。作れる形と料金、納期を教えてください。"]};
const guideKey=location.hash==='#apply'?new URLSearchParams(location.search).get('guide'):null;
const guide=guideKey!==null&&Object.hasOwn(GUIDE,guideKey)?GUIDE[guideKey]:null;
/* 種類を選び直した時も、どのページから来たかの文は残す */
const withGuide=d=>!guide?d:(checked('kind')||{}).value===guide[0]?guide[1]:guide[1]+'\n'+d;
function refreshTopic(){const d=withGuide(draft());if(topic.value===''||topic.value===auto){topic.value=d;}auto=d;}

/* 申し込む内容（短い行・条件の意味は「くわしい条件」と同じ） */
const CANCEL='取り消し：作り始める前は全額返金・作り始めた後は返金なし';
const FINAL={
 trial:['お試し1本 9,800円（税込）・15分まで・直し1回','支払い：お返事のメールの後に、カードで先払い','納期：声などの素材がそろってから72時間以内',CANCEL],
 single:['単発1本 14,800円（税込）・20分まで・直し2回','支払い：お返事のメールの後に、カードで先払い','納期：声などの素材がそろってから、1本目72時間以内・2本目から48時間以内',CANCEL],
 monthly4:['月4本 39,800円／月（税込）・1本20分まで・1本につき直し2回','支払い：お返事のメールの後に、カードで先払い','納期：声などの素材がそろってから、1本目72時間以内・2本目から48時間以内',CANCEL,'解約：1か月ごとに同じ額・次の支払い日の3日前までの連絡で止まる'],
 consult:['相談は無料です。制作の申し込みやお支払いは発生しません。','2営業日以内にメールでお返事します。']
};
const NOWP={trial:'お試し1本 9,800円',single:'単発1本 14,800円',monthly4:'月4本 39,800円／月'};
const NOWK={undecided:'まだ決めていない',intro:'会社やサービスの紹介',explain:'仕事の解説',faq:'よくある質問に答える',other:'ほかの形式'};
const planOf=()=>isConsult()?'consult':((checked('plan')||{}).value||'trial');
function refreshFinal(){
 const consult=isConsult();
 intentButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(consult===(btn.dataset.intent==='consult'))));
 const label=(selector,s)=>{const n=document.querySelector(selector);if(n)n.textContent=s;};
 label('#apply-title',consult?'動画編集の無料相談':'動画編集のお申し込み');
 label('.ve-final-h',consult?'ご相談について':'申し込む内容');
 label('.ve-submit [data-mode-api]',consult?'無料で相談する':'この内容で申し込む');
 label('.ve-submit [data-mode-mail]',consult?'メールで相談する':'メールで申し込む');
 label('.ve-more-t',consult?'動画の種類を選ぶ':'プランや動画の種類を変える');
 label('.ve-reply',consult?'ご相談だけでも大丈夫です。':'お支払いは返信メールの後です。2営業日以内にご連絡します。');
 label('#edit-done-title [data-mode-api]',consult?'無料相談を受け付けました':'お申し込みを受け付けました');
 form.querySelector('.ve-final-more').hidden=consult;
 const steps=done.querySelector('.ve-done-steps');
 if(!steps.dataset.original)steps.dataset.original=steps.innerHTML;
 steps.innerHTML=consult?'<li>2営業日以内に、info@chiero.jp からご相談にお答えします。</li><li>制作をご希望の場合は、返信メールでお知らせください。</li>':steps.dataset.original;
 done.querySelector('.ve-done-rec').hidden=consult;
 const ul=document.getElementById('ve-final-dl');ul.replaceChildren();FINAL[planOf()].forEach(v=>{const li=document.createElement('li');li.textContent=v.slice(0,-5);const nw=document.createElement('span');nw.className='ve-nw';nw.textContent=v.slice(-5);li.append(nw);ul.append(li);});const pp=document.getElementById('ve-plan-pick');if(pp)pp.classList.toggle('is-off',planOf()==='consult');const k=(checked('kind')||{}).value||'undecided',pl=(checked('plan')||{}).value||'trial';const now=document.getElementById('ve-now');if(now)now.textContent='いま：'+(consult?'無料相談・'+NOWK[k]:NOWP[pl]+'・'+NOWK[k]);}

/* 送る前の入力を、この端末の中だけに残す */
function save(){try{const d={};['name','email','topic','channel_url'].forEach(n=>d[n]=el(n).value);d.plan=(checked('plan')||{}).value;d.kind=(checked('kind')||{}).value;d.advice=advice;d.item=item;d.auto=auto;sessionStorage.setItem(KEY,JSON.stringify(d));}catch{}}
function restore(){try{const d=JSON.parse(sessionStorage.getItem(KEY)||'null');if(!d)return;advice=d.advice===true;item=typeof d.item==='string'?d.item:'';['name','email','channel_url'].forEach(n=>{if(d[n])el(n).value=d[n];});['plan','kind'].forEach(n=>{const r=d[n]&&form.querySelector('input[name="'+n+'"][value="'+d[n]+'"]');if(r)r.checked=true;});if(d.channel_url&&chBox)chBox.open=true;if(typeof d.topic==='string'){topic.value=d.topic;auto=d.auto||'';}}catch{}}

/* プランのリンク（#apply へ・data-plan）で、プランを先に選んでおく */
function choose(pl,it=''){
 if(busy||form.hidden)return;
 item=it;
 advice=pl==='consult';
 if(!advice){
  if(pl!=='order'){
   const r=form.querySelector('input[name="plan"][value="'+pl+'"]');
   if(r)r.checked=true;
  }
  if(checked('kind')?.value==='other') form.querySelector('input[name="kind"][value="undecided"]').checked=true;
 }
 refreshTopic();refreshFinal();save();
}
document.querySelectorAll('a[data-plan]').forEach(a=>a.addEventListener('click',()=>choose(a.dataset.plan,a.dataset.item||'')));
intentButtons.forEach(btn=>btn.addEventListener('click',()=>choose(btn.dataset.intent)));
form.addEventListener('change',e=>{if(e.target.name==='kind')item='';if(e.target.name==='plan'||e.target.name==='kind'){refreshTopic();refreshFinal();}if(e.target.name==='consent'&&e.target.checked)showErr('consent','');save();});
form.addEventListener('input',e=>{if(e.target.name==='name'||e.target.name==='email')showErr(e.target.name,'');save();});

/* 抜けや間違いは、その欄のすぐ下に赤い字で */
function showErr(k,t){const p=document.getElementById('err-'+k);if(!p)return;p.textContent=t;p.hidden=!t;const f=el(k);if(f)f.toggleAttribute('aria-invalid',!!t);}
const emailRe=/^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,255}\.[A-Za-z]{2,}$/;
function check(){const e=[];if(!val('name'))e.push(['name','お名前か屋号を入れてください。']);if(!emailRe.test(val('email')))e.push(['email',val('email')?'メールアドレスの形を確かめてください（例：name@example.com）。':'メールアドレスを入れてください。']);if(!el('consent').checked)e.push(['consent','利用の約束と作り方の説明を読んで、印を付けてください。']);['name','email','consent'].forEach(k=>showErr(k,''));e.forEach(([k,t])=>showErr(k,t));if(e.length){const f=el(e[0][0]);if(f)f.focus();}return !e.length;}

function bodyNow(){const pl=planOf();return {name:val('name'),email:val('email'),channel_url:val('channel_url'),topic:val('topic'),length:'',monthly:'',plan:pl,reference_url:'',portfolio_ok:'ng',consent:!!el('consent').checked,website:val('website')};}
function rowsOf(b){const lab={trial:'お試し（9,800円）',single:'単発（14,800円）',monthly4:'月4本（39,800円／月）',consult:'無料相談'};return [['お名前か屋号',b.name],['メールアドレス',b.email],['ご希望',lab[b.plan]],['ご相談の内容',b.topic||'（なし）'],['チャンネルの URL',b.channel_url||'（なし）'],['同意','利用の約束と、作り方（AI のこと）の説明に同意']];}
const summary=()=>(lastRows||[]).map(([k,v])=>k+'：'+v).join('\n');
function mailHref(){const plan=lastRows[2][1];const subject='動画編集の'+(plan==='無料相談'?'無料相談':'申し込み（'+plan+'）');const text='株式会社CHIERO 動画編集の窓口へ\n\n下の内容でご連絡します。\n\n'+summary()+'\n\n（このメールは chiero.jp/video-edit/ の申込フォームから作られました）';return 'mailto:'+TO+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);}
function showFallback(){const a=document.getElementById('edit-mailto'),box=document.getElementById('edit-fallback');if(a)a.href=mailHref();if(box)box.hidden=false;}
function finish(receiptText){try{sessionStorage.removeItem(KEY);}catch{}form.hidden=true;done.hidden=false;document.getElementById('edit-done-api').textContent=receiptText||'';message('');document.getElementById('edit-done-title').focus({preventScroll:true});document.getElementById('apply').scrollIntoView({block:'start',behavior:'instant'});}

form.addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;
 if(!check())return;
 const body=bodyNow();lastRows=rowsOf(body);
 if(mode==='mail'){if(!body.website)location.href=mailHref();setTimeout(()=>finish(''),400);return;}
 busy=true;form.querySelector('#edit-fields').disabled=true;const btn=form.querySelector('.ve-submit');btn.disabled=true;message('送信しています…');
 {const b=document.getElementById('edit-fallback');if(b)b.hidden=true;}
 try{
  const r=await fetch(api+'/apply',{method:'POST',mode:'cors',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(25000)});
  let j={};try{j=await r.json();}catch{}
  if(r.ok&&j&&j.ok&&j.receipt){dispatchEvent(new CustomEvent('form-sent',{detail:'edit-form'}));finish('受付番号は '+j.receipt+' です。'+(j.mail==='sent'?'受付メールをお送りしました。':'受付メールは順次お送りします。届かない時は、受付番号を添えて info@chiero.jp へご連絡ください。'));form.reset();}
  else if(j&&j.error==='validation'){const f=j.fields||[];if(f.includes('name'))showErr('name','お名前か屋号を入れてください。');if(f.includes('email'))showErr('email','メールアドレスの形を確かめてください。');if(f.includes('consent'))showErr('consent','同意の印を付けてください。');const other=f.filter(k=>!['name','email','consent'].includes(k));message(other.length?'送れませんでした。下の方法でもご連絡いただけます。':'赤い字の所を確かめてください。');if(other.length)showFallback();}
  else if(r.status===429){message('混み合っています。しばらくしてから、もう一度お試しください。急ぐ時は、下の方法でもご連絡いただけます。');showFallback();status.focus();}
  else throw Error('');
 }catch(err){message('送信できませんでした。下の方法でもご連絡いただけます。');showFallback();status.focus();}
 finally{busy=false;form.querySelector('#edit-fields').disabled=false;btn.disabled=false;}
});
document.querySelectorAll('[data-copy-review]').forEach(b=>{b.onclick=async()=>{if(!lastRows)lastRows=rowsOf(bodyNow());try{await navigator.clipboard.writeText(summary());message('内容をコピーしました。info@chiero.jp へ貼り付けて送ってください。');}catch{message('内容を選んでコピーしてください。');}};});

restore();
// A visitor arriving from a company video example asked for a quote.
// Never submit, opt in or overwrite manually written text on arrival.
if (location.hash === '#apply' && new URLSearchParams(location.search).get('consult') === 'intro') {
 advice = true;
 if (!topic.value || topic.value === auto) {
  form.querySelector('input[name="kind"][value="intro"]').checked = true;
 }
}
// 案内のページから来た時も、相談から始める。手で直した文と、その時に選んだ種類は替えない。
if (guide) {
 advice = true;
 if (!topic.value || topic.value === auto) form.querySelector('input[name="kind"][value="'+guide[0]+'"]').checked = true;
}
refreshTopic();refreshFinal();form.hidden=false;
/* 「くわしい条件」への印で開く */
const cond=document.getElementById('conditions');const openCond=()=>{if(location.hash==='#conditions'&&cond)cond.open=true;};openCond();addEventListener('hashchange',openCond);
document.querySelectorAll('a[href="#conditions"]').forEach(a=>a.addEventListener('click',()=>{if(cond)cond.open=true;}));

/* 見本：押した時だけ YouTube を読み込む（youtube-nocookie） */
// 見本：押すと読み込む YouTube の枠（JS が無い時は YouTube へのリンクのまま）
document.querySelectorAll('a.ve-yt[data-yt]').forEach(a=>{a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();const box=document.createElement('div');box.className=a.className.replace('ve-yt','ve-yt-on');const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(a.dataset.yt)+'?autoplay=1&rel=0';f.title='YouTube の動画：'+(a.dataset.title||'');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';box.appendChild(f);a.replaceWith(box);f.focus();});});
// 見本：形式の切り替え（JS が無い時は全部の形式が縦に並ぶ）
(()=>{const bar=document.querySelector('.ve-tabs');if(!bar)return;const tabs=[...bar.querySelectorAll('[role=tab]')];const show=(t,focus)=>{tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;const p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!on;});if(focus)t.focus();};document.querySelectorAll('.ve-fmt2').forEach(p=>p.setAttribute('role','tabpanel'));bar.hidden=false;tabs.forEach((t,i)=>{t.addEventListener('click',()=>show(t));t.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(e.key==='Home'||e.key==='End'){e.preventDefault();show(e.key==='Home'?tabs[0]:tabs.at(-1),true);}else if(d){e.preventDefault();show(tabs[(i+d+tabs.length)%tabs.length],true);}});});const tabOf=h=>{if(!h)return null;const t=tabs.find(x=>x.getAttribute('aria-controls')===h);if(t)return t;const el=document.getElementById(h);const p=el&&el.closest('.ve-fmt2');return p?tabs.find(x=>x.getAttribute('aria-controls')===p.id):null;};const goItem=h=>{const el=h&&document.getElementById(h);if(el&&el.classList.contains('ve-vid')){const go=()=>el.scrollIntoView({block:'start'});requestAnimationFrame(go);addEventListener('load',go,{once:true});}};const h=location.hash.replace('#','');show(tabOf(h)||tabs[0]);goItem(h);addEventListener('hashchange',()=>{const k=location.hash.slice(1);const t=tabOf(k);if(t)show(t);goItem(k);});})();

/* スマホの下の固定ボタン：最初の画面・申込・会社の欄が見えている間は隠す */
const sticky=document.querySelector('.ve-sticky');
if(sticky&&'IntersectionObserver' in window){const seen=new Set();const io=new IntersectionObserver(es=>{es.forEach(e=>{e.isIntersecting?seen.add(e.target):seen.delete(e.target);});sticky.classList.toggle('is-hidden',seen.size>0);});['apply','fluid-hero','company','own-works','price'].forEach(i=>{const x=document.getElementById(i);if(x)io.observe(x);});}
})();
