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
let busy=false,lastRows=null;
document.querySelectorAll('[data-mode-mail]').forEach(e=>{e.hidden=mode!=='mail';});
document.querySelectorAll('[data-mode-api]').forEach(e=>{e.hidden=mode!=='api';});
const message=t=>{status.textContent=t;};
const el=n=>form.querySelector('[name="'+n+'"]');
const val=n=>{const x=el(n);return x?x.value.trim():'';};
const checked=n=>form.querySelector('input[name="'+n+'"]:checked');
const topic=el('topic'),chBox=document.getElementById('ve-ch-box');

/* ご相談の内容の下書き（種類×プラン） */
const KIND={undecided:['解説動画','まだ決めていません（相談したい）'],intro:['会社やサービスを紹介する動画','会社やサービスの紹介'],explain:['仕事を解説する動画','仕事の解説'],faq:['お客様のよくある質問に答える動画','お客様のよくある質問への答え']};
const PLAN={trial:['1本','15分まで'],single:['1本','20分まで'],monthly4:['月4本','1本20分まで']};
function draft(){
 const k=(checked('kind')||{}).value||'undecided',pl=(checked('plan')||{}).value||'trial';
 if(k==='other')return '声の録音から作る、ほかの形式（ショート・切り抜き・PR の縦動画など）を相談したいです。\n形式：まだ決めていません（相談したい）\n本数：まず1本\n参考にしたい動画：なし';
 const [kn,dai]=KIND[k]||KIND.undecided,[hon,len]=PLAN[pl]||PLAN.trial;
 return '声の録音から、'+kn+'を'+hon+'お願いします。\n題材：'+dai+'\n長さ：'+len+'\n参考にしたい動画：なし';
}
let auto='';
function refreshTopic(){const d=draft();if(topic.value===''||topic.value===auto){topic.value=d;}auto=d;}

/* 最後の確認（選んだプランに合わせる・条件の意味は「くわしい条件」と同じ） */
const REFUND='作り始める前の取り消しは全額をお返しします。お支払いから14日たっても素材が届かない時も全額をお返しします。作り始めた後はお返しできません。当社の都合で納められない時は、納められなかった本数の分をお返しします。';
const FINAL={
 trial:[['内容と本数','お試し1本（15分まで・1社1回・直し1回）。図解・字幕・効果音・BGM・題の案3つ・冒頭の見どころ・最後の案内の画面・概要欄の文'],['料金（税込）','9,800円'],['支払いの時期と方法','先払い（クレジットカード）。お返事のメールでご案内し、お支払いの確認の後に作り始めます'],['納期','声などの素材がそろってから72時間以内'],['解約と返金',REFUND]],
 single:[['内容と本数','単発1本（20分まで・直し2回。20〜40分は2本と数えます）。図解・字幕・効果音・BGM・題の案3つ・冒頭の見どころ・最後の案内の画面・概要欄の文'],['料金（税込）','14,800円'],['支払いの時期と方法','先払い（クレジットカード）。お返事のメールでご案内し、お支払いの確認の後に作り始めます'],['納期','声などの素材がそろってから、1本目は72時間以内、2本目からは48時間以内'],['解約と返金',REFUND]],
 monthly4:[['内容と本数','月4本（1本20分まで・1本につき直し2回・余りは翌月へ1本まで・5本目からは単発の扱い）。図解・字幕・効果音・BGM・題の案3つ・冒頭の見どころ・最後の案内の画面・概要欄の文'],['料金（税込）','39,800円／月（1か月ごとに同じ額）'],['支払いの時期と方法','先払い（クレジットカード）。お支払いの日から1か月ごとに、同じ額を前払いでいただきます。お支払いの確認の後に作り始めます'],['納期','声などの素材がそろってから、1本目は72時間以内、2本目からは48時間以内'],['解約と返金','最低の期間はありません。次の支払い日の3日前までにメールでお知らせいただくと、その支払い日から止まります。'+REFUND]],
 consult:[['内容と本数','ほかの形式（ショート・切り抜き・PR の縦動画など）のご相談。料金表の外です'],['料金（税込）','ご相談で決めます。お返事のメールでお知らせします'],['支払いの時期と方法','内容と値段にご同意いただいた後に、先払い（クレジットカード）'],['納期','ご相談で決めます'],['解約と返金','お申し込みの送信だけでは、お支払いは発生しません']]
};
const planOf=()=>((checked('kind')||{}).value==='other')?'consult':((checked('plan')||{}).value||'trial');
function refreshFinal(){const dl=document.getElementById('ve-final-dl');dl.replaceChildren();FINAL[planOf()].forEach(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v.slice(0,-5);const nw=document.createElement('span');nw.className='ve-nw';nw.textContent=v.slice(-5);dd.append(nw);dl.append(dt,dd);});const pp=document.getElementById('ve-plan-pick');if(pp)pp.classList.toggle('is-off',planOf()==='consult');}

/* 送る前の入力を、この端末の中だけに残す */
function save(){try{const d={};['name','email','topic','channel_url'].forEach(n=>d[n]=el(n).value);d.plan=(checked('plan')||{}).value;d.kind=(checked('kind')||{}).value;d.auto=auto;sessionStorage.setItem(KEY,JSON.stringify(d));}catch{}}
function restore(){try{const d=JSON.parse(sessionStorage.getItem(KEY)||'null');if(!d)return;['name','email','channel_url'].forEach(n=>{if(d[n])el(n).value=d[n];});['plan','kind'].forEach(n=>{const r=d[n]&&form.querySelector('input[name="'+n+'"][value="'+d[n]+'"]');if(r)r.checked=true;});if(d.channel_url&&chBox)chBox.open=true;if(typeof d.topic==='string'){topic.value=d.topic;auto=d.auto||'';}}catch{}}

/* プランのリンク（#apply へ・data-plan）で、プランを先に選んでおく */
document.querySelectorAll('a[data-plan]').forEach(a=>a.addEventListener('click',()=>{const pl=a.dataset.plan;if(pl==='consult'){const k=form.querySelector('input[name="kind"][value="other"]');if(k)k.checked=true;}else{const r=form.querySelector('input[name="plan"][value="'+pl+'"]');if(r)r.checked=true;const k=checked('kind');if(k&&k.value==='other'){const u=form.querySelector('input[name="kind"][value="undecided"]');if(u)u.checked=true;}}refreshTopic();refreshFinal();save();}));
form.addEventListener('change',e=>{if(e.target.name==='plan'||e.target.name==='kind'){refreshTopic();refreshFinal();}if(e.target.name==='consent'&&e.target.checked)showErr('consent','');save();});
form.addEventListener('input',e=>{if(e.target.name==='name'||e.target.name==='email')showErr(e.target.name,'');save();});

/* 抜けや間違いは、その欄のすぐ下に赤い字で */
function showErr(k,t){const p=document.getElementById('err-'+k);if(!p)return;p.textContent=t;p.hidden=!t;const f=el(k);if(f)f.toggleAttribute('aria-invalid',!!t);}
const emailRe=/^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,255}\.[A-Za-z]{2,}$/;
function check(){const e=[];if(!val('name'))e.push(['name','お名前か屋号を入れてください。']);if(!emailRe.test(val('email')))e.push(['email',val('email')?'メールアドレスの形を確かめてください（例：name@example.com）。':'メールアドレスを入れてください。']);if(!el('consent').checked)e.push(['consent','利用の約束と作り方の説明を読んで、印を付けてください。']);['name','email','consent'].forEach(k=>showErr(k,''));e.forEach(([k,t])=>showErr(k,t));if(e.length){const f=el(e[0][0]);if(f)f.focus();}return !e.length;}

function bodyNow(){const pl=planOf();return {name:val('name'),email:val('email'),channel_url:val('channel_url'),topic:val('topic'),length:'',monthly:'',plan:pl,reference_url:'',portfolio_ok:'ng',consent:!!el('consent').checked,website:val('website')};}
function rowsOf(b){const lab={trial:'お試し（9,800円）',single:'単発（14,800円）',monthly4:'月4本（39,800円／月）',consult:'ほかの形式の相談'};return [['お名前か屋号',b.name],['メールアドレス',b.email],['ご希望',lab[b.plan]],['ご相談の内容',b.topic||'（なし）'],['チャンネルの URL',b.channel_url||'（なし）'],['同意','利用の約束と、作り方（AI のこと）の説明に同意']];}
const summary=()=>(lastRows||[]).map(([k,v])=>k+'：'+v).join('\n');
function mailHref(){const plan=lastRows[2][1];const subject='動画編集の申し込み（'+plan+'）';const text='株式会社CHIERO 動画編集の窓口へ\n\n下の内容で申し込みます。\n\n'+summary()+'\n\n（このメールは chiero.jp/video-edit/ の申込フォームから作られました）';return 'mailto:'+TO+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);}
function showFallback(){const a=document.getElementById('edit-mailto'),box=document.getElementById('edit-fallback');if(a)a.href=mailHref();if(box)box.hidden=false;}
function finish(receiptText){try{sessionStorage.removeItem(KEY);}catch{}form.hidden=true;done.hidden=false;document.getElementById('edit-done-api').textContent=receiptText||'';message('');document.getElementById('edit-done-title').focus({preventScroll:true});document.getElementById('apply').scrollIntoView({block:'start',behavior:'instant'});}

form.addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;
 if(!check())return;
 const body=bodyNow();lastRows=rowsOf(body);
 if(mode==='mail'){if(!body.website)location.href=mailHref();setTimeout(()=>finish(''),400);return;}
 busy=true;const btn=form.querySelector('.ve-submit');btn.disabled=true;message('送信しています…');
 {const b=document.getElementById('edit-fallback');if(b)b.hidden=true;}
 try{
  const r=await fetch(api+'/apply',{method:'POST',mode:'cors',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(25000)});
  let j={};try{j=await r.json();}catch{}
  if(r.ok&&j&&j.ok&&j.receipt){finish('受付番号は '+j.receipt+' です。'+(j.mail==='sent'?'受付メールをお送りしました。':'受付メールは順次お送りします。届かない時は、受付番号を添えて info@chiero.jp へご連絡ください。'));form.reset();}
  else if(j&&j.error==='validation'){const f=j.fields||[];if(f.includes('name'))showErr('name','お名前か屋号を入れてください。');if(f.includes('email'))showErr('email','メールアドレスの形を確かめてください。');if(f.includes('consent'))showErr('consent','同意の印を付けてください。');const other=f.filter(k=>!['name','email','consent'].includes(k));message(other.length?'送れませんでした。下の方法でも申し込めます。':'赤い字の所を確かめてください。');if(other.length)showFallback();}
  else if(r.status===429){message('混み合っています。しばらくしてから、もう一度お試しください。急ぐ時は、下の方法でも申し込めます。');showFallback();status.focus();}
  else throw Error('');
 }catch(err){message('送信できませんでした。下の方法でも申し込めます。');showFallback();status.focus();}
 finally{busy=false;btn.disabled=false;}
});
document.querySelectorAll('[data-copy-review]').forEach(b=>{b.onclick=async()=>{if(!lastRows)lastRows=rowsOf(bodyNow());try{await navigator.clipboard.writeText(summary());message('内容をコピーしました。info@chiero.jp へ貼り付けて送ってください。');}catch{message('内容を選んでコピーしてください。');}};});

restore();refreshTopic();refreshFinal();form.hidden=false;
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
if(sticky&&'IntersectionObserver' in window){const seen=new Set();const io=new IntersectionObserver(es=>{es.forEach(e=>{e.isIntersecting?seen.add(e.target):seen.delete(e.target);});sticky.classList.toggle('is-hidden',seen.size>0);});['apply','fluid-hero','company'].forEach(i=>{const x=document.getElementById(i);if(x)io.observe(x);});}
})();
