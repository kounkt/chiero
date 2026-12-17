// 短い見本の一覧：元データは /video-edit/assets/gallery/gallery.json（1つのファイル）。
// 動画は近づいてから読み込み、画面に入っている間だけ音なしで再生する。動きを減らす設定の人には表紙だけ。
// 表紙（img）は動画の下にいつも見えていて、動画は最初の1コマが描かれてから見せる。
// gallery.json の sync に入れた分類は、分類ごと画面に入った時に頭をそろえて同時に再生する。
(()=>{const box=document.querySelector('[data-gal-src]');if(!box)return;const wrap=box.closest('.ve-gal');const dir='/video-edit/assets/gallery/';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const setSrc=v=>{if(!v.src)v.src=v.dataset.src;};
// 一覧を開くまではポスターも動画も取得しない。共有された個別作例へのリンクは直接開ける。
const panel=wrap.closest('details');
let requested=false;
function loadGallery(){
 if(requested)return;
 requested=true;
 wrap.hidden=false;
 box.setAttribute('aria-busy','true');
 box.textContent='作例を読み込んでいます…';
 fetch(box.dataset.galSrc).then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{
 box.removeAttribute('aria-busy');
 box.replaceChildren();
let n=0,sub=false;const solo=[],groups=[];const notes=d.notes||{},sync=d.sync||[];
(d.order||[]).forEach(cat=>{const its=d.items.filter(i=>i.cat===cat);if(!its.length)return;const sec=el('section','ve-gal-cat');const h=el('h4',null,cat+' ');if(notes[cat])h.append(el('span','ve-gal-catnote',notes[cat]));sec.append(h);const ul=el('ul','ve-gal-grid'+(sync.includes(cat)?' is-sync':''));const vs=[];
its.forEach(i=>{n++;if(i.sub)sub=true;const li=el('li','ve-gal-item');li.id='g-'+i.id;const f=el('div','ve-gal-frame');const img=el('img');img.src=dir+i.id+'.webp';img.alt='';img.width=960;img.height=540;img.loading='eager';img.fetchPriority='low';img.decoding='async';f.append(img);
if(!still){const v=el('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='none';v.setAttribute('aria-hidden','true');v.dataset.src=dir+i.id+'.mp4';f.append(v);vs.push(v);}
li.append(f);const ds=el('span',null,i.desc.slice(0,-4));ds.append(el('span','ve-nw',i.desc.slice(-4)));li.append(el('b',null,i.name+(i.sub?'※':'')),ds);ul.append(li);});sec.append(ul);box.append(sec);
if(vs.length){if(sync.includes(cat))groups.push({sec:ul,vs});else solo.push(...vs);}});
const c=wrap.querySelector('[data-gal-kinds]');if(c)c.textContent=String(n);const s=wrap.querySelector('[data-gal-sub]');if(s)s.hidden=!sub;const first=[...box.querySelectorAll('.ve-gal-cat:first-child img')];Promise.race([Promise.all(first.map(i=>i.complete?0:new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true});}))),new Promise(r=>setTimeout(r,3000))]).then(()=>{wrap.hidden=n===0;document.dispatchEvent(new Event('ve:gallery-shown'));});
if(still)return;const shown=v=>{if(v._shown)return;v._shown=true;const vis=()=>v.classList.add('is-on');if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(vis);else v.addEventListener('playing',()=>v.addEventListener('timeupdate',vis,{once:true}),{once:true});};const on=v=>{shown(v);v.play().catch(()=>{});};
const load=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const t=e.target;(t._vs||[t]).forEach(setSrc);load.unobserve(t);}}),{rootMargin:'400px 0px'});
const play=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){setSrc(v);on(v);}else v.pause();}),{threshold:0.5});
solo.forEach(v=>{load.observe(v);play.observe(v);});
// 頭をそろえる分類：全部が再生できる所まで待ち（最大2秒）、0秒から同時に始める
const gplay=new IntersectionObserver(es=>es.forEach(e=>{const g=e.target._g;if(e.isIntersecting){g.vs.forEach(setSrc);const ready=g.vs.map(v=>v.readyState>=3?Promise.resolve():new Promise(r=>{v.addEventListener('canplay',r,{once:true});setTimeout(r,2000);}));Promise.all(ready).then(()=>{if(!g.seen)return;g.vs.forEach(v=>{try{v.currentTime=0;}catch{}on(v);});});g.seen=true;}else{g.seen=false;g.vs.forEach(v=>v.pause());}}),{threshold:0.3});
groups.forEach(g=>{g.sec._vs=g.vs;g.sec._g=g;load.observe(g.sec);gplay.observe(g.sec);}); }).catch(()=>{
  requested=false;
  box.removeAttribute('aria-busy');
  box.textContent='作例を読み込めませんでした。一覧を閉じて、もう一度開いてください。';
 });
}
function linked(){
 if(!/^#(?:gallery$|g-)/.test(location.hash))return;
 if(panel)panel.open=true;
 loadGallery();
}
if(panel)panel.addEventListener('toggle',()=>{if(panel.open)loadGallery();});
if(!panel||panel.open)loadGallery();
linked();
addEventListener('hashchange',linked);
})();
