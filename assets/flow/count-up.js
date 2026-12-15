(() => {
  if (!('IntersectionObserver' in window)) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => reduced.matches || document.body.classList.contains('motion-off');
  const format = new Intl.NumberFormat(document.documentElement.lang);
  const running = new Map();

  function finish(el) {
    const frame = running.get(el);
    if (frame === undefined) return;
    cancelAnimationFrame(frame);
    running.delete(el);
    el.lastElementChild.remove();
  }

  function start(el) {
    const total = Number(el.textContent.replaceAll(',', ''));
    if (!Number.isSafeInteger(total) || total <= 0) return;
    // Keep the final number in the layout and accessible throughout.
    const display = document.createElement('span');
    display.setAttribute('aria-hidden', 'true');
    display.textContent = '0';
    el.append(display);

    // Match the previous homepage's timing and ease-out curve.
    const duration = 1200 + String(total).length * 60;
    const startTime = performance.now();
    function step(now) {
      const p = Math.max(0, (now - startTime) / duration);
      if (p >= 1) return finish(el);
      const value = format.format(Math.round(total * (1 - (1 - p) ** 4)));
      if (display.textContent !== value) display.textContent = value;
      running.set(el, requestAnimationFrame(step));
    }
    running.set(el, requestAnimationFrame(step));
  }

  const threshold = 0.4;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < threshold) continue;
      observer.unobserve(entry.target);
      if (!paused() && !document.hidden) start(entry.target);
    }
  }, { threshold });
  document.querySelectorAll('#results .stat-value').forEach(el => observer.observe(el));

  const finishAll = () => running.forEach((_, el) => finish(el));
  document.addEventListener('chiero:motionchange', finishAll);
  reduced.addEventListener('change', finishAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) finishAll(); });
  window.addEventListener('beforeprint', finishAll);
  window.addEventListener('pagehide', finishAll);
})();
