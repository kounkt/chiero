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
})();