'use strict';
(() => {
const id=x=>document.getElementById(x), q=id('query'),box=id('draft');
if(q){
 const entries=Array.from(document.querySelectorAll('.result'));
 const norm=v=>v.normalize('NFKC').toLowerCase().trim();
 const run=()=>{const v=norm(q.value);let n=0;for(const a of entries){const hay=norm(a.textContent+' '+a.dataset.filter);const hit=!!v&&v.split(/\s+/).every(x=>hay.includes(x));a.hidden=!hit;if(hit)n++}
 id('count').textContent=!v?'':n?n+'件の文例が見つかりました。':'一致する文例がありません。短い言葉で試してください。';
 id('groups').hidden=n>0;};
 q.addEventListener('input',run);run();
}
if(!box)return;
const info=id('status'),orig=box.defaultValue;
const text=()=>box.value.trim();
const get=()=>{if(!text()){info.textContent='文章を入力してください。';return false}return true};
box.addEventListener('input',()=>{info.textContent=''});
id('copy').addEventListener('click',async()=>{
 if(!get())return;
 try{await navigator.clipboard.writeText(text());info.textContent='コピーしました。'}
 catch{box.focus();box.select();info.textContent='本文を選択しました。端末のコピー操作をお使いください。'}
});
id('save').addEventListener('click',()=>{
 if(!get())return;
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text()],{type:'text/plain;charset=utf-8'}));
 a.href=u;a.download='chiero-'+box.dataset.code+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);
 info.textContent='保存先でテキストファイルをご確認ください。';
});
id('back').addEventListener('click',()=>{if(box.value===orig||confirm('書き換えた文章を消し、最初の文例に戻しますか？')){box.value=orig;info.textContent='最初の文例に戻しました。'}});
})();
