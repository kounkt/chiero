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
 watch('#bank .pick h3','bankdirect');
})();
