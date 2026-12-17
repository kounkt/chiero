// 短い見本の一覧：元データは /video-edit/assets/gallery/gallery.json（1つのファイル）。
// 動画は近づいてから読み込み、画面に入っている間だけ音なしで再生する。動きを減らす設定の人には表紙だけ。
(()=>{const box=document.querySelector('[data-gal-src]');if(!box)return;const wrap=box.closest('.ve-gal');const dir='/video-edit/assets/gallery/';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
fetch(box.dataset.galSrc).then(r=>r.json()).then(d=>{let n=0,sub=false;const near=[],vids=[];
(d.order||[]).forEach(cat=>{const its=d.items.filter(i=>i.cat===cat);if(!its.length)return;const sec=el('section','ve-gal-cat');const h=el('h4',null,cat+' ');h.append(el('small',null,its.length+'本'));sec.append(h);const ul=el('ul','ve-gal-grid');
its.forEach(i=>{n++;if(i.sub)sub=true;const li=el('li','ve-gal-item');li.id='g-'+i.id;const f=el('div','ve-gal-frame');const img=el('img');img.src=dir+i.id+'.webp';img.alt='';img.width=960;img.height=540;img.loading='lazy';img.decoding='async';f.append(img);
if(!still){const v=el('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='none';v.setAttribute('aria-hidden','true');v.dataset.src=dir+i.id+'.mp4';f.append(v);near.push(v);}
li.append(f);const b=el('b',null,i.name+(i.sub?'※':''));li.append(b,el('span',null,i.desc));ul.append(li);});sec.append(ul);box.append(sec);});
const c=wrap.querySelector('[data-gal-count]');if(c)c.textContent='全'+n+'本';const s=wrap.querySelector('[data-gal-sub]');if(s)s.hidden=!sub;wrap.hidden=n===0;
if(still)return;const load=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const v=e.target;if(!v.src){v.src=v.dataset.src;}load.unobserve(v);}}),{rootMargin:'400px 0px'});
const play=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(!v.src)v.src=v.dataset.src;v.play().then(()=>v.classList.add('is-on')).catch(()=>{});}else{v.pause();}}),{threshold:0.5});
near.forEach(v=>{load.observe(v);play.observe(v);});}).catch(()=>{});})();
