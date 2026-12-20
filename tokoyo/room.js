// The canvas and the clock share one time source. Paused works have no animation loop.
(() => {
  const $ = id => document.getElementById(id);
  const en = document.documentElement.lang === 'en';
  const tr = (ja,english) => en ? english : ja;
  const art = $('art'), fig = $('fig'), track = $('track'), rail = $('rail');
  const w = WORKS.find(x => x.slug === fig.dataset.work);
  const period = w.loop * TAU, seconds = w.loop*5, step = TAU/300;
  const wrap = t => (t % period + period) % period;
  const size = () => Math.max(100, Math.min(900, Math.round(art.clientWidth)));
  const full = () => fig.classList.contains('full') || document.fullscreenElement === fig;
  let k, voice, thinner, lastClock;
  function clock(t) {
    const phase = wrap(t) / period;
    $('tm').style.left = phase*100+'%';
    const value = (phase*seconds).toFixed(1);
    if (value === lastClock) return;
    lastClock = value;
    $('clock').textContent = value+' / '+seconds+tr(' 秒',' s');
    track.setAttribute('aria-valuenow',value);
    track.setAttribute('aria-valuetext',value+tr('秒',' seconds'));
  }
  function create(px) {
    return kami({...STYLE,...w, mount:art, size:px, step, formulaBand:$('plate').checked,
      deferFirstFrame:true, onFrame:clock});
  }
  art.replaceChildren();
  k = create(size());
  const state = new URLSearchParams(location.hash.includes("at=") ? location.hash.slice(1) : location.search);
  const atEntry = Number(state.get('at'));
  if (state.get('paused') === '1') k.hold();
  if (state.has('at') && Number.isFinite(atEntry) && atEntry>=0 && atEntry<=period) k.seek(atEntry);
  else if (Number.isFinite(w.at)) k.seek(w.at);
  else if (w.slug === '020_ikazuchi') k.seek(TAU*1.65);
  function setHold(on) {
    if (on) k.hold(); else k.release();
    $('hold').textContent = on ? tr('動かす','Play') : tr('止める','Pause');
    $('hold').setAttribute('aria-pressed',String(on));
    $('fs-play').textContent = $('hold').textContent;
    voice?.sync(on);
    clock(k.now());
  }
  $('fs-play').onclick = $('hold').onclick = () => setHold(!k.isHeld());
  art.addEventListener('tokoyo:holdchange',()=>setHold(k.isHeld()));
  art.addEventListener('tokoyo:play',()=>setHold(false));
  thinner = TSUMAMI.thin(null,()=>k,{n:w.n,cnt:$('cnt'),art,slug:w.slug});
  TSUMAMI.scale($('levels'),thinner,()=>k);
  TSUMAMI.scale($('fs-levels'),thinner,()=>k);
  function overlay(on) {
    k.compare(on);
    $('compare').setAttribute('aria-pressed',String(on));
    $('compare').textContent = on ? tr('重ねた姿を消す','Hide original') : tr('元の姿を重ねる','Overlay original');
  }
  function changed() {
    const reduced = k.shown() < w.n;
    $('compare').disabled = !reduced;
    if (!reduced) overlay(false);
    const lang = document.querySelector('.lang-link');
    lang.search = reduced ? '?points='+k.shown() : '';
  }
  art.addEventListener('tokoyo:pointschange',changed);
  $('compare').onclick = () => overlay($('compare').getAttribute('aria-pressed') !== 'true');
  const initial = Number(new URLSearchParams(location.search).get('points'));
  if (Number.isInteger(initial) && initial>=1 && initial<w.n) thinner.select(initial);
  else changed();
  if (k.shown()<w.n && state.get('overlay')==='1') overlay(true);
  TSUMAMI.carry(document.querySelector('.lang-link'),()=>k,period,$('compare'));
  voice = TSUMAMI.hear($('hear'),w,()=>k);
  setHold(k.isHeld());

  function jump(t) {
    k.clear(); k.seek(wrap(t)); clock(k.now());
  }
  track.addEventListener('keydown', e => {
    const moves = {ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10};
    if (!Object.hasOwn(moves,e.key) && e.key!=='Home' && e.key!=='End') return;
    e.preventDefault(); setHold(true);
    jump(e.key==='Home' ? 0 : e.key==='End' ? period-step : k.now()+moves[e.key]*3*step);
  });
  const at = e => {
    const r = rail.getBoundingClientRect();
    return Math.max(0, Math.min(period-step, (e.clientX-r.left)/r.width*period));
  };
  let drag = null, scheduled = 0, target;
  track.onpointerdown = e => {
    if (e.button !== 0 || drag !== null) return;
    drag = e.pointerId; track.setPointerCapture(drag); setHold(true); jump(at(e));
  };
  track.onpointermove = e => {
    if (drag !== e.pointerId) return;
    target = at(e);
    if (!scheduled) scheduled = requestAnimationFrame(()=>{ scheduled=0; jump(target); });
  };
  track.onpointercancel = track.onlostpointercapture = track.onpointerup = e => {
    if (drag !== e.pointerId) return;
    drag=null; cancelAnimationFrame(scheduled); scheduled=0;
    if (e.type==='pointerup') jump(at(e));
  };
  function redraw(px, force=false) {
    if (!force && px === k.size) return;
    const t = k.now(), held = k.isHeld();
    k.destroy(); k=create(px);
    k.setCount(thinner.count(),true,false);
    if (held) k.hold();
    k.seek(t);
    if ($('compare').getAttribute('aria-pressed')==='true') k.compare(true);
    setHold(held);
  }
  TSUMAMI.full($('full'),fig,px=>redraw(px || size()));
  new ResizeObserver(()=>{ if (!full() && art.clientWidth) redraw(size()); }).observe(art);
  $('plate').onchange = ()=>redraw(k.size,true);

  const formula = $('formula');
  formula.textContent=k.src;
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(k.src);
      $('copy').textContent=tr('コピーしました','Copied');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(formula);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
      $('copy').textContent=tr('選択した式をコピーしてください','Copy the selected equation');
    }
    setTimeout(()=>$('copy').textContent=tr('式をコピー','Copy the equation'),2400);
  };
  if (window.TOKOYO_SHARE) {
    const name = en ? document.querySelector('.gloss').textContent.split(' — ').pop() : w.name;
    const top = document.createElement('button');
    top.id = 'room-share';
    document.querySelector('.room-top').insertBefore(top,document.querySelector('.lang-link'));
    TOKOYO_SHARE.bind(top,w,name,()=>k,$('compare'));
    TOKOYO_SHARE.bind($('share'),w,name,()=>k,$('compare'));
    const prompt = () => {
      const n = k.shown().toLocaleString('en-US');
      $('share').lastChild.textContent = k.shown() < w.n
        ? tr(n+'点をシェア','Share '+n+(k.shown()===1?' point':' points'))
        : tr('この瞬間をシェア','Share this moment');
    };
    art.addEventListener('tokoyo:pointschange',prompt);
    prompt();
  } else {
    $('share').onclick = () => navigator.clipboard?.writeText(location.href);
  }
  if (crypto.subtle) crypto.subtle.digest('SHA-256',new TextEncoder().encode(k.src)).then(buf=>{
    const hash = [...new Uint8Array(buf)].map(v=>v.toString(16).padStart(2,'0')).join('');
    if ($('sha').textContent.trim() !== 'sha256:'+hash)
      $('warn').textContent = tr('表示中の式と記録した指紋が一致しません。','The equation does not match the recorded fingerprint.');
  });
})();
