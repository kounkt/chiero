/* 彼岸 — 一覧と同じ作品、点数操作、音、再生時刻を使う。 */
(() => {
  const en = document.documentElement.lang === 'en';
  const $ = id => document.getElementById(id);
  const stage = document.querySelector('.shore');
  const toggle = $('menu-toggle');
  const sound = $('shore-audio');
  const works = [...WORKS].sort((a,b) => a.slug.localeCompare(b.slug));
  let active, position = 0;

  function menu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    stage.classList.toggle('expanded', open);
  }
  toggle.hidden = false;
  toggle.onclick = () => {
    const open = !stage.classList.contains('expanded');
    menu(open);
    if (open) $('shore-links').querySelector('a').focus({preventScroll:true});
  };
  document.addEventListener('click', e => { if (stage.classList.contains('expanded') && !toggle.contains(e.target)) menu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && stage.classList.contains('expanded')) {
      menu(false); toggle.focus();
    }
  });
  stage.querySelector('.shore-top').addEventListener('focusout', e => {
    if (!e.currentTarget.contains(e.relatedTarget) && e.relatedTarget) menu(false);
  });
  if (!en) TSUMAMI.lang({hear:'音を聴く'});
  function show(index) {
    position = (index + works.length) % works.length;
    const w = works[position], no = w.slug.slice(0,3), jelly = no === '001';
    let fig = $('hero');
    if (active) {
      active.destroy();
      const next = document.createElement('figure');
      next.id = 'hero';
      fig.replaceWith(next);
      fig = next;
    }
    stage.dataset.scene = no;
    stage.querySelector('.folio-no b').textContent = no;
    $('question').textContent = jelly
      ? (en ? 'When do you stop seeing a jellyfish?' : '何点まで水母に見えますか')
      : (en ? 'How many points make a shape?' : '何点まで形が見えますか');
    // Follow part of the jellyfish's drift with the camera. Its equation, time
    // and the indices passed to the audio engine are unchanged.
    const follow = t => {
      const dx = 46*Math.sin(t) + 22*Math.sin(2*t);
      const dy = 50*Math.cos(t) + 16*Math.sin(3*t);
      fig.style.setProperty('--x', (-.26*dx).toFixed(2)+'%');
      fig.style.setProperty('--y', (-.245*dy).toFixed(2)+'%');
    };
    active = TOKOYO_CARD.mount(w, fig, {
      obs:(en ? OBS_EN : OBS)[w.slug], head:true, size:640, shore:stage,
      at:jelly ? .82 : undefined, onFrame:jelly ? follow : undefined
    });
    const {k,entry} = active, {box} = entry;
    if (jelly) follow(k.now());
    const title = $('shore-title');
    const label = title.querySelector('small');
    const gloss = OBS_EN[w.slug].gloss || '';
    label.textContent = en ? w.name : gloss.split(' — ')[0];
    title.setAttribute('aria-live','polite');
    box.addEventListener('tokoyo:pointschange', () => {
      const intensity = Math.log(Math.max(1,k.shown())) / Math.log(w.n);
      stage.style.setProperty('--light', String(intensity ** 2));
    });
    stage.style.removeProperty('--light');
    sound.hidden = false;
    entry.voice = TSUMAMI.hear(sound, w, () => k);
    box.addEventListener('tokoyo:play', () => TOKOYO_CARD.setPaused(false));
  }
  TOKOYO_CARD.home(() => show(0));
  for (const arrow of stage.querySelectorAll('.step')) {
    arrow.hidden = false;
    arrow.onclick = () => show(position + (arrow.classList.contains('next') ? 1 : -1));
  }
})();
