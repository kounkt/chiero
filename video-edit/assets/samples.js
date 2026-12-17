// 見本の欄：当社の制作物（YouTube の物）をこのページで再生する。直接開く印（#samples など）へ確実に飛ぶ。
(()=>{document.querySelectorAll('button.ve-yt-btn[data-yt]').forEach(b=>{b.addEventListener('click',()=>{const box=document.createElement('div');box.className='ve-own-frame';const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(b.dataset.yt)+'?autoplay=1&rel=0';f.title='YouTube の動画：'+(b.dataset.title||'');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';box.appendChild(f);b.replaceWith(box);f.focus({preventScroll:true});});});
// 開いた時の印へ飛ぶ。読み込み中に上の高さが変わってもずれないよう、人が動かすまで何度か合わせ直す。
const target=()=>{const h=decodeURIComponent(location.hash.slice(1));if(!h)return null;if(h==='samples')return document.querySelector('#samples .section-heading');const e=document.getElementById(h);return e&&e.closest('#samples')?e:null;};
let moved=false;const stop=()=>{moved=true;};['wheel','touchstart','keydown','mousedown'].forEach(t=>addEventListener(t,stop,{passive:true,once:true}));
// サイト全体の html{scroll-behavior:smooth} のせいで、開いた時の印への移動がゆっくり動き、途中で触れたり高さが変わると先頭近くで止まっていた。ここでは瞬時に移動する。
const go=()=>{if(moved)return;const t=target();if(t)t.scrollIntoView({block:'start',behavior:'instant'});};
if(target()){if('scrollRestoration' in history)history.scrollRestoration='manual';go();requestAnimationFrame(go);addEventListener('load',()=>{go();setTimeout(go,400);setTimeout(go,1200);});document.addEventListener('ve:gallery-shown',go);setTimeout(go,2500);setTimeout(go,4000);}
addEventListener('hashchange',()=>{moved=false;const t=target();if(t)requestAnimationFrame(()=>t.scrollIntoView({block:'start'}));});})();
