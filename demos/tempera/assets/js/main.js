/* Têmpera — interações. Sem dependências. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Navegação: fundo sólido ao rolar, esconde ao descer, mostra ao subir */
  const nav = $('[data-nav]');
  const dock = $('.dock');
  let lastY = window.scrollY, ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-solid', y > 40);
    const menuOpen = document.body.classList.contains('menu-open');
    nav.classList.toggle('is-hidden', !menuOpen && y > 400 && y > lastY + 4);
    if (y < lastY - 4) nav.classList.remove('is-hidden');
    if (dock) dock.classList.toggle('is-on', y > window.innerHeight * 0.8 && !nearForm());
    lastY = y;
    parallax(y);
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });

  /* Parallax sutil do hero */
  const scene = $('[data-parallax]');
  const parallax = (y) => {
    if (!scene || reduce.matches || y > window.innerHeight * 1.2) return;
    scene.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
  };

  /* Esconde o dock quando o formulário final já está na tela */
  const formSec = $('#agendar');
  let formVisible = false;
  const nearForm = () => formVisible;
  if (formSec) new IntersectionObserver(([e]) => { formVisible = e.isIntersecting; onScroll(); }, { threshold: 0.15 }).observe(formSec);

  /* Menu móvel */
  const menu = $('[data-menu]');
  const menuBtn = $('[data-menu-btn]');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    $('.sr', menuBtn).textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-open'));
      const first = $('a', menu); if (first) setTimeout(() => first.focus(), 80);
    } else {
      menu.classList.remove('is-open');
      setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduce.matches ? 0 : 600);
    }
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
    if (e.key === 'Tab' && menuBtn.getAttribute('aria-expanded') === 'true') {
      const f = [menuBtn, ...$$('a', menu)];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.matchMedia('(min-width: 1101px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* Revelação ao rolar */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, .final-word').forEach(el => io.observe(el));

  /* Link ativo na navegação */
  const links = $$('.nav-links a');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  /* Carrossel de ambientes */
  const track = $('[data-track]');
  if (track) {
    const items = $$('.space', track);
    const prev = $('[data-prev]'), next = $('[data-next]');
    const current = () => {
      const x = track.scrollLeft;
      let best = 0, d = Infinity;
      items.forEach((it, i) => { const dd = Math.abs((it.offsetLeft - items[0].offsetLeft) - x); if (dd < d) { d = dd; best = i; } });
      return best;
    };
    const go = (dir) => {
      const i = Math.max(0, Math.min(items.length - 1, current() + dir));
      track.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: reduce.matches ? 'auto' : 'smooth' });
    };
    const update = () => {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 8;
    };
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    window.addEventListener('resize', update);
    update();
  }

  /* Modalidades: acordeão (uma aberta por vez) */
  const acc = $('[data-accordion]');
  if (acc) {
    const btns = $$('button[aria-controls]', acc);
    const toggle = (btn, open) => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        panel.hidden = false;
        panel.classList.add('is-opening');
        requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.remove('is-opening')));
      } else {
        panel.classList.add('is-closing');
        const done = () => { panel.hidden = true; panel.classList.remove('is-closing'); };
        reduce.matches ? done() : setTimeout(done, 480);
      }
    };
    btns.forEach(b => b.addEventListener('click', () => {
      const willOpen = b.getAttribute('aria-expanded') !== 'true';
      btns.forEach(o => { if (o !== b && o.getAttribute('aria-expanded') === 'true') toggle(o, false); });
      toggle(b, willOpen);
    }));
  }

  /* Planos: mensal / anual */
  const billing = $('.billing');
  if (billing) {
    const opts = $$('[data-bill]', billing);
    const set = (mode) => {
      opts.forEach(o => o.setAttribute('aria-checked', String(o.dataset.bill === mode)));
      billing.classList.toggle('is-annual', mode === 'a');
      $$('.price [data-m]').forEach(el => {
        el.classList.add('is-swap');
        setTimeout(() => { el.textContent = mode === 'a' ? el.dataset.a : el.dataset.m; el.classList.remove('is-swap'); }, reduce.matches ? 0 : 200);
      });
      $$('.price-note').forEach(n => { n.textContent = mode === 'a' ? n.dataset.noteA : n.dataset.noteM; });
    };
    opts.forEach(o => o.addEventListener('click', () => set(o.dataset.bill)));
    billing.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const mode = billing.classList.contains('is-annual') ? 'm' : 'a';
        set(mode); opts.find(o => o.dataset.bill === mode).focus();
      }
    });
  }

  /* Plano escolhido pré-seleciona o formulário */
  const planSelect = $('#f-plano');
  $$('[data-plan]').forEach(a => a.addEventListener('click', () => { if (planSelect) planSelect.value = a.dataset.plan; }));

  /* Depoimentos: troca automática com pausa ao passar o mouse ou focar */
  const voices = $('[data-voices]');
  if (voices) {
    const sec = voices.closest('.voices');
    const items = $$('.voice', voices);
    const dots = $$('.voices-dots button', voices);
    let i = 0, timer = null, inView = false;
    const DUR = 7000;
    const show = (n) => {
      i = (n + items.length) % items.length;
      items.forEach((it, k) => it.classList.toggle('is-on', k === i));
      dots.forEach((d, k) => {
        d.setAttribute('aria-selected', String(k === i));
        const s = d.firstElementChild; s.style.animation = 'none'; void s.offsetWidth; s.style.animation = '';
      });
    };
    const play = () => { stop(); if (reduce.matches || !inView) return; timer = setInterval(() => show(i + 1), DUR); };
    const stop = () => { clearInterval(timer); timer = null; };
    dots.forEach((d, k) => d.addEventListener('click', () => { show(k); play(); }));
    voices.addEventListener('mouseenter', () => { sec.classList.add('is-paused'); stop(); });
    voices.addEventListener('mouseleave', () => { sec.classList.remove('is-paused'); show(i); play(); });
    voices.addEventListener('focusin', () => { sec.classList.add('is-paused'); stop(); });
    voices.addEventListener('focusout', () => { sec.classList.remove('is-paused'); play(); });
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? (show(i), play()) : stop(); }, { threshold: 0.3 }).observe(voices);
    sec.style.setProperty('--dur', DUR + 'ms');
  }

  /* Formulário de demonstração */
  const form = $('[data-form]');
  if (form) {
    const tel = $('#f-tel');
    tel.addEventListener('input', () => {
      const d = tel.value.replace(/\D/g, '').slice(0, 11);
      let out = d;
      if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length > 7) out = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
      tel.value = out;
    });
    const setErr = (input, msg) => {
      const e = document.getElementById('e-' + input.name);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) input.setAttribute('aria-describedby', e.id); else input.removeAttribute('aria-describedby');
      e.textContent = msg;
    };
    const validate = () => {
      const nome = form.nome, t = form.tel;
      let ok = true;
      if (nome.value.trim().length < 2) { setErr(nome, 'Escreva seu nome para a recepção saber com quem falar.'); ok = false; } else setErr(nome, '');
      const digits = t.value.replace(/\D/g, '');
      if (digits.length < 10) { setErr(t, 'Informe o WhatsApp com DDD, por exemplo (11) 90000-0000.'); ok = false; } else setErr(t, '');
      return ok;
    };
    ['nome', 'tel'].forEach(n => form[n].addEventListener('blur', () => { if (form[n].getAttribute('aria-invalid') === 'true') validate(); }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) { form.querySelector('[aria-invalid=true]').focus(); return; }
      const btn = $('button[type=submit]', form);
      const ok = $('.form-ok', form);
      btn.classList.add('is-busy');
      setTimeout(() => {
        btn.classList.remove('is-busy');
        const first = form.nome.value.trim().split(/\s+/)[0];
        const horas = { manha: 'de manhã', tarde: 'à tarde', noite: 'à noite' };
        ok.textContent = `Pedido recebido, ${first}. Nesta demonstração nada foi enviado; no site real, a recepção confirmaria sua semana experimental ${horas[form.hora.value] || ''} pelo WhatsApp.`;
        ok.hidden = false;
        form.reset();
      }, reduce.matches ? 0 : 900);
    });
  }

  /* Ano no rodapé */
  const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();

  onScroll();
})();
