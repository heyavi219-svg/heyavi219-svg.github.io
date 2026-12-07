
/* Creator ads: hook tabs, sound toggle, progress bar */
(() => {
  const cards = document.querySelectorAll('.uad');
  if (!cards.length) return;
  const muteAll = except => cards.forEach(c => {
    if (c === except) return;
    const v = c.querySelector('video'), b = c.querySelector('.uad__snd');
    v.muted = true; b.setAttribute('aria-pressed', 'false'); b.querySelector('i').textContent = 'Sound';
  });
  cards.forEach(card => {
    const v = card.querySelector('video'), snd = card.querySelector('.uad__snd'),
          hook = card.querySelector('.uad__hook'), bar = card.querySelector('.uad__bar span'), k = card.dataset.k;
    card.querySelectorAll('.uad__tabs button').forEach(b => b.addEventListener('click', () => {
      card.querySelectorAll('.uad__tabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
      const l = b.dataset.h;
      v.poster = `videos/${k}-${l}.jpg`; v.src = `videos/${k}-${l}.mp4`;
      hook.textContent = b.dataset.line;
      const p = v.play(); if (p && p.catch) p.catch(() => {});
    }));
    snd.addEventListener('click', () => {
      const on = v.muted;
      if (on) muteAll(card);
      v.muted = !on; snd.setAttribute('aria-pressed', String(on));
      snd.querySelector('i').textContent = on ? 'Sound on' : 'Sound';
      if (on) { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    });
    v.addEventListener('timeupdate', () => { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
  });
})();
