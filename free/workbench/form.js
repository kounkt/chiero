'use strict';
(()=>{
const q=s=>document.querySelector(s);
const list=Array.from(document.querySelectorAll('input'));
const variants=Array.from(document.querySelectorAll('[data-choice]'));
const msg=q('#msg'),result=q('#result'), copy=q('#copy');
let current=0;
function render(){
  const values=list.map(el=>el.value.trim());
  const complete=values.every(Boolean);
  result.value=variants[current].dataset.choice.replace(/\{(\d+)\}/g,(_,i)=>values[i]||'［'+list[i].dataset.field+'］');
  msg.textContent=complete?'':'空欄の項目を入力してください。';
  copy.disabled=!complete;
}
variants.forEach((b,i)=>b.onclick=()=>{
 current=i;
 variants.forEach((v,j)=>v.setAttribute('aria-pressed',String(j===current)));
 render();
});
list.forEach(el=>el.addEventListener('input',render));
q('#clear').onclick=()=>{list.forEach(e=>e.value='');render();list[0].focus()};
q('#restore').onclick=()=>{list.forEach(e=>e.value=e.defaultValue);render()};
copy.onclick=async()=>{
 const text=result.value;
 try{
   await navigator.clipboard.writeText(text);
   if(text===result.value)msg.textContent='コピーしました。送信前に内容をご確認ください。';
 }catch{
   result.focus();result.select();result.setSelectionRange(0,result.value.length);
   msg.textContent='文章を選択しました。端末のコピー機能をお使いください。';
 }
};
render();
})();
