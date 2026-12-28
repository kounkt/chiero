/* 何点で、見える？ — 同じ式・同じ点の選び方（kami.js）で、1点から4万点まで増やしていく。
   毎日、世界中で同じ五体が出る（日付が種）。記録はこの端末の中だけに残し、点数は外へ送らない。 */
(() => {
  const en = document.documentElement.lang === 'en';
  const tr = (ja,e) => en ? e : ja;
  const $ = id => document.getElementById(id);
  const num = n => n.toLocaleString('en-US');
  const POOL = [
    ['001','くらげ','Jellyfish'],['011','蝶','Butterfly'],['026','エイ','Ray'],['048','タツノオトシゴ','Seahorse'],
    ['057','とんぼ','Dragonfly'],['031','龍','Dragon'],['027','いか','Squid'],['028','さめ','Shark'],
    ['032','へび','Snake'],['047','クリオネ','Sea angel'],['049','イソギンチャク','Sea anemone'],['003','巻き貝','Spiral shell'],
    ['059','くじらの尾','Whale’s tail'],['066','もみじの葉','Maple leaf'],['064','砂時計','Hourglass'],['062','風鈴','Wind chime'],
    ['077','松の木','Pine tree'],['078','富士山','Mount Fuji'],['083','眠る虎','Sleeping tiger'],['063','孔雀','Peacock']
  ].map(([id,ja,e]) => ({id, label:tr(ja,e), work:WORKS.find(w => w.slug.startsWith(id+'_'))})).filter(p => p.work);
  const ROUNDS = 5, FULL = 40000, SECONDS = 26;
  const day = d => Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) - Date.UTC(2026,11,28)) / 864e5) + 1;
  const today = Math.max(1, day(new Date()));

  function random(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
  }
  function shuffle(list,r) {
    const a = list.slice();
    for (let i=a.length-1; i>0; i--) { const j = Math.floor(r()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; }
    return a;
  }

  let k = null, raf = 0, rounds = [], at = 0, found = [], daily = true, started = 0, elapsed = 0, count = 1, last = 0;
  const stage = $('stage');
  // 二度押しと、キーの押しっぱなしで次の画面まで進まないようにする
  let lock = 0;
  const settle = () => { lock = performance.now() + 420; };
  const press = f => e => { if (e.detail > 1 || performance.now() < lock) return; settle(); f(e); };
  addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }, true);

  const KEY = 'tokoyo-find';
  const valid = r => r && POOL.some(p => p.id === r.id) && Number.isInteger(r.n) && r.n >= 1 && r.n <= FULL
    && Number.isFinite(r.at) && r.at >= 0 && typeof r.ok === 'boolean';
  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      return v?.day === today && Array.isArray(v.list) && v.list.length <= ROUNDS && v.list.every(valid) ? v.list : [];
    } catch { return []; }
  }
  // seen＝答える前に見た点の数。読み込み直しても、1点には戻さない
  const save = (seen=1) => { if (daily) try { localStorage.setItem(KEY,JSON.stringify({day:today,list:found,seen})); } catch {} };
  function seen() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); return v?.day === today && Number.isInteger(v.seen) ? Math.min(FULL,Math.max(1,v.seen)) : 1; }
    catch { return 1; }
  }
  addEventListener('pagehide', () => { if (!$('play').hidden && at === found.length) save(count); });

  function mount(piece) {
    k?.destroy();
    stage.replaceChildren();
    const size = Math.max(280, Math.round(stage.clientWidth));
    k = kami({...STYLE,...piece.work,mount:stage,size,dpr:Math.min(2,Math.max(1,devicePixelRatio||1)),
      formulaBand:false,seal:false,grid:false,deferFirstFrame:true});
    k.setCount(1,true,false);
    k.seek(piece.at);
  }
  const say = s => { $('say').textContent = s; };
  const show = n => { $('n').textContent = num(n) + tr(' 点', n===1 ? ' point' : ' points'); };

  function grow(ms) {
    if (!last) last = ms;
    elapsed += Math.min(100, ms-last); last = ms;
    const next = Math.min(FULL, Math.max(1, Math.round(Math.pow(FULL, elapsed/1000/SECONDS))));
    if (next !== count) { count = next; k.setCount(count,true,k.isHeld()); show(count); }
    if (count >= FULL) return ask();
    raf = requestAnimationFrame(grow);
  }
  function run() { last = 0; $('see').hidden = false; $('choices').hidden = true; say(''); raf = requestAnimationFrame(grow); $('see').focus({preventScroll:true}); }

  function next() {
    const piece = rounds[at];
    count = daily ? seen() : 1; elapsed = Math.log(count)/Math.log(FULL)*SECONDS*1000;
    mount(piece); k.setCount(count,true,k.isHeld()); show(count);
    $('step').textContent = (at+1) + ' / ' + ROUNDS;
    $('forward').hidden = true;
    const box = $('choices');
    box.replaceChildren(...piece.options.map(p => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = p.label;
      b.onclick = press(() => answer(p));
      return b;
    }));
    run();
  }
  function ask() {
    settle();
    save(count);
    cancelAnimationFrame(raf);
    $('see').hidden = true; $('choices').hidden = false;
    say(tr('何が見えましたか。','What do you see?'));
    $('choices').querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  }
  // 答えは一度だけ。外れたら、その姿は「見えなかった」になる
  function answer(p) {
    const piece = rounds[at], ok = p.id === piece.id;
    found.push({id:piece.id, n:count, at:k.now(), ok});
    save();
    $('choices').hidden = true;
    k.setCount(FULL,true,k.isHeld()); show(FULL);
    say(ok ? tr(num(count)+'点で見抜きました。'+piece.label+'です。', piece.label+'! You saw it with '+num(count)+(count===1?' point.':' points.'))
      : tr('正解は、'+piece.label+'でした。','It was: '+piece.label+'.'));
    const f = $('forward');
    f.textContent = at+1 < ROUNDS ? tr('次の姿へ','Next') : tr('結果を見る','See your result');
    f.hidden = false; f.focus({preventScroll:true});
  }

  function still(r) {
    const w = POOL.find(p => p.id === r.id).work;
    const cv = document.createElement('canvas'); cv.width = cv.height = 320;
    const g = cv.getContext('2d');
    g.fillStyle = '#0b0b0d'; g.fillRect(0,0,320,320);
    const art = TOKOYO_SHARE.render({...w,grid:false},FULL,r.at,false);
    g.drawImage(art,0,(320-320*art.height/art.width)/2,320,320*art.height/art.width);
    art.width = art.height = 0;
    return cv;
  }
  function finish(list) {
    cancelAnimationFrame(raf); k?.destroy(); k = null; stage.replaceChildren();
    const hit = list.filter(r => r.ok), sum = hit.reduce((s,r) => s+r.n,0), rest = hit.length*FULL-sum;
    $('play').hidden = true; $('intro').hidden = true; $('result').hidden = false;
    // 語の途中で行が割れないよう、まとまりごとに置く
    const lines = (id,parts) => $(id).replaceChildren(...parts.map(s => { const e = document.createElement('span'); e.className = 'keep'; e.textContent = s; return e; }));
    const all = hit.length === ROUNDS;
    lines('total', !hit.length ? [tr('今日の姿は、','Today’s five '),tr('隠れたままでした。','stayed hidden.')]
      : en ? ['You saw '+(all?'all five':hit.length+' of 5')+' ','with '+num(sum)+(sum===1?' point.':' points.')]
      : [num(sum)+'点で、',(all?'五つとも':'五つのうち'+hit.length+'つが')+'見えた。']);
    lines('rest', !hit.length ? [tr('また明日、','Five new shapes '),tr('別の五つが出ます。','arrive tomorrow.')]
      : en ? ['Your eyes filled in ','the other '+num(rest)+'.'] : ['残りの'+num(rest)+'点は、','あなたの目が補いました。']);
    $('list').replaceChildren(...list.map(r => {
      const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
      a.href = '../'+r.id+'/?points='+r.n+'&at='+Number(r.at.toFixed(7))+'&paused=1';
      b.textContent = POOL.find(p => p.id === r.id).label; s.textContent = r.ok ? num(r.n)+tr(' 点',r.n===1?' point':' points') : tr('見えなかった','Missed');
      a.append(still(r),b,s); li.append(a); return li;
    }));
    const url = 'https://chiero.jp/tokoyo/'+(en?'en/':'')+'find/';
    // 答えは書かない。点の数だけを渡す
    const text = tr('常世 '+(daily?today+'日目':'')+'　何点で、見える？\n','TOKOYO '+(daily?'day '+today:'')+' — How many points before you see it?\n')
      + list.map(r => r.ok ? num(r.n) : '—').join(' · ')+'\n'+url;
    $('send').onclick = async () => {
      try {
        if (navigator.share) await navigator.share({text});
        else { await navigator.clipboard.writeText(text); $('sent').textContent = tr('結果を写しました。貼り付けて送れます。','Copied. Paste it anywhere.'); }
      } catch (e) { if (e.name !== 'AbortError') $('sent').textContent = text; }
    };
    $('total').focus({preventScroll:true}); scrollTo(0,0);
  }

  function begin(isDaily) {
    daily = isDaily; found = isDaily ? load() : []; at = found.length;
    if (at === ROUNDS) return finish(found);
    const r = random(isDaily ? today*7919+17 : (Math.random()*4294967295)>>>0);
    for (let i=0;i<8;i++) r();
    // 二十の姿を四日で一巡する。巡りの境目でも、前の日と同じ姿は出さない
    let picks;
    if (isDaily) {
      const turn = Math.floor((today-1)*ROUNDS/POOL.length), start = ((today-1)*ROUNDS) % POOL.length;
      let order = [], before = [];
      for (let t=0; t<=turn; t++) {
        const a = shuffle(POOL,random(t*7919+31)), head = a.filter(p => !before.includes(p)).slice(0,ROUNDS);
        order = [...head,...a.filter(p => !head.includes(p))];
        before = order.slice(-ROUNDS);
      }
      picks = order.slice(start,start+ROUNDS);
    } else picks = shuffle(POOL,r).slice(0,ROUNDS);
    rounds = picks.map(p => ({...p, at:r()*p.work.loop*TAU,
      options:shuffle([p,...shuffle(POOL.filter(q => q.id !== p.id),r).slice(0,3)],r)}));
    $('intro').hidden = true; $('result').hidden = true; $('play').hidden = false; $('sent').textContent = '';
    dispatchEvent(new Event('tool-start'));
    next();
  }

  $('start').onclick = press(() => begin(true));
  $('again').onclick = press(() => begin(false));
  $('more').onclick = press(() => begin(false));
  // 「結果を見る」の二度押しで、下から出た一覧の作品へ飛ばないようにする
  $('list').addEventListener('click', e => { if (e.detail > 1 || performance.now() < lock) e.preventDefault(); });
  $('kept').onclick = press(() => { daily = true; finish(load()); });
  $('see').onclick = press(ask);
  $('forward').onclick = press(() => {
    at++;
    if (at < ROUNDS) return next();
    finish(found);
    // 五つ目まで見た事だけを数える（assets/ga.js の tool_export）。点数と答えは送らない
    dispatchEvent(new Event('tool-export'));
  });
  // 感想の一押し。押した事だけを統計（GA4）に送る。GA4 が動いていない人からは何も送らない
  for (const [id,name] of [['want','find_want_yes'],['pass','find_want_no']]) $(id).onclick = () => {
    if (window.__chieroGA) (function(){ dataLayer.push(arguments); })('event',name,{tool_path:location.pathname});
    $('ask').hidden = true; $('thanks').hidden = false;
  };
  addEventListener('visibilitychange', () => { last = 0; });
  $('day').textContent = tr(today+'日目','Day '+today);
  const kept = load();
  if (kept.length === ROUNDS) { $('kept').hidden = false; $('more').hidden = false; }
  else { if (kept.length) $('start').textContent = tr('続きから','Continue'); $('start').hidden = false; }
})();
