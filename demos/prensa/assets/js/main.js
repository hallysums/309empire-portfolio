/* Prensa Smash Burger — interações. Sem dependências. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- desenho do burger em camadas ---------- */
  let uid = 0;
  const L = {
    bunBottom: (p) => ({ h: 52, svg: `<path d="M50 0H350Q362 0 358 16L350 40Q346 52 330 52H70Q54 52 50 40L42 16Q38 0 50 0Z" fill="url(#${p}bb)"/><rect x="44" y="0" width="312" height="9" rx="4.5" fill="#F7CF83"/><path d="M60 46H340" stroke="#B96E1E" stroke-width="3" stroke-linecap="round" opacity=".35"/>` }),
    patty: () => ({ h: 34, cls: 'patty', svg: `<path d="M26 18C20 8 40 2 60 4C80-2 110 3 140 0C170 4 200-1 230 2C260-2 300 4 330 1C352 3 380 8 374 18C382 28 356 34 330 32C300 37 270 31 240 35C210 31 180 37 150 33C120 37 90 31 60 35C40 33 18 30 26 18Z" fill="#3E1D0F"/><path d="M44 17C42 9 70 6 100 7C140 4 180 8 220 6C260 8 300 5 340 8C360 10 360 26 340 27C300 30 260 26 220 29C180 26 140 30 100 27C70 29 46 26 44 17Z" fill="#6B341C"/><path d="M70 12C120 9 180 12 240 10C280 11 320 10 336 13" stroke="#94552F" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#2A120A"><circle cx="90" cy="20" r="2"/><circle cx="160" cy="16" r="1.6"/><circle cx="230" cy="21" r="2"/><circle cx="300" cy="17" r="1.6"/></g>` }),
    cheese: (p, kind) => ({ h: 10, over: 22, svg: `<path d="M38 0H362L356 10L330 12L318 32L304 12H250L236 26L224 11H150L134 30L120 11H76L66 22L56 10L40 10Z" fill="${kind === 'prato' ? '#F4DC7A' : '#FFB81C'}"/><path d="M44 3H356" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>` }),
    bacon: () => ({ h: 14, svg: `<path d="M44 7C80-3 110 15 150 5S220 14 260 4 330 13 358 5V13C330 21 300 10 260 15S190 6 150 15 80 6 44 15Z" fill="#B8432F"/><path d="M50 9C84 2 112 14 150 8S220 13 258 7 326 12 352 8" stroke="#F1B9A0" stroke-width="2.5" fill="none"/>` }),
    onion: () => ({ h: 10, svg: `<g fill="none" stroke="#B7793E" stroke-width="5" stroke-linecap="round"><path d="M60 6Q90-2 120 6"/><path d="M130 7Q165 0 196 6"/><path d="M206 5Q240-1 268 6"/><path d="M278 6Q310 0 340 6"/></g><g fill="none" stroke="#E2B07A" stroke-width="2" stroke-linecap="round"><path d="M100 8Q130 3 158 8"/><path d="M236 8Q262 3 292 8"/></g>` }),
    pickles: () => ({ h: 8, svg: `<g fill="#6E9F3A" stroke="#4E7A24" stroke-width="2"><ellipse cx="96" cy="4" rx="26" ry="5"/><ellipse cx="170" cy="4" rx="26" ry="5"/><ellipse cx="240" cy="4" rx="26" ry="5"/><ellipse cx="308" cy="4" rx="26" ry="5"/></g><g fill="#B9D77A"><circle cx="90" cy="4" r="1.6"/><circle cx="104" cy="4" r="1.6"/><circle cx="164" cy="4" r="1.6"/><circle cx="246" cy="4" r="1.6"/><circle cx="302" cy="4" r="1.6"/></g>` }),
    sauce: () => ({ h: 6, over: 10, svg: `<path d="M52 2C100-1 300-1 348 2C352 6 340 8 326 7C322 14 314 15 312 7C260 9 200 8 150 8C146 16 136 16 134 8C110 8 80 8 60 7C54 6 50 5 52 2Z" fill="#F08A24"/>` }),
    bunTop: (p) => ({ h: 118, svg: `<path d="M40 118C36 40 110 0 200 0S364 40 360 118Z" fill="url(#${p}bt)"/><path d="M40 118H360" stroke="#C9772A" stroke-width="5" stroke-linecap="round"/><path d="M92 46C120 22 160 14 196 14" stroke="#FFE2A8" stroke-width="8" stroke-linecap="round" fill="none" opacity=".55"/><g fill="#FFF3D6">${[[120,50,-20],[160,34,10],[205,28,-8],[250,36,22],[290,54,-14],[140,78,18],[190,62,-30],[236,70,8],[280,86,-6],[100,86,30],[318,82,16]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="6" ry="3.2" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g>` }),
  };
  const burgerSVG = (cfg, { steam = false, animate = false } = {}) => {
    const p = 'b' + (++uid);
    const stack = [L.bunBottom(p)];
    if (cfg.sauce) stack.push(L.sauce(p));
    for (let i = 0; i < cfg.patties; i++) { stack.push(L.patty(p)); if (cfg.cheese !== 'none') stack.push(L.cheese(p, cfg.cheese)); }
    if (cfg.bacon) stack.push(L.bacon(p));
    if (cfg.onion) stack.push(L.onion(p));
    if (cfg.pickles) stack.push(L.pickles(p));
    stack.push(L.bunTop(p));
    const gap = 3;
    const total = stack.reduce((s, l) => s + l.h + gap, 0) + 20;
    const H = Math.max(total, 330) + (steam ? 70 : 0);
    let y = H - 14;
    const parts = stack.map((l, i) => { y -= l.h; const g = `<g transform="translate(0 ${y})"><g class="layer ${l.cls || ''}" style="--i:${i}">${l.svg}</g></g>`; y -= gap; return g; });
    const topY = y;
    const steamSVG = steam ? `<g class="steam" fill="none" stroke="#1A1410" stroke-width="5" stroke-linecap="round" opacity=".5"><path d="M160 ${topY - 6}c-14-20 14-30 0-52"/><path d="M200 ${topY - 10}c-14-20 14-30 0-52"/><path d="M240 ${topY - 6}c-14-20 14-30 0-52"/></g>` : '';
    return `<svg viewBox="0 0 400 ${H}" class="${animate ? 'drop' : ''}" aria-hidden="true">
      <defs><linearGradient id="${p}bt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7B54A"/><stop offset="1" stop-color="#DB8A2C"/></linearGradient>
      <linearGradient id="${p}bb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDA544"/><stop offset="1" stop-color="#C9772A"/></linearGradient></defs>
      <ellipse cx="200" cy="${H - 10}" rx="170" ry="10" fill="#1A1410" opacity=".22"/>
      ${parts.join('')}${steamSVG}</svg>`;
  };

  const hero = $('[data-hero-burger]');
  if (hero) hero.innerHTML = burgerSVG({ patties: 2, cheese: 'cheddar', bacon: false, onion: true, pickles: true, sauce: true }, { steam: true, animate: !reduce });

  /* ---------- navegação ---------- */
  const nav = $('[data-nav]');
  let lastY = window.scrollY, ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-solid', y > 30);
    if (!document.body.classList.contains('menu-open') && y > 500 && y > lastY + 4) nav.classList.add('is-hidden');
    if (y < lastY - 4) nav.classList.remove('is-hidden');
    lastY = y; ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });

  const menu = $('[data-menu]'), menuBtn = $('[data-menu-btn]');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    $('.sr', menuBtn).textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { menu.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open'))); setTimeout(() => $('a', menu).focus(), 80); }
    else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduce ? 0 : 550); }
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  window.matchMedia('(min-width: 981px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));
  const links = $$('.nav-links a');
  const spy = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  /* ---------- cardápio ---------- */
  const MENU = {
    'Burgers': [
      { id: 'classico', n: 'Prensa Clássico', d: 'Duas carnes de 80 g, cheddar, cebola na chapa, picles e molho da casa.', p: 34, tag: 'Mais pedido' },
      { id: 'simples', n: 'Prensa Simples', d: 'Uma carne, cheddar e molho da casa. Para quem quer só o essencial.', p: 26 },
      { id: 'triplo', n: 'Triplo', d: 'Três carnes, três fatias de cheddar, picles e cebola crua.', p: 46 },
      { id: 'bacon', n: 'Bacon Prensa', d: 'Duas carnes, queijo prato, bacon defumado na casa e maionese de alho.', p: 40 },
      { id: 'oklahoma', n: 'Oklahoma', d: 'Cebola fatiada fina prensada junto com a carne até caramelizar. Prato e mostarda.', p: 36, tag: 'Novo' },
      { id: 'cogumelo', n: 'Smash de cogumelo', d: 'Blend de cogumelos e grão-de-bico prensado na chapa, prato e picles. Vegetariano.', p: 34 },
    ],
    'Acompanhamentos': [
      { id: 'batata', n: 'Batata da casa', d: 'Cortada à mão, frita duas vezes, com sal e páprica.', p: 16 },
      { id: 'batata-cb', n: 'Batata com cheddar e bacon', d: 'A batata da casa coberta com cheddar cremoso e bacon picado.', p: 26 },
      { id: 'aneis', n: 'Anéis de cebola', d: 'Empanados na cerveja, com maionese de páprica.', p: 22 },
      { id: 'nuggets', n: 'Nuggets da casa', d: 'Sobrecoxa de frango empanada, 8 unidades, molho barbecue.', p: 24 },
    ],
    'Bebidas': [
      { id: 'refri', n: 'Refrigerante lata', d: '350 ml. Cola, guaraná ou limão.', p: 7 },
      { id: 'limonada', n: 'Limonada da casa', d: 'Limão-cravo, hortelã e água com gás. 500 ml.', p: 12 },
      { id: 'mate', n: 'Mate gelado', d: 'Feito na casa, com limão. 500 ml.', p: 10 },
      { id: 'cerveja', n: 'Cerveja long neck', d: 'Lager artesanal de São Paulo. 355 ml.', p: 14 },
    ],
    'Sobremesas': [
      { id: 'shake', n: 'Milkshake de doce de leite', d: 'Sorvete de creme batido com doce de leite argentino. 400 ml.', p: 22 },
      { id: 'cookie', n: 'Cookie quente', d: 'Massa de manteiga tostada e gotas de chocolate meio amargo.', p: 12 },
      { id: 'banana', n: 'Banana na chapa', d: 'Com canela, açúcar queimado e uma bola de sorvete.', p: 18 },
    ],
  };
  const tabs = $('[data-tabs]'), list = $('[data-menu-list]');
  const cats = Object.keys(MENU);
  tabs.innerHTML = cats.map((c, i) => `<button class="tab" type="button" role="tab" id="tab-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(c)}</button>`).join('');
  const renderCat = (i) => {
    $$('.tab', tabs).forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    list.setAttribute('aria-labelledby', 'tab-' + i);
    list.innerHTML = MENU[cats[i]].map((it, k) => `<article class="item" style="--i:${k}">
      <h3>${esc(it.n)}${it.tag ? `<em>${esc(it.tag)}</em>` : ''}</h3><p>${esc(it.d)}</p>
      <span class="price">${brl(it.p)}</span>
      <button class="add" type="button" data-add="${esc(it.id)}" aria-label="Adicionar ${esc(it.n)} à sacola">Adicionar</button></article>`).join('');
  };
  $$('.tab', tabs).forEach((t, i) => {
    t.addEventListener('click', () => renderCat(i));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return; e.preventDefault();
      const n = (i + d + cats.length) % cats.length; renderCat(n); $$('.tab', tabs)[n].focus();
    });
  });
  renderCat(0);
  const findItem = (id) => Object.values(MENU).flat().find(x => x.id === id);

  /* ---------- sacola ---------- */
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem('prensa-bag') || '[]'); if (!Array.isArray(bag)) bag = []; } catch (e) { bag = []; }
  const save = () => { try { localStorage.setItem('prensa-bag', JSON.stringify(bag)); } catch (e) { /* sem armazenamento */ } };
  const bagList = $('[data-bag-list]'), bagEmpty = $('[data-bag-empty]'), bagFoot = $('[data-bag-foot]');
  const renderBag = () => {
    const count = bag.reduce((s, x) => s + x.q, 0);
    $('[data-bag-count]').textContent = count;
    $('[data-bag-open]').setAttribute('aria-label', `Abrir sacola, ${count} ${count === 1 ? 'item' : 'itens'}`);
    bagEmpty.hidden = bag.length > 0; bagFoot.hidden = bag.length === 0;
    bagList.innerHTML = bag.map((x, i) => `<li><b>${esc(x.n)}</b><span class="lp">${brl(x.p * x.q)}</span>${x.desc ? `<small>${esc(x.desc)}</small>` : '<small></small>'}
      <div class="qty"><button type="button" data-q="${i}" data-d="-1" aria-label="Tirar um ${esc(x.n)}">−</button><span>${x.q}</span><button type="button" data-q="${i}" data-d="1" aria-label="Pôr mais um ${esc(x.n)}">+</button></div></li>`).join('');
    $('[data-bag-total]').textContent = brl(bag.reduce((s, x) => s + x.p * x.q, 0));
    save();
  };
  const toastEl = $('[data-toast]'); let toastT;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2200); };
  const addToBag = (entry) => {
    const same = bag.find(x => x.key === entry.key);
    if (same) same.q += 1; else bag.push({ ...entry, q: 1 });
    renderBag();
    nav.classList.remove('is-hidden');
    const b = $('.bag-btn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    toast(`${entry.n} na sacola`);
  };
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]'); if (!btn) return;
    const it = findItem(btn.dataset.add);
    addToBag({ key: it.id, n: it.n, p: it.p });
    btn.classList.add('added'); btn.textContent = 'Adicionado';
    setTimeout(() => { btn.classList.remove('added'); btn.textContent = 'Adicionar'; }, 1400);
  });
  bagList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const x = bag[+b.dataset.q]; x.q += +b.dataset.d;
    if (x.q <= 0) bag.splice(+b.dataset.q, 1);
    renderBag();
  });

  const drawer = $('[data-drawer]'), scrim = $('[data-scrim]');
  let lastFocus = null;
  const openBag = () => {
    lastFocus = document.activeElement;
    drawer.hidden = false; scrim.hidden = false; document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => { drawer.classList.add('is-on'); scrim.classList.add('is-on'); }));
    setTimeout(() => $('[data-bag-close]', drawer).focus(), 60);
  };
  const closeBag = () => {
    drawer.classList.remove('is-on'); scrim.classList.remove('is-on'); document.body.style.overflow = '';
    setTimeout(() => { drawer.hidden = true; scrim.hidden = true; }, reduce ? 0 : 450);
    if (lastFocus) lastFocus.focus();
  };
  $$('[data-bag-open]').forEach(b => b.addEventListener('click', openBag));
  $$('[data-bag-close]', drawer).forEach(b => b.addEventListener('click', closeBag));
  scrim.addEventListener('click', closeBag);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!drawer.hidden) closeBag(); else if (menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); } }
    if (e.key === 'Tab' && !drawer.hidden) {
      const f = $$('button, a[href]', drawer).filter(el => el.offsetParent !== null);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  const done = $('[data-done]');
  $('[data-checkout]').addEventListener('click', () => { closeBag(); setTimeout(() => done.showModal ? done.showModal() : done.setAttribute('open', ''), 300); });
  $('[data-done-close]').addEventListener('click', () => done.close());
  renderBag();

  /* ---------- monte o seu ---------- */
  const form = $('[data-builder]'), stage = $('[data-build-burger]'), priceEl = $('[data-build-price]');
  const read = () => ({ patties: +form.patties.value, cheese: form.cheese.value, bacon: form.bacon.checked, onion: form.onion.checked, pickles: form.pickles.checked, sauce: form.sauce.checked });
  const priceOf = (c) => 26 + (c.patties - 1) * 12 + (c.bacon ? 6 : 0) + (c.onion ? 3 : 0) + (c.pickles ? 2 : 0);
  const describe = (c) => [`${c.patties} ${c.patties > 1 ? 'carnes' : 'carne'}`, c.cheese === 'none' ? 'sem queijo' : c.cheese, c.bacon && 'bacon', c.onion && 'cebola', c.pickles && 'picles', c.sauce && 'molho'].filter(Boolean).join(', ');
  let prevCount = 0;
  const draw = () => {
    const c = read();
    stage.innerHTML = burgerSVG(c);
    const layers = $$('.layer', stage);
    if (prevCount && layers.length > prevCount && !reduce) layers[layers.length - 2].classList.add('fresh');
    prevCount = layers.length;
    priceEl.textContent = brl(priceOf(c));
  };
  form.addEventListener('change', draw);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const c = read();
    addToBag({ key: 'custom-' + JSON.stringify(c), n: 'Burger montado', desc: describe(c), p: priceOf(c) });
  });
  draw();

  const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();
  onScroll();
})();
