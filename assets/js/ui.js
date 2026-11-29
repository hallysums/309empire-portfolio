/* 309 Empire — interface (sem dependências) */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* navegação */
  const nav = $('[data-nav]'), dock = $('.dock');
  let lastY = scrollY, tick = false;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-solid', y > 40);
    if (!document.body.classList.contains('menu-open')) {
      if (y > 500 && y > lastY + 4) nav.classList.add('is-hidden');
      if (y < lastY - 4) nav.classList.remove('is-hidden');
    }
    if (dock) dock.classList.toggle('is-on', y > innerHeight * .8);
    lastY = y; tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { requestAnimationFrame(onScroll); tick = true; } }, { passive: true });

  /* menu móvel */
  const menu = $('[data-menu]'), btn = $('[data-menu-btn]');
  const setMenu = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    $('.sr', btn).textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { menu.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open'))); setTimeout(() => $('a', menu).focus(), 90); }
    else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduce ? 0 : 600); }
  };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (btn.getAttribute('aria-expanded') !== 'true') return;
    if (e.key === 'Escape') { setMenu(false); btn.focus(); }
    if (e.key === 'Tab') {
      const f = [btn, ...$$('a', menu)], i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  matchMedia('(min-width: 1025px)').addEventListener('change', m => { if (m.matches) setMenu(false); });

  /* revelação */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  const links = $$('.nav-links a');
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  /* player de vídeo: vertical no celular, horizontal no computador */
  const player = $('[data-player]');
  if (player) {
    const v = $('video', player), bar = $('[data-bar]', player), fill = $('[data-fill]', player), track = $('[data-track]', player), time = $('[data-time]', player);
    const mob = matchMedia('(max-width: 860px)');
    const pick = () => {
      const src = mob.matches ? v.dataset.srcMob : v.dataset.srcDesk;
      if (v.getAttribute('src') !== src) { const t = v.currentTime || 0; const playing = !v.paused; v.src = src; v.poster = mob.matches ? v.dataset.posterMob : 'assets/img/poster-16x9.jpg'; if (t) v.currentTime = t; if (playing) v.play().catch(() => {}); }
    };
    pick(); mob.addEventListener('change', pick);
    const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const start = () => { v.play().then(() => { player.classList.add('is-playing'); bar.hidden = false; }).catch(() => {}); };
    $('[data-play]', player).addEventListener('click', start);
    $('[data-toggle]', player).addEventListener('click', () => v.paused ? v.play() : v.pause());
    v.addEventListener('click', () => { if (player.classList.contains('is-playing')) v.paused ? v.play() : v.pause(); });
    v.addEventListener('play', () => { player.classList.remove('is-paused'); $('[data-toggle]', player).setAttribute('aria-label', 'Pausar'); });
    v.addEventListener('pause', () => { player.classList.add('is-paused'); player.classList.add('show-bar'); $('[data-toggle]', player).setAttribute('aria-label', 'Continuar'); });
    v.addEventListener('timeupdate', () => {
      const p = v.duration ? v.currentTime / v.duration * 100 : 0;
      fill.style.setProperty('--p', p + '%'); track.setAttribute('aria-valuenow', Math.round(p)); time.textContent = fmt(v.currentTime);
    });
    v.addEventListener('ended', () => { player.classList.remove('is-playing'); bar.hidden = true; v.currentTime = 0; });
    const seek = (x) => { const r = track.getBoundingClientRect(); v.currentTime = Math.max(0, Math.min(1, (x - r.left) / r.width)) * (v.duration || 0); };
    track.addEventListener('pointerdown', e => { seek(e.clientX); const mv = ev => seek(ev.clientX); addEventListener('pointermove', mv); addEventListener('pointerup', () => removeEventListener('pointermove', mv), { once: true }); });
    track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') v.currentTime += 5; if (e.key === 'ArrowLeft') v.currentTime -= 5; });
    $('[data-full]', player).addEventListener('click', () => {
      try { if (player.requestFullscreen) player.requestFullscreen().catch(() => v.webkitEnterFullscreen && v.webkitEnterFullscreen()); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); } catch (e) { /* sem tela cheia */ }
    });
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && !v.paused) v.pause(); }, { threshold: .2 }).observe(player);
  }

  /* legenda da vitrine: o 3D avisa qual site está na frente */
  const caps = $$('.cap'), dots = $$('.dots button');
  window.__vitrine = { set: (i) => { caps.forEach((c, k) => c.classList.toggle('is-on', k === i)); dots.forEach((d, k) => d.setAttribute('aria-selected', String(k === i))); }, go: null };
  dots.forEach((d, k) => d.addEventListener('click', () => { if (window.__vitrine.go) window.__vitrine.go(k); else window.__vitrine.set(k); }));

  const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();
  onScroll();
})();
