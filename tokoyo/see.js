(() => {
  const tr=(ja,en)=>document.documentElement.lang==='en'?en:ja;
  const $=id=>document.getElementById(id);
  const query=new URLSearchParams(location.search);
  const w=WORKS.find(item=>item.slug.slice(0,3)===query.get('w'));
  const n=Number(query.get('points')), at=Number(query.get('at'));
  const title=document.querySelector('h1');
  if(!w || !Number.isInteger(n) || n<1 || n>w.n || !query.has('at') || !Number.isFinite(at) || at<0 || at>w.loop*TAU) {
    title.textContent=tr('この瞬間を開けませんでした','This moment is unavailable');
    $('still').hidden=true;
    return;
  }
  const name=document.documentElement.lang==='en'?OBS_EN[w.slug].gloss.split(' — ').pop():w.name;
  function show(count) {
    $('still').replaceChildren(TOKOYO_SHARE.render(w,count,at,false));
    document.body.classList.toggle('sparse',count<1000);
    $('dots').textContent=TOKOYO_SHARE.points(count);
    $('still').setAttribute('aria-label',title.textContent+' · '+$('dots').textContent);
  }
  show(n);
  $('try').hidden=true;
  const reveal=$('reveal');
  reveal.hidden=false;
  if(n===w.n)reveal.textContent=tr('題名を見る','Reveal the title');
  let original=false;
  reveal.onclick=()=>{
    title.textContent=name;
    original=!original;
    show(original?w.n:n);
    reveal.textContent=original?tr('届いた'+TOKOYO_SHARE.points(n)+'に戻す','Back to '+TOKOYO_SHARE.points(n))
      :tr('元の姿を見る','See original');
    $('try').href='../'+w.slug.slice(0,3)+'/?points='+n+'&at='+at+'&paused=1';
    $('try').textContent=tr('自分でも点を動かす','Try it yourself');
    $('try').hidden=false;
    if(n===w.n){reveal.hidden=true;$('try').focus();}
    $('again').hidden=false;
    TOKOYO_SHARE.bind($('again'),w,name,()=>({shown:()=>n,now:()=>at}));
  };
})();
