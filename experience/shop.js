(()=>{
 const get=id=>document.getElementById(id);
 function reveal(){
   const row=get(location.hash.slice(1));
   if(row?.matches('details.choice')){row.open=true;requestAnimationFrame(()=>row.scrollIntoView({behavior:'instant'}))}
 }
 window.addEventListener('hashchange',reveal);reveal();
 if(new URLSearchParams(location.search).get('result')==='return'){
   const dest=get(location.hash.slice(1)),msg=get('returned');
   msg.hidden=false;
   if(dest?.matches('details.choice')) dest.querySelector('summary').after(msg);
   else get('order').prepend(msg);
   msg.setAttribute('role','status');
 }
 const seen=new Set();
 function record(event,sku){
   const tag=event+sku;
   if(!seen.has(tag)&&window.__chieroGA&&window.dataLayer){
    seen.add(tag);(function(){window.dataLayer.push(arguments)})('event',event,{item_id:sku})
   }
 }
 document.querySelectorAll('details.choice').forEach(r=>r.addEventListener('toggle',()=>{if(r.open)record('story_detail','ST27-'+r.id)}));
 document.querySelectorAll('[data-code]').forEach(a=>a.addEventListener('click',()=>record('story_mail',a.dataset.code)));
 let job,end;
 const btn=get('start'),timer=get('seconds');
 function reset(label){clearInterval(job);job=null;btn.textContent='練習を始める';timer.textContent=label}
 btn.onclick=()=>{
   if(job){reset('30秒');return}
   record('story_trial','ST27-S3');
   end=Date.now()+30000;btn.textContent='やり直す';timer.textContent='30秒';
   job=setInterval(()=>{const left=Math.ceil((end-Date.now())/1000);if(left<=0)reset('終了');else timer.textContent=left+'秒'},150)
 };
})();
