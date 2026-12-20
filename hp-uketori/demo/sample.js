'use strict';
const node = id => document.getElementById(id);
const original = node('notice').textContent;
const next = node('notice').dataset.new;
let changed = false;
node('toggle').addEventListener('click', () => {
  changed = !changed;
  node('notice').textContent = changed ? next : original;
  node('edited').textContent = changed ? next : original;
  node('toggle').textContent = changed ? '元の文に戻す' : '次のお知らせに切り替える';
});
const fee = 3300;
const yen = n => n.toLocaleString('ja-JP') + '円';
function compute(){
  const fields = [node('current'),node('remain')];
  const result = node('result');
  const values = fields.map(el => el.value.trim().normalize('NFKC'));
  if (values.some(s=>s!=='' && !/^([0-9]{1,8}|[0-9]{1,3}(,[0-9]{3}){1,2})$/.test(s))) {
    result.textContent = '金額は0円から99,999,999円までの整数で入力してください。'; return;
  }
  if (values.includes('')) {result.textContent='両方の月額を入れると差額が出ます。';return;}
  const [now,keep] = values.map(s=>Number(s.replaceAll(',','')));
  if(Math.max(now,keep)>99999999){result.textContent='金額は0円から99,999,999円までの整数で入力してください。';return;}
  const diff = now-keep-fee;
  result.textContent = '変更後は月'+yen(keep+fee)+'。'+(diff===0?'今と同額です。':'今より月'+yen(Math.abs(diff))+(diff>0?'安くなります。':'高くなります。'));
}
['current','remain'].forEach(id=>node(id).addEventListener('input',compute));
node('reset').addEventListener('click',()=>{node('current').value='';node('remain').value='';compute();node('current').focus()});
