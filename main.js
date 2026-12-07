/* Portfolio interactions
   Edit prices for the calculator here (keep them in sync with the Pricing section in index.html). */
const PRICES = {
  single: 1000,        // ₹ per 15-second ad
  pack5: 4500,         // ₹ for 5 ads
  growth: 10000,       // ₹ per month for 12 ads
  growthExtra: 850,    // ₹ per extra ad above 12 (estimate)
  scalePerAd: 800,     // ₹ per ad at 30+ (estimate, quoted per brand)
  shootPerAd: 6000     // ₹ typical creator/studio cost per finished ad (estimate)
};

(function () {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const animate = hasGSAP && !reduce;
  const rupee = n => '₹' + Math.round(n).toLocaleString('en-IN');

  if (!animate) root.classList.add('no-anim');
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Text splitting ---------- */
  function splitInto(target, source, cls, inner) {
    source.childNodes.forEach(node => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { target.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = cls;
          if (inner) { const i = document.createElement('span'); i.textContent = tok; w.appendChild(i); }
          else w.textContent = tok;
          target.appendChild(w);
        });
      } else if (node.nodeType === 1) {
        const clone = node.cloneNode(false);
        splitInto(clone, node, cls, inner);
        target.appendChild(clone);
      }
    });
  }
  function split(el, cls, inner) {
    const tmp = document.createElement('div');
    splitInto(tmp, el, cls, inner);
    el.innerHTML = ''; [...tmp.childNodes].forEach(n => el.appendChild(n));
  }
  $$('[data-split]').forEach(el => split(el, 'split-w', true));
  $$('[data-scrub]').forEach(el => split(el, 'w', false));

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (animate && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.lenis = lenis;
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const t = id === '#top' ? document.body : $(id);
    if (!t) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : t, { offset: -70, duration: 1.4 });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- Lazy videos: play only when visible ---------- */
  const vio = new IntersectionObserver(entries => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (!v.src && v.dataset.src) v.src = v.dataset.src;
        if (v.classList.contains('compare__still')) return;
        const p = v.play(); if (p && p.catch) p.catch(() => {});
      } else if (!v.classList.contains('compare__still')) v.pause();
    });
  }, { rootMargin: '200px 0px' });
  $$('video').forEach(v => vio.observe(v));
  const still = $('.compare__still');
  if (still) still.addEventListener('loadeddata', () => { try { still.currentTime = 0.4; still.pause(); } catch (e) {} });

  /* ---------- Loader + hero intro ---------- */
  const loader = $('.loader');
  function heroIntro() {
    if (!animate) return;
    gsap.set('.phone--c', { x: 0, xPercent: -50 });
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to('.hero__title .line>span', { y: 0, duration: 1.3, stagger: 0.1 })
      .to('[data-hero]', { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.35)
      .fromTo('.phone--c', { opacity: 0, y: 160 }, { opacity: 1, y: 0, duration: 1.5 }, 0.15)
      .fromTo('.phone--l', { opacity: 0, x: 140, rotation: 0 }, { opacity: 0.92, x: 0, rotation: -9, duration: 1.5 }, 0.4)
      .fromTo('.phone--r', { opacity: 0, x: -140, rotation: 0 }, { opacity: 0.92, x: 0, rotation: 8, duration: 1.5 }, 0.45)
      .fromTo('.chip', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.9, stagger: 0.12, ease: 'back.out(1.8)' }, 0.9);
  }
  if (!animate) { if (loader) loader.remove(); }
  else {
    if (lenis) lenis.stop();
    const num = $('#loadNum'), bar = $('.loader__bar span'), o = { v: 0 };
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      gsap.to(loader, { yPercent: -100, duration: 1.1, ease: 'expo.inOut', onComplete: () => { loader.remove(); if (lenis) lenis.start(); ScrollTrigger.refresh(); } });
      gsap.delayedCall(0.45, heroIntro);
    };
    gsap.to(o, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: () => { num.textContent = Math.round(o.v); bar.style.width = o.v + '%'; }, onComplete: finish });
    setTimeout(finish, 4000);
  }

  /* ---------- Scroll animations ---------- */
  if (animate) {
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%', once: true,
      onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out', onStart() { b.forEach(el => el.classList.add('is-in')); } })
    });
    $$('[data-split]').forEach(el => {
      gsap.to($$('.split-w>span', el), { y: 0, duration: 1.2, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
    });
    $$('[data-scrub]').forEach(el => {
      gsap.to($$('.w', el), { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 50%', scrub: 0.6 } });
    });
    $$('[data-count]').forEach(el => {
      const end = +el.dataset.count, o = { v: 0 };
      if (!end) return;
      gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true }, onUpdate: () => { el.textContent = Math.round(o.v); } });
    });
    gsap.to('.stack', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__glow', { yPercent: 30, scale: 1.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.final__glow', { scale: 0.6, opacity: 0.4 }, { scale: 1.1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'center center', scrub: true } });

    // Horizontal showreel on desktop
    ScrollTrigger.matchMedia({
      '(min-width: 901px)': function () {
        const sec = $('.reel'), track = $('.reel__track');
        if (!sec || !track) return;
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
        gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist() * 1.6, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 }
        });
      }
    });
    window.addEventListener('load', () => ScrollTrigger.refresh());
  } else {
    $$('[data-count]').forEach(el => { el.textContent = el.dataset.count; });
    $$('.step').forEach(el => el.classList.add('is-in'));
  }

  /* ---------- Hero tilt on mouse ---------- */
  const hero = $('.hero'), stack = $('#stack');
  if (animate && fine && hero && stack) {
    const rx = gsap.quickTo(stack, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(stack, 'rotationY', { duration: 0.8, ease: 'power3' });
    const chips = $$('.chip', stack).map(c => ({ d: +c.dataset.depth || 1, x: gsap.quickTo(c, 'x', { duration: 1, ease: 'power3' }), y: gsap.quickTo(c, 'y', { duration: 1, ease: 'power3' }) }));
    hero.addEventListener('mousemove', e => {
      const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      ry(nx * 14); rx(-ny * 10);
      chips.forEach(c => { c.x(nx * 30 * c.d); c.y(ny * 24 * c.d); });
    });
    hero.addEventListener('mouseleave', () => { rx(0); ry(0); chips.forEach(c => { c.x(0); c.y(0); }); });
  }

  /* ---------- Nav, progress, WhatsApp float ---------- */
  const nav = $('.nav'), prog = $('.progress span'), wa = $('.wafloat');
  let lastY = 0, ticking = false;
  function onScroll() {
    const y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle('is-solid', y > 40);
    if (y > 300 && y > lastY + 2) nav.classList.add('is-hidden');
    else if (y < lastY - 2 || y <= 300) nav.classList.remove('is-hidden');
    if (prog) prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    if (wa) wa.classList.toggle('is-on', y > 600);
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Cursor + magnetic buttons ---------- */
  if (fine && hasGSAP) {
    const cur = $('.cursor'), label = $('.cursor__label');
    const cx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' });
    const cy = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
    window.addEventListener('mousemove', e => { cx(e.clientX); cy(e.clientY); cur.classList.add('is-on'); });
    document.addEventListener('mouseleave', () => cur.classList.remove('is-on'));
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => { label.textContent = el.dataset.cursor; cur.classList.add('is-big'); });
      el.addEventListener('mouseleave', () => cur.classList.remove('is-big'));
    });
    if (!reduce) $$('.magnetic').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.35); });
      el.addEventListener('mouseleave', () => { gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, .4)' }); });
    });
  }

  /* ---------- Before / after slider ---------- */
  const cmp = $('#compare');
  if (cmp) {
    const handle = $('.compare__handle', cmp);
    const setPos = p => { p = Math.max(0, Math.min(100, p)); cmp.style.setProperty('--pos', p + '%'); handle.setAttribute('aria-valuenow', Math.round(p)); };
    let drag = false, touched = false;
    const fromEvent = e => { const r = cmp.getBoundingClientRect(); setPos((e.clientX - r.left) / r.width * 100); };
    cmp.addEventListener('pointerdown', e => { drag = true; touched = true; cmp.setPointerCapture(e.pointerId); fromEvent(e); });
    cmp.addEventListener('pointermove', e => { if (drag) fromEvent(e); });
    ['pointerup', 'pointercancel'].forEach(t => cmp.addEventListener(t, () => { drag = false; }));
    handle.addEventListener('keydown', e => {
      const now = parseFloat(getComputedStyle(cmp).getPropertyValue('--pos')) || 50;
      if (e.key === 'ArrowLeft') { setPos(now - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setPos(now + 5); e.preventDefault(); }
    });
    if (animate) {
      const o = { p: 50 };
      gsap.timeline({ scrollTrigger: { trigger: cmp, start: 'top 70%', once: true }, onUpdate: () => { if (!touched) setPos(o.p); } })
        .to(o, { p: 82, duration: 1.1, ease: 'power3.inOut' })
        .to(o, { p: 22, duration: 1.3, ease: 'power3.inOut' })
        .to(o, { p: 50, duration: 1, ease: 'power3.inOut' });
    }
  }

  /* ---------- Hook Lab ---------- */
  const HOOKS = {
    pov: {
      why: 'POV hooks drop the viewer straight into the moment. Great for food, fashion and lifestyle products.',
      en: 'POV: you finally made *café-style* cold coffee at home ☕',
      hinglish: 'POV: ghar pe hi *café* wali cold coffee ban gayi ☕',
      hi: 'POV: घर पर ही *कैफ़े* जैसी कोल्ड कॉफ़ी बन गई ☕'
    },
    problem: {
      why: 'Name the pain first, then show the fix. Works well for skincare, health and money-saving products.',
      en: 'Spending *₹250* a day on cold coffee? Not anymore.',
      hinglish: 'Roz *₹250* ki cold coffee? Ab bas.',
      hi: 'रोज़ *₹250* की कोल्ड कॉफ़ी? अब बस।'
    },
    offer: {
      why: 'Lead with the deal. Best for sale seasons and retargeting people who already visited your store.',
      en: 'Flat *40% OFF*. Tonight only.',
      hinglish: 'Flat *40% OFF*. Sirf aaj raat tak.',
      hi: 'सीधा *40%* छूट। सिर्फ़ आज रात तक।'
    },
    sound: {
      why: 'Let the visuals and sound do the selling. Ideal for food, beauty and anything satisfying to watch.',
      en: 'Sound *on*. Now watch that pour.',
      hinglish: 'Sound *on* karo. Ab ye pour dekho.',
      hi: 'आवाज़ *चालू* करें। अब ये देखिए।'
    },
    founder: {
      why: 'A short founder story builds trust fast. Perfect for new D2C brands people haven\'t heard of yet.',
      en: 'We spent *2 years* perfecting this one recipe.',
      hinglish: 'Is ek recipe pe humne *2 saal* lagaye.',
      hi: 'इस एक रेसिपी पर हमने *2 साल* लगाए।'
    }
  };
  const hookText = $('#hookText'), hookWhy = $('#hookWhy'), labBar = $('.lab__bar span');
  let curHook = 'pov', curLang = 'hinglish', auto = null, userTook = false;
  function renderHook() {
    const raw = HOOKS[curHook][curLang];
    hookText.setAttribute('lang', curLang === 'hi' ? 'hi' : 'en');
    hookText.innerHTML = '';
    // keep *starred phrases* together as one highlighted word group
    raw.split(/(\*[^*]+\*)/).forEach(part => {
      if (!part) return;
      if (part.startsWith('*')) { const s = document.createElement('span'); s.className = 'wd hl'; s.textContent = part.slice(1, -1); hookText.appendChild(s); hookText.appendChild(document.createTextNode(' ')); return; }
      part.trim().split(/\s+/).forEach(w => { if (!w) return; const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; hookText.appendChild(s); hookText.appendChild(document.createTextNode(' ')); });
    });
    hookWhy.textContent = HOOKS[curHook].why;
    $$('#hookSeg button').forEach(b => b.setAttribute('aria-selected', b.dataset.hook === curHook));
    $$('#langSeg button').forEach(b => b.setAttribute('aria-selected', b.dataset.lang === curLang));
    if (animate) {
      gsap.fromTo($$('.wd', hookText), { opacity: 0, y: 24, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.06, ease: 'back.out(2)' });
      gsap.fromTo(labBar, { width: '0%' }, { width: '100%', duration: 4.5, ease: 'none' });
    }
  }
  const order = Object.keys(HOOKS);
  function startAuto() {
    if (reduce || userTook) return;
    clearInterval(auto);
    auto = setInterval(() => { curHook = order[(order.indexOf(curHook) + 1) % order.length]; renderHook(); }, 4500);
  }
  $$('#hookSeg button').forEach(b => b.addEventListener('click', () => { userTook = true; clearInterval(auto); curHook = b.dataset.hook; renderHook(); }));
  $$('#langSeg button').forEach(b => b.addEventListener('click', () => { userTook = true; clearInterval(auto); curLang = b.dataset.lang; renderHook(); }));
  if (hookText) {
    renderHook();
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { renderHook(); startAuto(); } else clearInterval(auto); }, { threshold: 0.4 }).observe($('.hooks'));
  }

  /* ---------- Calculator ---------- */
  const range = $('#calcRange');
  if (range) {
    const out = { old: $('#calcOld'), neu: $('#calcNew'), save: $('#calcSave'), ads: $('#calcAds'), plan: $('#calcPlan'), bOld: $('#barOld'), bNew: $('#barNew') };
    const shown = { old: 0, neu: 0, save: 0 };
    function cost(n) {
      if (n < 5) return { c: n * PRICES.single, plan: n === 1 ? 'Best option: Single Ad' : 'Best option: Single Ads' };
      if (n < 12) return { c: Math.floor(n / 5) * PRICES.pack5 + (n % 5) * PRICES.single, plan: 'Best option: Launch Packs' };
      if (n < 30) return { c: PRICES.growth + (n - 12) * PRICES.growthExtra, plan: 'Best plan: Growth' + (n > 12 ? ' + extra ads' : '') };
      return { c: n * PRICES.scalePerAd, plan: 'Best plan: Scale (custom quote, estimate shown)' };
    }
    function update() {
      const n = +range.value, { c, plan } = cost(n), old = n * PRICES.shootPerAd;
      out.ads.textContent = n; out.plan.textContent = plan;
      range.style.setProperty('--fill', ((n - range.min) / (range.max - range.min) * 100) + '%');
      out.bNew.style.width = Math.max(4, c / old * 100) + '%';
      const target = { old, neu: c, save: old - c };
      if (animate) gsap.to(shown, { ...target, duration: 0.6, ease: 'power3.out', onUpdate: paint });
      else { Object.assign(shown, target); paint(); }
    }
    function paint() { out.old.textContent = rupee(shown.old); out.neu.textContent = rupee(shown.neu); out.save.textContent = rupee(shown.save); }
    range.addEventListener('input', update);
    update();
  }

  /* ---------- Sale calendar: highlight what's next ---------- */
  const items = $$('#seasonList li');
  if (items.length) {
    const m = new Date().getMonth();
    const next = items.find(li => +li.dataset.m >= m) || items[0];
    next.classList.add('is-next');
    const nx = $('#seasonNext'); if (nx) nx.textContent = 'Next up: ' + next.querySelector('span').textContent + '. Book now.';
  }
})();
