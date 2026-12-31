// 会社名や紹介ページの番号、LINEの文章、計算結果をイベント値に含めない。
(()=>{
 if(location.origin!=='https://chiero.jp'||window.top!==window||navigator.webdriver||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
 try{if(/(?:^|[?&#])(qa|test|internal|staff|preview)(?:[=&]|$)/i.test(location.search+location.hash)||sessionStorage.getItem('chiero-tools-no-count')==='1'||localStorage.getItem('chiero-internal')==='1')return}catch{return}
 const names=['options','setup','cash','qr','page','sample','receive','calendar'];
 document.addEventListener('click',ev=>{
   const a=ev.target.closest?.('a[data-choice]');if(!a||!ev.isTrusted)return;
   const k=a.dataset.choice;if(!names.includes(k))return;
   if(window.__chieroGA&&window.dataLayer)(function(){window.dataLayer.push(arguments)})('event','owner_'+k,{transport_type:'beacon'});
   const f=document.createElement('iframe');f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.title='';f.referrerPolicy='origin';f.style.cssText='position:absolute;width:1px;height:1px;left:-9999px;border:0';f.src='/go/hp-tap/owner-'+k+'/';document.body.appendChild(f);setTimeout(()=>f.remove(),7000)
 },true);
})();
