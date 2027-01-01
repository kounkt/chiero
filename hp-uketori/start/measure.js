// 紹介ページの受け取りや削除とは独立した、CHIEROの開業ガイド。計測を断っても表示する。
(()=>{
 const hero=document.querySelector('main#top .hero');
 const end=hero?.querySelector('.ob-d,ul.get')||hero?.querySelector('.ctan');
 const route=/^\/(?:hp\/[a-z]+|fukuoka)\/[a-z0-9]{4}\/$/;
 if(!end||location.pathname==='/fukuoka/plus/'||!route.test(location.pathname)||!document.getElementById('chiero-start')||document.getElementById('owner-quick'))return;
 const shop=location.pathname.startsWith('/fukuoka/');
 const box=document.createElement('aside');
 box.id='owner-quick';
 box.dataset.nosnippet='';
 box.setAttribute('aria-label','CHIEROの開業ガイド');
 box.style.cssText='box-sizing:border-box;max-width:430px;margin:14px 0 0;padding:10px 12px;border:1px solid #c6d8e7;border-radius:12px;background:#f5f9fc;color:#294968;text-align:left;font:500 14px/1.55 "Noto Sans JP",sans-serif;letter-spacing:0';
 const label=document.createElement('div');
 label.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:2px 8px;flex-wrap:wrap;margin-bottom:6px';
 label.innerHTML='<b>CHIEROの開業ガイド</b><span style="font-size:12px">リンク先に広告あり</span>';
 box.append(label);
 const links=document.createElement('div');
 links.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
 for(const [key,text] of [shop?['phone','電話受付を任せる']:['bank','法人口座の費用'],['pro','税理士の無料紹介']]){
   const a=document.createElement('a');
   a.href='/hp-uketori/start/guide/#'+key;
   a.dataset.quick=key;
   a.style.cssText='box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:4px;padding:8px 3px;min-height:44px;flex:1 1 143px;background:#fff;color:#104d81;border:1px solid #9db9d0;border-radius:8px;text-decoration:underline;text-underline-offset:3px;font-size:15px;font-weight:700;line-height:1.5';
   a.textContent=text+' →';
   links.append(a);
 }
 box.append(links);
 const style=document.createElement('style');
 style.textContent='@media print{#owner-quick{display:none!important}}#owner-quick a:focus-visible{outline:3px solid #ae1e23;outline-offset:2px}';
 box.append(style);end.after(box);
})();
// 会社名や紹介ページの番号、LINEの文章、計算結果をイベント値に含めない。
(()=>{
 if(location.origin!=='https://chiero.jp'||window.top!==window||navigator.webdriver||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
 try{if(/(?:^|[?&#])(qa|test|internal|staff|preview)(?:[=&]|$)/i.test(location.search+location.hash)||sessionStorage.getItem('chiero-tools-no-count')==='1'||localStorage.getItem('chiero-internal')==='1')return}catch{return}
 const names=['options','setup','cash','qr','page','sample','receive','calendar','bank','trunk','phone','tax','fund'];
 const arm=document.querySelector('#chiero-start [data-bank-copy]')?.dataset.bankCopy;
 const tracked=new Set();
 function record(k){
   if((k==='seen'||k==='bank')&&['c','d'].includes(arm)){
     if(tracked.has(k))return;
     tracked.add(k);k+='-'+arm;
   }
   if(window.__chieroGA&&window.dataLayer)(function(){window.dataLayer.push(arguments)})('event','owner_'+k,{transport_type:'beacon'});
   const f=document.createElement('iframe');f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.title='';f.referrerPolicy='origin';f.style.cssText='position:absolute;width:1px;height:1px;left:-9999px;border:0';f.src='/go/hp-tap/owner-'+k+'/';document.body.appendChild(f);setTimeout(()=>f.remove(),7000)
 }
 // 同じサイトの無料HPから直接進んだときだけ。紹介番号、広告URL、入力値は記録しない。
 let fromHP=false;
 if(['/hp-uketori/start/guide/','/free/invoice-calendar/factoring/'].includes(location.pathname)&&document.referrer){
   try{
     const src=new URL(document.referrer);
     if(src.origin===location.origin&&/(?:^|[?&#])(qa|test|internal|staff|preview)(?:[=&]|$)/i.test(src.search))return;
     fromHP=src.origin===location.origin&&/^\/(?:hp\/[a-z]+|fukuoka)\/[a-z0-9]{4}\/$/.test(src.pathname)&&src.pathname!=='/fukuoka/plus/';
   }catch{}
 }
 if(fromHP&&location.pathname==='/hp-uketori/start/guide/')record('hp-guide');
 function outgoing(e){
   if(!fromHP||!e.isTrusted||e.defaultPrevented||e.button!==(e.type==='auxclick'?1:0))return;
   const link=e.target.closest?.('.ad-action a');
   if(!link||link.protocol!=='https:')return;
   const asp={'www.rentracks.jp':'rt','px.a8.net':'a8','t.felmat.net':'felmat'}[link.hostname];
   if(asp)record('hp-'+asp);
 }
 document.addEventListener('click',outgoing);
 document.addEventListener('auxclick',outgoing);
 // 無料ツールから同じ用件の案内へ進んだ場合だけ、種類別に集計する。
 let tool='';
 if(location.pathname==='/hp-uketori/start/guide/' && document.referrer){
   try{
     const from=new URL(document.referrer),via={"/free/holiday-calendar/": "phone", "/free/closed-notice/": "phone", "/free/shop-calendar/": "phone", "/free/first-reply/": "phone", "/free/opening-day/": "bank", "/free/sns-start/": "phone", "/free/desk/founders/": "bank", "/free/ninku-invoice/": "bank", "/free/payment-match/": "pro"}[from.pathname];
     if(from.origin===location.origin && via && location.hash==='#'+via){
       tool=via;record('tool-'+tool);
     }
   }catch{}
 }
 document.addEventListener('click',ev=>{
   if(!ev.isTrusted)return;
   const q=ev.target.closest?.('#owner-quick a[data-quick]');
   if(q&&['bank','pro','phone'].includes(q.dataset.quick)){record('quick-'+q.dataset.quick);return}
   const a=ev.target.closest?.('a[data-choice]');
   if(a&&names.includes(a.dataset.choice)){record(a.dataset.choice);return}
   const consent=ev.target.closest?.('.ad-action a');
   if(consent&&consent.closest('#bank,#phone,#pro')){
     const topic=consent.closest('article').id;
     record(topic+'out');
     if(tool===topic){record('tool-'+topic+'out');tool=''}
   }
 },false);
 function watch(selector,key){
   const el=document.querySelector(selector);if(!el||!('IntersectionObserver' in window))return;
   const io=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting||entry.intersectionRatio<0.5||document.hidden)return;
     io.disconnect();record(key)
   },{threshold:[0.5]});io.observe(el)
 }
 watch('#chiero-start [data-choice="bank"]','seen');
 watch('#owner-quick','quick-seen');
 watch('#bank .pick h3','bankdirect');
})();
