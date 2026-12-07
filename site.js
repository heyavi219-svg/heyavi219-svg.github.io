/* Portfolio: YouTube click-to-play, thumbnail fallback, filters, sound */
(() => {
  const fb = img => { if (img.dataset.fb && img.src !== img.dataset.fb) img.src = img.dataset.fb; };
  document.querySelectorAll('img[data-fb]').forEach(img => {
    img.addEventListener('error', () => fb(img));
    const chk = () => { if (img.naturalWidth && img.naturalWidth <= 120) fb(img); };
    img.complete ? chk() : img.addEventListener('load', chk);
  });
  const muteAll = except => document.querySelectorAll('video').forEach(v => { if (v !== except) v.muted = true; });
  document.querySelectorAll('.wk__snd').forEach(b => b.addEventListener('click', () => {
    const v = b.parentElement.querySelector('video'); const on = v.muted;
    if (on) { muteAll(v); document.querySelectorAll('.wk__snd').forEach(x => x.setAttribute('aria-pressed', 'false')); }
    if (!v.src && v.dataset.src) v.src = v.dataset.src;
    v.muted = !on; b.setAttribute('aria-pressed', String(on));
    if (on) { v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  }));
  document.querySelectorAll('.yt__play').forEach(b => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label');
    muteAll(null); b.replaceChildren(f); b.style.cursor = 'default';
  }, { once: true }));
  const fs = document.querySelectorAll('.filters button');
  fs.forEach(b => b.addEventListener('click', () => {
    fs.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.f;
    document.querySelectorAll('.wk').forEach(w => { w.hidden = !(f === 'all' || w.dataset.cat === f); });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }));
  document.querySelectorAll('.cs__final video').forEach(v => v.addEventListener('play', () => muteAll(v)));
})();
