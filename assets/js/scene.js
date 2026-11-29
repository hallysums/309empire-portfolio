/* 309 Empire — cenas 3D: monograma do hero e vitrine dos sites */
import * as THREE from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMob = () => matchMedia('(max-width: 860px)').matches;

function canWebGL() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
  catch (e) { return false; }
}
if (!canWebGL()) { document.documentElement.classList.add('no-webgl'); }
else {
  try { heroMonogram(); } catch (e) { console.warn('monograma 3D indisponível', e); }
  try { vitrine(); } catch (e) { console.warn('vitrine 3D indisponível', e); document.documentElement.classList.add('no-webgl'); }
}

function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  return r;
}

/* roda o laço só quando a seção está na tela */
function loopWhenVisible(el, frame) {
  let on = false, raf = 0, last = performance.now();
  const step = (now) => { const dt = Math.min(.05, (now - last) / 1000); last = now; frame(dt, now / 1000); if (on) raf = requestAnimationFrame(step); };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; last = performance.now(); raf = requestAnimationFrame(step); }
    else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
  }, { threshold: 0.01 }).observe(el);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { on = false; cancelAnimationFrame(raf); } });
}

/* arrastar com inércia */
function dragger(el, onClick) {
  const s = { v: 0, off: 0, down: false, moved: 0, x: 0, y: 0, lastT: 0, horiz: null };
  el.addEventListener('pointerdown', (e) => { s.down = true; s.moved = 0; s.x = e.clientX; s.y = e.clientY; s.horiz = null; s.lastT = performance.now(); s.v = 0; });
  addEventListener('pointermove', (e) => {
    if (!s.down) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (s.horiz === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) s.horiz = Math.abs(dx) > Math.abs(dy);
    if (s.horiz === false) return;
    s.x = e.clientX; s.y = e.clientY; s.moved += Math.abs(dx);
    const now = performance.now(), dt = Math.max(1, now - s.lastT); s.lastT = now;
    const d = dx / el.clientWidth * Math.PI * 1.3;
    s.off += d; s.v = d / dt * 16;
  }, { passive: true });
  const up = (e) => { if (!s.down) return; s.down = false; if (s.moved < 6 && onClick && e.target === el.querySelector('canvas')) onClick(e); };
  addEventListener('pointerup', up); addEventListener('pointercancel', () => { s.down = false; });
  return s;
}

/* ---------------- monograma 3E ---------------- */
function heroMonogram() {
  const host = document.querySelector('[data-mono]');
  const canvas = host.querySelector('canvas');
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  /* as barras do monograma oficial (viewBox 100 x 100) */
  const rects = [[0,0,46,11],[12,44.5,34,11],[0,89,46,11],[35,0,11,100],[54,0,11,100],[54,0,46,11],[54,44.5,34,11],[54,89,46,11]];
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xECEAE5, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.18, envMapIntensity: 1.1 });
  const edge = new THREE.MeshPhysicalMaterial({ color: 0xB89B74, metalness: 0.9, roughness: 0.25, envMapIntensity: 1.3 });
  const mono = new THREE.Group();
  const S = 0.03, D = 16;
  rects.forEach(([x, y, w, h]) => {
    const g = new RoundedBoxGeometry(w * S, h * S, D * S, 3, 0.012 * 3);
    const m = new THREE.Mesh(g, mat);
    m.position.set((x + w / 2 - 50) * S, (50 - (y + h / 2)) * S, 0);
    mono.add(m);
    const back = new THREE.Mesh(new RoundedBoxGeometry(w * S, h * S, 0.04, 2, 0.01), edge);
    back.position.set(m.position.x, m.position.y, -D * S / 2 - 0.015);
    mono.add(back);
  });
  const root = new THREE.Group(); root.add(mono); scene.add(root);

  /* anel de partículas em volta */
  const N = isMob() ? 260 : 520, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, r = 2.35 + (Math.random() - .5) * .5, y = (Math.random() - .5) * .18;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(a) * r;
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const ring = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xB89B74, size: 0.018, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = 1.15; ring.rotation.z = -.25;
  scene.add(ring);

  const key = new THREE.DirectionalLight(0xFFF1DD, 2.2); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x2A47A8, 4); rim.position.set(4, -1, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0x8A9AB3, .35));

  const resize = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(host); resize();

  const drag = dragger(host);
  const pointer = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - .5; pointer.y = e.clientY / innerHeight - .5; }, { passive: true });

  let rotY = -0.5, t0 = 0;
  loopWhenVisible(host, (dt, t) => {
    if (!t0) t0 = t;
    const intro = Math.min(1, (t - t0) / 2.2), ease = 1 - Math.pow(1 - intro, 4);
    if (!drag.down) { drag.off += drag.v; drag.v *= 0.94; }
    const idle = reduce ? 0 : Math.sin(t * 0.45) * 0.42;
    rotY += ((idle + drag.off) - rotY) * 0.08;
    root.rotation.y = rotY + (1 - ease) * -1.6;
    root.rotation.x += ((reduce ? 0 : pointer.y * 0.25) - root.rotation.x) * 0.05;
    root.position.y = reduce ? 0 : Math.sin(t * 0.9) * 0.06;
    root.scale.setScalar(0.85 + ease * 0.15);
    ring.rotation.y += reduce ? 0 : dt * 0.08;
    renderer.render(scene, camera);
  });
  host.classList.add('is-ready');
}

/* ---------------- vitrine dos sites ---------------- */
function vitrine() {
  const stage = document.querySelector('[data-stage]');
  const canvas = stage.querySelector('canvas');
  const renderer = makeRenderer(canvas);
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  const sites = [
    { key: 'prensa', href: 'demos/prensa/index.html' },
    { key: 'bento', href: 'demos/bento/index.html' },
    { key: 'tempera', href: 'demos/tempera/index.html' },
  ];
  const mob = isMob();
  const W = mob ? 1.62 : 3.3, H = mob ? 3.5 : 2.06, R = mob ? 2.15 : 3.5;
  const loader = new THREE.TextureLoader();
  const ring = new THREE.Group(); scene.add(ring);
  const fadeTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#fff'); gr.addColorStop(.55, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); return t; })();
  const frameMat = new THREE.MeshBasicMaterial({ color: 0x0F182B });
  const panels = sites.map((s, i) => {
    const tex = loader.load(`assets/img/shot-${s.key}-${mob ? 'mob' : 'desk'}.jpg`);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const g = new THREE.Group();
    const bez = mob ? 0.07 : 0.06;
    const frame = new THREE.Mesh(new RoundedBoxGeometry(W + bez * 2, H + bez * 2, 0.05, 3, mob ? 0.1 : 0.03), frameMat);
    frame.position.z = -0.03; g.add(frame);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff }));
    scr.userData.index = i; g.add(scr);
    const refl = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: .09, alphaMap: fadeTex, depthWrite: false }));
    refl.scale.y = -1; refl.position.y = -H - 0.08; g.add(refl);
    ring.add(g);
    return { g, scr };
  });

  /* poeira dourada no fundo */
  const N = 300, p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { p[i * 3] = (Math.random() - .5) * 16; p[i * 3 + 1] = (Math.random() - .3) * 8; p[i * 3 + 2] = -4 - Math.random() * 8; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xB89B74, size: 0.03, transparent: true, opacity: .55, depthWrite: false }));
  scene.add(dust);

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
    const dist = (mob ? 6.6 : 6.4) * Math.max(1, (mob ? 0.62 : 1.45) / camera.aspect);
    camera.position.set(0, mob ? -0.15 : 0.15, dist); camera.lookAt(0, mob ? -0.2 : -0.12, 0); camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage); resize();

  const n = sites.length;
  const wrap = (v) => { v = ((v % n) + n) % n; return v > n / 2 ? v - n : v; };
  const spacing = mob ? W * 0.95 : W * 0.82;
  let target = 0, cur = 0, active = 0, lastInteract = performance.now();
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const drag = dragger(stage, (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(panels.map(p => p.scr))[0];
    if (!hit) return;
    const i = hit.object.userData.index;
    if (i === active) location.href = sites[i].href; else go(i);
  });
  const go = (i) => { target = Math.round(target) + wrap(i - Math.round(target)); lastInteract = performance.now(); };
  window.__vitrine.go = go;
  document.querySelector('[data-vprev]').addEventListener('click', () => { target = Math.round(target) - 1; lastInteract = performance.now(); });
  document.querySelector('[data-vnext]').addEventListener('click', () => { target = Math.round(target) + 1; lastInteract = performance.now(); });
  stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') target = Math.round(target) - 1; if (e.key === 'ArrowRight') target = Math.round(target) + 1; });

  let wasDown = false;
  const k = mob ? 1.1 : 0.75; /* quanto um arraste da largura da tela anda */
  loopWhenVisible(stage, (dt, t) => {
    if (drag.down) { wasDown = true; lastInteract = performance.now(); cur -= drag.off * k; drag.off = 0; target = cur; }
    else if (wasDown) { wasDown = false; target = Math.round(cur - drag.v * 5 * k); drag.off = 0; drag.v = 0; }
    if (!drag.down && !reduce && performance.now() - lastInteract > 6500) { target = Math.round(target) + 1; lastInteract = performance.now(); }
    if (!drag.down) cur += (target - cur) * Math.min(1, dt * 4.2);
    const idx = ((Math.round(cur) % n) + n) % n;
    if (idx !== active) { active = idx; window.__vitrine.set(idx); }
    panels.forEach(({ g, scr }, i) => {
      const rel = wrap(i - cur), ar = Math.abs(rel);
      g.position.set(rel * spacing, 0, -ar * (mob ? 1.9 : 1.5));
      g.rotation.y = -rel * (mob ? 0.5 : 0.62);
      g.renderOrder = 10 - Math.round(ar * 3);
      const c = 1 - Math.min(1, ar) * 0.62; scr.material.color.setRGB(c, c, c);
      g.visible = ar < 1.45;
    });
    ring.position.y = reduce ? 0 : Math.sin(t * .7) * .04;
    dust.rotation.y = reduce ? 0 : t * 0.01;
    renderer.render(scene, camera);
  });
  stage.tabIndex = 0;
  stage.setAttribute('aria-label', 'Vitrine 3D dos sites. Use as setas para trocar.');
}
