// 会社名や紹介ページの番号、LINEの文章、計算結果をイベント値に含めない。
(()=>{
 if(location.origin!=='https://chiero.jp'||window.top!==window||navigator.webdriver||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
 try{if(/(?:^|[?&#])(qa|test|internal|staff|preview)(?:[=&]|$)/i.test(location.search+location.hash)||sessionStorage.getItem('chiero-tools-no-count')==='1'||localStorage.getItem('chiero-internal')==='1')return}catch{return}
 const names=['options','setup','cash','qr','page','sample','receive','calendar','bank','trunk','phone','tax','fund'];
 const arm=document.querySelector('#chiero-start [data-bank-copy]')?.dataset.bankCopy;
 const tracked=new Set();
 function record(k){
   if((k==='seen'||k==='bank')&&['a','b'].includes(arm)){
     if(tracked.has(k))return;
     tracked.add(k);k+='-'+arm;
   }
   if(window.__chieroGA&&window.dataLayer)(function(){window.dataLayer.push(arguments)})('event','owner_'+k,{transport_type:'beacon'});
   const f=document.createElement('iframe');f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.title='';f.referrerPolicy='origin';f.style.cssText='position:absolute;width:1px;height:1px;left:-9999px;border:0';f.src='/go/hp-tap/owner-'+k+'/';document.body.appendChild(f);setTimeout(()=>f.remove(),7000)
 }
 document.addEventListener('click',ev=>{
   if(!ev.isTrusted)return;
   const a=ev.target.closest?.('a[data-choice]');
   if(a&&names.includes(a.dataset.choice)){record(a.dataset.choice);return}
   const consent=ev.target.closest?.('aside button');
   if(consent&&consent.closest('#bank,#phone,#pro'))record(consent.closest('article').id+'ad');
 },true);
 function watch(selector,key){
   const el=document.querySelector(selector);if(!el||!('IntersectionObserver' in window))return;
   const io=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting||entry.intersectionRatio<0.5||document.hidden)return;
     io.disconnect();record(key)
   },{threshold:[0.5]});io.observe(el)
 }
 watch('#chiero-start [data-choice="bank"]','seen');
 watch('#bank .primary-bank h3','bankread');
})();
