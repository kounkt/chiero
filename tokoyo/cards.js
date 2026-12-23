/* 共通カード。画面外では式と操作状態だけを持ち、描画は kami.lazy に任せる。

   一覧は見る場（2026-09-28 改装）:
     カードに置くのは 画・題・観測番号・点の操作と共有。
     止める・全画面・聴く・式は作品の頁にある。一覧で同じ札を49回並べない。
     画に触れると点が半分になり、つまみで1点ずつ調整できる。

   赤は一画面に一点（DIRECTIVE §0）:
     一覧では落款を消して作り、**いま見ている一体にだけ**付ける。
     見ている＝マウスの下の一体、キーボードで入った一体、それ以外は画面の中心にいちばん近い一体。 */
const TOKOYO_CARD = (() => {
  const EN = document.documentElement.lang === 'en';
  const t = (ja,en) => EN ? en : ja;

  const cards = new Set();
  const pause = document.getElementById('pause-gallery');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  function setPaused(value) {
    paused = value;
    for (const {k, voice} of cards) {
      paused ? k.hold() : k.release();
      voice?.sync(paused);
    }
    if (pause) {
      pause.hidden = false;
      pause.textContent = paused ? t('すべて動かす','Play all') : t('すべて止める','Pause all');
      pause.setAttribute('aria-pressed',String(paused));
      pause.title = pause.textContent;
    }
  }
  if (pause) pause.onclick = () => setPaused(!paused);
  motion.addEventListener?.('change', () => { if (motion.matches) setPaused(true); });
  setPaused(paused);
  let current = null, hover = null, queued = false;
  const setCurrent = c => {
    if (c === current) return;
    current = c;
    for (const x of cards) {
      if (x.shore) x.shore.classList.toggle('signed', x === c);
      else x.k.setSeal(x === c);
    }
  };
  const nearest = () => {
    const cx = innerWidth / 2, cy = innerHeight / 2;
    let best = null, bd = Infinity;
    for (const x of cards) {
      const r = x.box.getBoundingClientRect();
      if (!r.width || r.bottom <= 0 || r.top >= innerHeight) continue;
      const d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
      if (d < bd) { bd = d; best = x; }
    }
    return best;
  };
  const update = () => { queued = false; if (!hover) setCurrent(nearest()); };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  function watch(entry) {
    cards.add(entry);
    if (paused) entry.k.hold(); else entry.k.release();
    entry.fig.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = entry; setCurrent(entry); } });
    entry.fig.addEventListener('pointerleave', () => { if (hover === entry) { hover = null; queue(); } });
    entry.fig.addEventListener('focusin', () => setCurrent(entry));
    queue();
    return () => {
      cards.delete(entry);
      if (current === entry) current = null;
      if (hover === entry) hover = null;
      queue();
    };
  }

  function mount(w, fig, o={}) {
    const root = o.root || './', obs = o.obs || {}, no = w.slug.slice(0,3);
    const name = EN ? (obs.gloss || w.name).split(' — ').pop() : w.name;
    fig.classList.add('tokoyo-card'); fig.dataset.work = w.slug;
    fig.replaceChildren(); // Replace the static fallback in one synchronous turn.
    const box = document.createElement('div'); box.className = 'art-box';
    fig.append(box);
    const fittedSize=()=>Math.max(160,Math.min(o.size||500,Math.round(box.getBoundingClientRect().width)||(o.size||500)));
    let renderSize=fittedSize();
    const k = kami.lazy({...STYLE,...w,mount:box,size:renderSize,step:TAU/300,formulaBand:false,seal:false,onFrame:o.onFrame});
    const resizeEye=new ResizeObserver(()=>{
      const next=fittedSize();if(next!==renderSize){renderSize=next;k.resize(next);}
    });resizeEye.observe(box);
    // 雷は暗い時刻から始まる。入口では枝が現れた時刻を示し、停止表示でも姿を見せる。
    if(o.at != null)k.seek(o.at);
    else if(Number.isFinite(w.at))k.seek(w.at);
    else if (w.slug === '020_ikazuchi') k.seek(TAU * 1.65);
    const bar = document.createElement('div'); bar.className = 'card-bar';
    const title = document.createElement('a'); title.href=root+no+'/'; title.className='card-title';
    const nm = document.createElement('span'); nm.textContent=name;
    const num = document.createElement('small'); num.textContent=t('観測 ','Observation ')+no;
    title.append(nm,num);
    title.setAttribute('aria-label',t(name+'の作品ページへ','Open '+name));
    bar.append(title);
    const thinner = TSUMAMI.thin(null, () => k, {n:w.n, art:box, slug:w.slug});
    TSUMAMI.scale(bar,thinner,()=>k);
    box.setAttribute('aria-describedby',o.shore?'shore-title':'work-title-'+no);
    const path = title.getAttribute('href');
    const sync = () => {
      title.href = path + (k.shown()<w.n ? '?points='+k.shown() : '');
      if (o.head) {
        const compare = document.getElementById('cover-compare');
        if (compare) {
          compare.hidden = k.shown()===w.n;
          if (k.shown()===w.n) { k.compare(false); compare.setAttribute('aria-pressed','false'); compare.textContent = t('元の姿を重ねる','Overlay original'); }
        }
        const go = document.getElementById('enter');
        if (go) go.href = title.href;
      }
    };
    box.addEventListener('tokoyo:pointschange',sync);
    if (o.head) {
      const compare = document.createElement('button');
      compare.id = 'cover-compare';
      compare.hidden = true; compare.type='button';
      compare.textContent = t('元の姿を重ねる','Overlay original');
      compare.setAttribute('aria-pressed','false');
      compare.onclick = () => {
        const on = compare.getAttribute('aria-pressed') !== 'true';
        compare.setAttribute('aria-pressed',String(on));
        compare.textContent = on ? t('重ねた姿を消す','Hide original') : t('元の姿を重ねる','Overlay original');
        k.compare(on);
      };
      fig.append(compare);
    }
    const overlay = o.head ? fig.querySelector('#cover-compare') : null;
    TSUMAMI.carry(title,()=>k,TAU*(w.loop||1),overlay);
    if (o.head && document.getElementById('enter')) TSUMAMI.carry(document.getElementById('enter'),()=>k,TAU*(w.loop||1),overlay);
    if (window.TOKOYO_SHARE) {
      const button = (o.head && document.getElementById('shore-share')) || document.createElement('button');
      if (o.head) {
        button.id = 'shore-share';
        document.getElementById('shore-audio').after(button);
      } else {
        button.className = 'piece-share';
        bar.append(button);
      }
      TOKOYO_SHARE.bind(button,w,name,()=>k,overlay,!o.head);
    }
    fig.append(bar);
    fig.setAttribute('aria-label',t('観測 ','Observation ')+no+' '+name);
    const titleId=o.shore?'shore-title':'work-title-'+no; title.id=titleId; bar.querySelector('input').setAttribute('aria-describedby',titleId);
    const entry={fig, box, k, shore:o.shore};
    const unwatch = watch(entry);
    return {k, thinner, entry, destroy() {
      unwatch(); resizeEye.disconnect(); entry.voice?.destroy(); k.destroy();
    }};
  }

  function home(cover) {
    const observations=EN?OBS_EN:OBS, chapters=EN?CHAPTERS_EN:CHAPTERS;
    const build=(slug,host,head=false)=>{const w=WORKS.find(w=>w.slug===slug);if(!w)return;
      const fig=head?host:(document.getElementById('work-'+slug.slice(0,3))||document.createElement('figure'));if(!head){fig.id='work-'+slug.slice(0,3);if(!fig.parentNode)host.append(fig);}
      mount(w,fig,{obs:observations[slug],head,size:head?640:500});};
    if (cover) cover();
    else build('001_kurage',document.getElementById('hero'),true);
    // 応募用短編の四作（tools/export_film.mjs CAST）。水母は上のヒーローに置く。
    const featured=['026_ei','020_ikazuchi','006_mayu'];
    for(const slug of featured)build(slug,document.getElementById('works'));
    const marumi=["076_utatane","077_kazemachi","078_asafuji","079_mejiro","080_kakitsubata","081_umetotsubaki","082_jarejishi","083_nemuritora"];
    for(const slug of marumi)build(slug,document.getElementById('marumi'));
    const nagori=["073_hinoutsuwa","074_kane","075_mainoato"];
    for(const slug of nagori)build(slug,document.getElementById('nagori'));
    const presence=["070_takinoiki","071_kazenotsunahiki","072_ippikime"];
    for(const slug of presence)build(slug,document.getElementById('presence'));
    const screens=["067_yukishizuri","068_uzunowatashi","069_hananokodama"];
    for(const slug of screens)build(slug,document.getElementById('screens'));
    const third=["057_tonbo","058_mon","059_obi","060_asa","061_ito","062_furin","063_kujaku","064_suna","065_ame","066_youmyaku"];
    for(const slug of third)build(slug,document.getElementById('third'));
    const additions=["050_honami","051_kazakiri","052_mabataki","053_watage","054_koromo","055_tomoshibi","056_mutsuhana"];
    for(const slug of additions)build(slug,document.getElementById('additions'));
    const creatures=['047_clione','048_tatsunootoshigo','049_isoginchaku'];
    for(const slug of creatures)build(slug,document.getElementById('life-works'));
    const latest=['041_awai','042_hida','043_futae','044_hodoke','045_uraomote','046_hiraki'];
    for(const slug of latest)build(slug,document.getElementById('new-works'));
    /* 章の目次。五つを一列に（番号・名・作品数だけ）。狭い画面では一行ずつ。 */
    const chs=document.getElementById('chs');
    if(!chs.querySelector('.ch'))for(const c of chapters){const a=document.createElement('a');a.className='ch';a.href='./'+c.key+'/';
      const ord=document.createElement('span');ord.className='k';ord.textContent=EN?c.no:'第'+c.no;
      const nm=document.createElement('span');nm.className='nm';nm.textContent=c.name;
      const count=document.createElement('span');count.className='cnt';count.textContent=c.count+t('作品',' works');
      a.append(ord,nm,count);chs.append(a);}
    const rest=WORKS.slice().sort((a,b)=>a.slug.localeCompare(b.slug)).filter(w=>w.slug!=='001_kurage'&&!featured.includes(w.slug)&&!creatures.includes(w.slug)&&!marumi.includes(w.slug)&&!nagori.includes(w.slug)&&!presence.includes(w.slug)&&!screens.includes(w.slug)&&!third.includes(w.slug)&&!additions.includes(w.slug)&&!latest.includes(w.slug));
    document.querySelector('#catalog summary').textContent=t('ほかの観測をひらく（'+rest.length+'作品）','Open the remaining observations ('+rest.length+')');
    const search = document.getElementById('find');
    if (search) {
      const links = [...document.querySelectorAll('.index-grid a')];
      const filter = () => {
        const q = search.value.normalize('NFKC').trim().toLowerCase();
        let n = 0;
        for (const link of links) {
          link.hidden = !(link.textContent+' '+link.dataset.key).toLowerCase().includes(q);
          if (!link.hidden) n++;
        }
        document.getElementById('matches').textContent = n ? t(n+'作品',n===1?'1 work':n+' works') : t('該当する作品はありません','No matching works');
      };
      search.addEventListener('input',filter);
      filter();
    }
    let built=false;document.getElementById('catalog').addEventListener('toggle',e=>{
      if(e.target.open&&!built){built=true;for(const w of rest)build(w.slug,document.getElementById('all-works'));}
    });
  }
  return {mount,home,setPaused};
})();
