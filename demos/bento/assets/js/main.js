/* Drogaria Bento — interações. Sem dependências. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Navegação e barra fixa do celular */
  const nav = $('[data-nav]'), dock = $('.dock');
  let lastY = window.scrollY, ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-solid', y > 30);
    const open = document.body.classList.contains('menu-open');
    if (!open && y > 500 && y > lastY + 4) nav.classList.add('is-hidden');
    if (y < lastY - 4) nav.classList.remove('is-hidden');
    if (dock) dock.classList.toggle('is-on', y > window.innerHeight * 0.7);
    lastY = y; ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });

  /* Menu móvel */
  const menu = $('[data-menu]'), menuBtn = $('[data-menu-btn]');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    $('.sr', menuBtn).textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); setTimeout(() => $('a', menu).focus(), 60); }
    else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduce ? 0 : 400); }
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (menuBtn.getAttribute('aria-expanded') !== 'true') return;
    if (e.key === 'Escape') { setMenu(false); menuBtn.focus(); }
    if (e.key === 'Tab') {
      const f = [menuBtn, ...$$('a, button', menu)], i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.matchMedia('(min-width: 1081px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* Revelação ao rolar */
  const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* Link ativo */
  const links = $$('.nav-links a');
  const spy = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  /* Aberto agora / fechado (horário de São Paulo) */
  const hoursFor = (d) => d === 0 ? [8, 20] : [7, 22];
  const nowSP = () => {
    const p = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const wd = { 'dom.': 0, 'seg.': 1, 'ter.': 2, 'qua.': 3, 'qui.': 4, 'sex.': 5, 'sáb.': 6 }[p.find(x => x.type === 'weekday').value.toLowerCase()];
    return { d: wd ?? new Date().getDay(), h: +p.find(x => x.type === 'hour').value % 24, m: +p.find(x => x.type === 'minute').value };
  };
  const status = () => {
    const { d, h, m } = nowSP();
    const [o, c] = hoursFor(d);
    const t = h + m / 60, open = t >= o && t < c;
    const nd = (d + 1) % 7;
    const txt = open ? `Aberto agora, fecha às ${c}h` : (t < o ? `Fechado, abre às ${o}h` : `Fechado, abre amanhã às ${hoursFor(nd)[0]}h`);
    $$('[data-status]').forEach(s => { s.classList.toggle('is-closed', !open); $('[data-status-txt]', s).textContent = txt; });
    $$('.hours tr').forEach(tr => tr.classList.toggle('today', (tr.dataset.days || '').split(',').includes(String(d))));
  };
  status(); setInterval(status, 60000);

  /* Conversa de WhatsApp que se escreve ao aparecer na tela */
  const chat = $('[data-chat]');
  if (chat) {
    const msgs = $$('.msg', chat), typing = $('.typing', chat), label = $('[data-typing-label]', chat);
    const play = () => {
      if (reduce) { msgs.forEach(m => m.classList.add('is-in')); return; }
      let t = 300;
      msgs.forEach((m) => {
        const them = m.classList.contains('them');
        if (them) {
          setTimeout(() => { typing.classList.add('is-on'); label.textContent = 'digitando…'; m.before(typing); }, t);
          t += 1300;
        }
        setTimeout(() => { typing.classList.remove('is-on'); label.textContent = 'online'; m.classList.add('is-in'); }, t);
        t += them ? 900 : 700;
      });
    };
    const co = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); co.disconnect(); } }, { threshold: 0.35 });
    co.observe(chat);
  }

  /* Verificador de CEP (demonstrativo) */
  const cep = $('[data-cep]');
  if (cep) {
    const input = $('#cep-in'), out = $('#cep-out'), map = $('.del-map');
    input.addEventListener('input', () => {
      const d = input.value.replace(/\D/g, '').slice(0, 8);
      input.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
    });
    cep.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = input.value.replace(/\D/g, '');
      out.className = 'cep-out';
      map.classList.remove('hit');
      if (d.length !== 8) { out.classList.add('no'); out.textContent = 'Digite os 8 números do CEP, por exemplo 04010-100.'; input.focus(); return; }
      if (/^04[012]/.test(d)) { out.classList.add('ok'); out.textContent = 'Entregamos no seu endereço, em até 40 minutos.'; map.classList.add('hit'); }
      else { out.classList.add('no'); out.textContent = 'Fora da área de entrega. Você pode pedir pelo WhatsApp e retirar na loja sem fila.'; }
    });
  }

  /* Botões de WhatsApp: no portfólio, mostram a mensagem que seria enviada */
  const modal = $('[data-wa-modal]');
  $$('[data-wa]').forEach(b => b.addEventListener('click', () => {
    $('[data-wa-msg]', modal).textContent = b.dataset.wa;
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    $('[data-wa-close]', modal).focus();
  }));
  $('[data-wa-close]', modal).addEventListener('click', () => modal.close ? modal.close() : modal.removeAttribute('open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

  const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();
  onScroll();
})();
