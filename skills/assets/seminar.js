// Only contact the external player after the visitor requests playback.
const link = document.querySelector('[data-seminar-video]');
link?.addEventListener('click', event => {
  if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  const frame = document.createElement('iframe');
  frame.title = '録画セミナー「AI社員が稼いだ日」（約20分）';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = 'https://www.youtube-nocookie.com/embed/' + new URL(link.href).pathname.slice(1) + '?autoplay=1';
  link.replaceWith(frame);
  frame.focus();
});
