/* 冒頭の一つの画。1点から4万点へ増え、とんぼになる所を作品と同じ式で描く。動きを減らす設定の人には完成の静止画を見せる。 */
(() => {
  const stage = document.getElementById('grow'), label = document.getElementById('grow-n');
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const en = document.documentElement.lang === 'en', FULL = 40000;
  const w = WORKS.find(x => x.slug.startsWith('057_'));
  stage.replaceChildren();
  const k = kami({...STYLE,...w,mount:stage,size:Math.round(stage.clientWidth),dpr:Math.min(2,Math.max(1,devicePixelRatio||1)),formulaBand:false,seal:false,deferFirstFrame:true});
  let from = null, shown = 0;
  k.setCount(FULL,true,false);
  (function loop(ms) {
    from ??= ms;
    // 完成の姿を2秒見せ、1点へ戻し、7秒で増やす
    const s = ((ms-from)/1000) % 13, n = s < 2 ? FULL : Math.round(Math.pow(FULL,Math.min(1,Math.max(0,s-2.8)/7)));
    if (n !== shown && !document.hidden) { shown = n; k.setCount(n,true,false); label.textContent = n.toLocaleString('en-US')+(en?(n===1?' point':' points'):'点'); }
    requestAnimationFrame(loop);
  })(performance.now());
})();
