(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const hamburger=$('#hamb'),nav=$('#nav'),panel=$('#drawer'),motion=$('.motion-button');
const menu=show=>{
 hamburger.setAttribute('aria-expanded',String(show));hamburger.setAttribute('aria-label',show?'Close menu':'Open menu');nav.classList.toggle('show',show)
};
hamburger.onclick=()=>{const show=!nav.classList.contains('show');menu(show);if(show)nav.querySelector('a').focus({preventScroll:true})};
document.addEventListener('click',e=>{if(!hamburger.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){menu(false);hamburger.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))menu(false)});
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function updateMotion(){
 const off=document.body.classList.contains('motion-off')||reduce.matches;
 motion.disabled=reduce.matches;
 motion.title=reduce.matches?'Paused by system preference':off?'Resume motion':'Pause motion';
 motion.setAttribute('aria-label',motion.title); motion.setAttribute('aria-pressed',String(off));
}
motion.onclick=()=>{document.body.classList.toggle('motion-off');document.dispatchEvent(new Event('chiero:motionchange'));updateMotion()};
updateMotion();reduce.addEventListener('change',updateMotion);
$$('[data-case]').forEach(b=>b.onclick=()=>{
 $$('[data-case]').forEach(el=>el.setAttribute('aria-pressed',String(b===el)));
 $$('.example').forEach(a=>a.hidden=a.id!=='case'+b.dataset.case)
});
const state={now:'',wish:'',topic:4};
function show(key,topic){
 const t=$('#data-'+key);
 $('#panel-title').textContent=t.dataset.title; $('#category').textContent=t.dataset.en;
 $('#details').replaceChildren(t.content.cloneNode(true));
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('#panel-title').focus({preventScroll:true});
 if(key!=='memo')return;
 const a=$('#now'),b=$('#wish'),c=$('#topic'),s=$('#status'),m=$('#manual');
 c.selectedIndex=topic!=null?Number(topic):state.topic;a.value=state.now;b.value=state.wish;
 function update(){
  state.now=a.value;state.wish=b.value;state.topic=c.selectedIndex;
  const k=['consult','ai','coach','video'][c.selectedIndex];
  $('#destination').href=k?$('#data-'+k).content.querySelector('.cta').href:'/en/contact/';
  m.hidden=true;m.value='';s.textContent='';$('#destination').firstChild.nodeValue=k?'Service page (Japanese) ':'Contact options ';
 }
 a.oninput=b.oninput=c.onchange=update;update();
 $('#copy').onclick=async()=>{
  if(!(a.value.trim()||b.value.trim())&&c.selectedIndex===4){s.textContent='Choose a topic or fill in at least one field.';a.focus();return}
  const message=['Topic — '+c.value,a.value.trim()&&'What takes time — '+a.value.trim(),b.value.trim()&&'What I would like to do — '+b.value.trim()].filter(Boolean).join('\n');
  try{await navigator.clipboard.writeText(message);s.textContent='Copied. Paste your note into your email or inquiry form.'}
  catch{m.value=message;m.hidden=false;m.focus();m.select();s.textContent='Select and copy the note below.'}
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-info],[data-memo]');
 if(el)show(el.dataset.info||'memo',el.dataset.memo)
});
if(panel){$('.close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};
}
})();

;(()=>{const share=document.querySelector('#share');if(share&&navigator.share){share.hidden=false;share.onclick=()=>navigator.share({title:document.title,url:location.origin+location.pathname}).catch(()=>{})}})();

;(()=>{
// Only contact the external player after the visitor requests playback.
const link = document.querySelector('[data-seminar-video]');
link?.addEventListener('click', event => {
  if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  const frame = document.createElement('iframe');
  frame.title = 'The day our AI staff helped make a sale (Japanese, 20 minutes)';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = 'https://www.youtube-nocookie.com/embed/' + new URL(link.href).pathname.slice(1) + '?autoplay=1';
  link.replaceWith(frame);
  frame.focus();
});

})();
