/* Google アナリティクス（GA4）。広告の機能は使わない。扱いは /privacy/ の第2条。
   入れる・外すは tools/ga_tag.py。測定IDや設定を変える時は、このファイルだけを直す。 */
(()=>{
  'use strict';
  if(window.__chieroGA||location.origin!=='https://chiero.jp'||window.top!==window||navigator.webdriver||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
  // 社内の確認（?qa=1 など）は数えない
  try{
    if(/(?:^|[?&#])(qa|test|internal|staff|preview)(?:[=&]|$)/i.test(location.search+location.hash))sessionStorage.setItem('chiero-tools-no-count','1');
    if(sessionStorage.getItem('chiero-tools-no-count')==='1'||localStorage.getItem('chiero-internal')==='1')return;
  }catch{return}
  window.__chieroGA=1;
  const ID='G-ESYT6KHYYF';
  window.dataLayer=window.dataLayer||[];
  const gtag=function(){window.dataLayer.push(arguments)};
  // 広告は全地域で使わない。欧州・英国・スイスでは、統計の Cookie も使わない
  const NO={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  gtag('consent','default',{...NO,analytics_storage:'denied',region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH']});
  gtag('consent','default',{...NO,analytics_storage:'granted'});
  // URL の ? より後ろは、utm の印だけを残す（申込番号などを送らないため）
  const clean=u=>{try{const x=new URL(u),q=new URLSearchParams();x.searchParams.forEach((v,k)=>{if(/^utm_(source|medium|campaign|content|term|id)$/.test(k))q.set(k,v.slice(0,100))});const s=q.toString();return x.origin+x.pathname+(s?'?'+s:'')}catch{return ''}};
  gtag('js',new Date());
  gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'none',cookie_expires:15552000,page_location:clean(location.href),page_referrer:document.referrer?clean(document.referrer):''});
  // 無料の道具：使い始めた事と、保存・印刷・コピーなどをした事。入力の中身は送らない
  const once={},send=n=>()=>{if(once[n])return;once[n]=1;gtag('event',n,{tool_path:location.pathname})};
  addEventListener('tool-start',send('tool_start'));
  addEventListener('tool-export',send('tool_export'));
  // 相談・購入の入口を押した事。宛先の中身は送らない
  addEventListener('click',e=>{const a=e.target instanceof Element&&e.target.closest('a[href]');if(!a)return;
    const h=a.href,k=/^mailto:/i.test(h)?'mail':/^tel:/i.test(h)?'tel':/^https:\/\/(lin\.ee|line\.me)\//.test(h)?'line':/^https:\/\/(buy\.stripe\.com|checkout\.stripe\.com)\//.test(h)?'checkout':/^https:\/\/chiero\.jp\/go\//.test(h)?'go':'';
    if(k)gtag('event','contact_click',{contact_type:k,...(k==='go'?{go_path:new URL(h).pathname}:{})})},{capture:true,passive:true});
  // 動画編集の主ボタン（頁の中の申込欄へ移る）を押した事と、申込フォームの送信ができた事。入力の中身は送らない
  const MAIN={'/video-edit/':'#apply','/video-edit/short/':'#reply'}[location.pathname];
  if(MAIN)addEventListener('click',e=>{const a=e.target instanceof Element&&e.target.closest('a[href]');if(a&&a.getAttribute('href')===MAIN)gtag('event','cta_click',{cta:MAIN.slice(1)})},{capture:true,passive:true});
  addEventListener('form-sent',e=>{if(e.detail==='edit-form'||e.detail==='shr-f')gtag('event','form_sent',{form_id:e.detail})});
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(s);
})();
