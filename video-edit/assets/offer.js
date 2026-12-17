'use strict';
(() => {
  const form = document.querySelector('#consult');
  const choice = document.querySelector('#use');
  const draft = document.querySelector('#outline');
  const status = document.querySelector('#status');
  const button = form.querySelector('button');
  const show = () => {
    const lines = choice.selectedOptions[0].dataset.lines.split('|');
    draft.querySelectorAll('li').forEach((item,i) => item.textContent = lines[i]);
    form.querySelector('output').textContent = choice.value;
  };
  choice.addEventListener('change', show);
  show();
  const bar = document.querySelector('.dock');
  const update = () => {
    bar.hidden = document.querySelector('.hero').getBoundingClientRect().bottom > 0 ||
      document.querySelector('#ask').getBoundingClientRect().top < innerHeight + 12;
  };
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  update();
  const note = document.querySelector('#note');
  const tell = msg => { status.textContent=msg; status.focus(); };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if(button.disabled) return;
    const f = new FormData(form);
    const name = f.get('name').trim();
    if(!name){tell('お名前を入力してください。');return;}
    const body = {
      name,email:f.get('email').trim(),plan:'consult',consent:f.has('consent'),
      topic:'【'+form.dataset.label+'】'+choice.value+'の見積もりと納期を知りたいです。\n'+note.value.trim(),
      length:'15秒',monthly:'',reference_url:'',channel_url:'',portfolio_ok:'ng',website:f.get('website')
    };
    button.disabled=true;
    status.textContent='送信しています…';
    try {
      const res=await fetch(form.dataset.api+'/apply',{
        method:'POST',mode:'cors',cache:'no-store',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(body),signal:AbortSignal.timeout(25000)
      });
      if(res.status===400 || res.status===429) {
        button.disabled=false;
        tell(res.status===400?'入力した名前とメールアドレスをご確認ください。':'しばらく時間をおいてからお試しください。');
        return;
      }
      const result=await res.json();
      if(!res.ok || !result.ok || !result.receipt) throw Error();
      form.reset();form.hidden=true;
      tell('ご相談を受け付けました。受付番号 '+result.receipt+'。'+(result.mail==='queued'?'受付メールの送信待ちです。':'')+'2営業日以内にメールでお返事します。');
    } catch {
      tell('送信結果を確認できませんでした。再送せず、受付メールをご確認ください。届かないときは info@chiero.jp に受付状況をお問い合わせください。');
    }
  });
  form.hidden=false;
})();
