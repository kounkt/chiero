/* Compose locally. Only the visitor can send a message in their mail app. */
(()=>{
 const $=id=>document.getElementById(id),work=$('work'),purpose=$('purpose');
 if(!work||!purpose)return;
 const en=document.documentElement.lang==='en',show=document.body.classList.contains('venue'),l=(j,e)=>en?e:j;
 const initial=(new URLSearchParams(location.search).get('work')||'').match(/^(\d{3})(?:\s|$)/)?.[1];
 if(initial&&[...work.options].some(o=>o.value===initial))work.value=initial;
 const state=$('status'),links=[...document.querySelectorAll('main>nav a:last-child,[data-other]')];
 function update(){
  const n=work.value, name=work.selectedOptions[0].textContent,mode=purpose.value;
  const label=$('selected-work'),other=n&&!['001','006','026'].includes(n);
  label.hidden=!n;label.textContent=n?l('ご希望の作品　','Work of interest · ')+name:'';
  if(n){const a=document.createElement('a');a.href='../'+n+'/';a.textContent=l('作品を見る ↗','View work ↗');label.append('　',a)}
  $('edition-help').hidden=show||!other;
  for(const a of links){const url=new URL(a.href);if(n)url.searchParams.set('work',name);else url.searchParams.delete('work');a.href=url.href}
  let lines=[l('CHIERO様','Hello CHIERO,'),'',l('常世について、次の内容で相談を希望します。','I would like to enquire about TOKOYO.'),mode];
  if(!show||purpose.selectedIndex!==3||n)lines.push(name);
  if(n)lines.push('https://chiero.jp/tokoyo/'+(en?'en/':'')+n+'/');
  for(const el of document.querySelectorAll('[data-line]'))if(el.value.trim())lines.push(el.dataset.line+'　'+el.value.trim());
  lines.push('',l('ご質問・ご希望','Questions or requests'),'');
  $('manual').value=lines.join('\n');$('manual').hidden=true;state.textContent='';
  $('draft').href='mailto:info@chiero.jp?subject='+encodeURIComponent('TOKOYO / '+mode+(n?' / '+name:''))+'&body='+encodeURIComponent(lines.join('\r\n'));
 }
 for(const id of ['brief','copy-draft','copy'])$(id).hidden=false;
 $('brief').addEventListener('input',update);$('brief').addEventListener('change',update);
 async function copy(draft){const value=draft?$('manual').value:'info@chiero.jp';try{await navigator.clipboard.writeText(value);state.textContent=l('コピーしました。','Copied.')}catch{if(!draft){const r=document.createRange();r.setStart($('copy').parentNode.firstChild,0);r.setEnd($('copy').parentNode.firstChild,value.length);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);state.textContent=l('選択したアドレスをコピーしてください。','Copy the selected address.');return}const e=$('manual');e.hidden=false;e.focus();e.select();state.textContent=l('手動でコピーできます。宛先は info@chiero.jp です。','Copy manually and address your email to info@chiero.jp.')}}
 $('copy-draft').onclick=()=>copy(true);$('copy').onclick=()=>copy(false);
 if($('print')){$('print').hidden=false;$('print').onclick=()=>window.print()}
 update();
})();
