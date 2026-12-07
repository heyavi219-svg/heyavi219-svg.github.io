/* My AI Work: click-to-play YouTube */
document.querySelectorAll('.yt__play').forEach(b => b.addEventListener('click', () => {
  const id = b.dataset.yt;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label');
  document.querySelectorAll('.uad video').forEach(v => { v.muted = true; });
  b.replaceChildren(f); b.style.cursor = 'default';
}, { once: true }));
