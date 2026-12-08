/* =====================================================================
   CONEJO EXPRESS — «El Puente»  ·  script.js
   Todo es mejora progresiva: el contenido es visible sin JS y cada módulo
   corre aislado (si uno falla, el resto sigue).
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- ÚNICO lugar del número de WhatsApp (formato 52 + 10 dígitos) ---------- */
  const WHATSAPP_NUMBER = "527351593614";

  const html = document.documentElement;
  const body = document.body;
  html.classList.add('js-ok');               // avisa al guardián del <head> que el JS arrancó
  setTimeout(() => body.classList.add('is-ready'), 2600); // seguro extra para el hero

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const RM = html.classList.contains('rm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const FINE = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const easeO = t => 1 - Math.pow(1 - t, 3);
  const safe = (fn, ...a) => { try { return fn(...a); } catch (e) { if (window.console) console.warn('[conejo]', e); } };

  const scrollMods = [];   // se ejecutan cuando cambia el scroll o el tamaño
  const frameMods = [];    // se ejecutan en cada cuadro (animaciones constantes)
  const vis = { hero: true, tape: true, ruta: false, fb: false };
  let vel = 0, lenis = null, dirty = true;

  const prog = el => {
    const r = el.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return total > 0 ? clamp(-r.top / total) : 0;
  };
  const waURL = t => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t)}`;
  const openWA = t => {
    const a = document.createElement('a');
    a.href = waURL(t); a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  };

  /* ====================== WHATSAPP ====================== */
  function initWA() {
    if (!WHATSAPP_NUMBER) {
      html.classList.add('no-wa');
      const btn = $('#formBtn'); if (btn) btn.hidden = true;
      const alt = $('#formAlt'); if (alt) alt.hidden = false;
      return;
    }
    $$('[data-wa]').forEach(a => {
      a.href = waURL(a.dataset.wa);
      a.target = '_blank'; a.rel = 'noopener';
    });
    const b = $('#waBubble');
    if (b && !RM) {
      setTimeout(() => b.classList.add('is-on'), 6000);
      setTimeout(() => b.classList.remove('is-on'), 11000);
    }
  }

  /* ====================== CARGADOR ====================== */
  function initLoader() {
    const L = $('#loader');
    let finished = false;
    const ready = () => { body.classList.add('is-ready'); };
    const finish = () => {
      if (finished) return; finished = true;
      if (L) L.classList.add('is-gone');
      html.style.overflow = '';
      if (lenis) lenis.start();
      ready();
    };
    if (!L) { ready(); return; }
    html.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    const fg = $('#lrFg'), num = $('#lcNum'), bar = $('#lBar');
    const dur = RM ? 300 : 1400;
    const t0 = performance.now();
    const step = now => {
      const p = clamp((now - t0) / dur);
      const e = easeIO(p);
      if (fg) fg.style.strokeDashoffset = String(100 - 100 * e);
      if (num) num.textContent = String(Math.round(e * 100)).padStart(3, '0') + ' %';
      L.style.setProperty('--lp', e.toFixed(3));
      if (p < 1 && !finished) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    const T = RM ? [300, 400, 600, 500] : [1400, 1750, 1900, 2250];
    setTimeout(() => { if (fg) fg.style.strokeDashoffset = '0'; if (num) num.textContent = '100 %'; if (bar) bar.classList.add('is-up'); }, T[0]);
    setTimeout(() => L.classList.add('is-out'), T[1]);
    setTimeout(ready, T[2]);
    setTimeout(finish, T[3]);
    setTimeout(finish, 2400); // tope absoluto
  }

  /* ====================== SCROLL SUAVE (Lenis) ====================== */
  function initLenis() {
    if (RM || !FINE || !window.Lenis) return;
    lenis = new window.Lenis({ duration: 1.25, smoothWheel: true });
    lenis.on('scroll', () => { dirty = true; });
  }
  function initAnchors() {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (!id || id === '#') return;
        const t = $(id); if (!t) return;
        e.preventDefault();
        closeMenu();
        if (lenis) lenis.scrollTo(t, { offset: -4, duration: 1.6 });
        else t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  /* ====================== REVELADO ====================== */
  function initReveal() {
    const els = $$('[data-reveal]');
    const show = el => el.classList.add('is-in');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      }), { threshold: 0, rootMargin: '0px 0px -6% 0px' });
      els.forEach(el => io.observe(el));
    }
    // respaldo por geometría
    const geo = () => {
      const vh = window.innerHeight;
      els.forEach(el => {
        if (el.classList.contains('is-in')) return;
        const r = el.getBoundingClientRect();
        if (r.top < vh * .94 && r.bottom > 0) show(el);
      });
    };
    let raf = 0;
    const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; geo(); }); };
    window.addEventListener('scroll', sched, { passive: true });
    window.addEventListener('resize', sched);
    setTimeout(geo, 700);
    setTimeout(geo, 2000);
    setTimeout(geo, 4000);
  }

  /* ====================== ENCABEZADO / MENÚ ====================== */
  let closeMenu = () => {};
  function initHeader() {
    const burger = $('#burger'), menu = $('#menu'), prog$ = $('.progress');
    const set = open => {
      if (!burger || !menu) return;
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      html.style.overflow = open ? 'hidden' : '';
      if (lenis) open ? lenis.stop() : lenis.start();
    };
    closeMenu = () => { if (menu && menu.classList.contains('is-open')) set(false); };
    if (burger) burger.addEventListener('click', () => set(!menu.classList.contains('is-open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    $$('.menu a').forEach(a => a.addEventListener('click', () => set(false)));
    window.addEventListener('resize', () => { if (window.innerWidth >= 900) closeMenu(); });
    scrollMods.push(y => {
      if (!prog$) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      prog$.style.setProperty('--sp', max > 0 ? clamp(y / max).toFixed(4) : 0);
    });
  }

  /* ====================== CURSOR ====================== */
  function initCursor() {
    const c = $('#cursor');
    if (!c || !FINE || RM) return;
    let x = 0, y = 0, tx = 0, ty = 0;
    window.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; c.classList.add('is-on'); }, { passive: true });
    document.addEventListener('pointerover', e => { if (e.target.closest && e.target.closest('[data-cursor]')) c.classList.add('is-cta'); });
    document.addEventListener('pointerout', e => { if (e.target.closest && e.target.closest('[data-cursor]')) c.classList.remove('is-cta'); });
    document.addEventListener('mouseleave', () => c.classList.remove('is-on'));
    frameMods.push(dt => {
      const k = 1 - Math.pow(.0005, dt);
      x = lerp(x, tx, k); y = lerp(y, ty, k);
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    });
  }

  /* ====================== HERO ====================== */
  function initHero() {
    const hero = $('#inicio');
    // ventanas encendidas de los rascacielos
    $$('.sky').forEach(svg => {
      const g = $('.wins', svg); if (!g) return;
      const ns = 'http://www.w3.org/2000/svg';
      $$('.b', svg).forEach(b => {
        const bb = b.getBBox();
        const n = Math.min(14, Math.floor((bb.width * bb.height) / 520));
        for (let i = 0; i < n; i++) {
          const r = document.createElementNS(ns, 'rect');
          r.setAttribute('x', (bb.x + 5 + Math.random() * Math.max(1, bb.width - 10)).toFixed(1));
          r.setAttribute('y', (bb.y + 8 + Math.random() * Math.max(1, bb.height - 16)).toFixed(1));
          r.setAttribute('width', '2'); r.setAttribute('height', '3');
          r.style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
          r.style.animationDuration = (2 + Math.random() * 3).toFixed(2) + 's';
          g.appendChild(r);
        }
      });
    });

    // estelas de luz
    const cv = $('#trails');
    if (cv && cv.getContext) {
      const ctx = cv.getContext('2d');
      let W = 0, H = 0, dpr = 1, lines = [];
      const mk = (initial) => {
        const dir = Math.random() < .5 ? 1 : -1;
        const yy = H * (.66 + Math.random() * .3);
        const depth = (yy / H - .5) * 2;
        return {
          dir, y: yy, len: 80 + Math.random() * 180,
          sp: (120 + Math.random() * 300) * (.55 + depth * .6),
          w: .8 + Math.random() * 1.8 * (.5 + depth),
          x: initial ? Math.random() * W : (dir > 0 ? -300 : W + 300)
        };
      };
      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = cv.clientWidth; H = cv.clientHeight;
        cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = W < 700 ? 28 : 60;
        lines = Array.from({ length: n }, () => mk(true));
        if (RM) draw();
      };
      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        for (const l of lines) {
          const x2 = l.x - l.dir * l.len;
          const g = ctx.createLinearGradient(x2, 0, l.x, 0);
          const c = l.dir > 0 ? '255,244,214' : '255,60,70';
          g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},.95)`);
          ctx.strokeStyle = g; ctx.lineWidth = l.w; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x2, l.y); ctx.lineTo(l.x, l.y); ctx.stroke();
          ctx.fillStyle = `rgba(${c},.9)`;
          ctx.beginPath(); ctx.arc(l.x, l.y, l.w * 1.2, 0, 6.283); ctx.fill();
        }
      };
      resize();
      window.addEventListener('resize', resize);
      if (!RM) {
        frameMods.push(dt => {
          if (!vis.hero) return;
          const sf = 1 + Math.min(Math.abs(vel) / 500, 3);
          for (let i = 0; i < lines.length; i++) {
            const l = lines[i];
            l.x += l.dir * l.sp * sf * dt;
            if ((l.dir > 0 && l.x - l.len > W + 20) || (l.dir < 0 && l.x + l.len < -20)) lines[i] = mk(false);
          }
          draw();
        });
      }
    }

    // inclinación 3D de la tarjeta del camión
    const tilt = $('#tilt'), card = $('.hero__card');
    if (tilt && card && FINE && !RM) {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        tilt.style.setProperty('--ry', (nx * 16).toFixed(2) + 'deg');
        tilt.style.setProperty('--rx', (-ny * 16).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', () => { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); });
    }

    // parallax del hero al hacer scroll
    const text = $('#heroText'), skies = $$('.sky');
    scrollMods.push((y, vh) => {
      const r = hero.getBoundingClientRect();
      vis.hero = r.bottom > 0 && r.top < vh;
      if (RM || y > vh * 1.3) return;
      const p = clamp(y / vh);
      if (text) { text.style.transform = `translateY(${(-p * 70).toFixed(1)}px)`; text.style.opacity = String(clamp(1 - p * 1.15)); }
      skies.forEach(s => { s.style.transform = `translateY(${(y * .35).toFixed(1)}px)`; });
    });
  }

  /* ====================== CINTAS ====================== */
  function initTape() {
    const sec = $('#cinta');
    const bands = $$('.tape__band', sec).map(b => ({
      b, track: $('.tape__track', b), dir: +b.dataset.dir, pos: 0, w: 1, paused: false, m: 1
    }));
    const measure = () => bands.forEach(o => { o.w = o.track.scrollWidth / 3 || 1; });
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    bands.forEach(o => {
      o.b.addEventListener('pointerenter', () => { o.paused = true; });
      o.b.addEventListener('pointerleave', () => { o.paused = false; });
    });
    scrollMods.push((y, vh) => { const r = sec.getBoundingClientRect(); vis.tape = r.bottom > -50 && r.top < vh + 50; });
    if (RM) return;
    frameMods.push(dt => {
      if (!vis.tape) return;
      const boost = 1 + Math.min(Math.abs(vel) / 260, 5);
      const sk = clamp(vel / 140, -9, 9);
      bands.forEach(o => {
        o.m = lerp(o.m, vel < -40 ? -1 : 1, .08);
        if (!o.paused) o.pos += o.dir * o.m * (o.w / 28) * boost * dt;
        o.pos = ((o.pos % o.w) + o.w) % o.w - o.w;
        o.track.style.transform = `translate3d(${o.pos.toFixed(2)}px,0,0) skewX(${(-sk).toFixed(2)}deg)`;
      });
    });
  }

  /* ====================== COMPROMISO ====================== */
  function initComp() {
    const sec = $('#compromiso'), txt = $('.comp__text', sec), bar = $('#compBar');
    if (RM || !txt) return;
    const split = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) f.append(t);
            else { const s = document.createElement('span'); s.className = 'wd'; s.textContent = t; f.append(s); }
          });
          n.replaceWith(f);
        } else if (n.nodeType === 1) split(n);
      });
    };
    split(txt);
    const words = $$('.wd', txt);
    const N = words.length;
    const c0 = [159, 176, 214], c1 = [255, 255, 255];
    scrollMods.push(() => {
      const p = prog(sec);
      const wp = clamp((p - .06) / .8) * (N + 2);
      words.forEach((w, i) => {
        const k = clamp(wp - i);
        w.style.opacity = (.16 + .84 * k).toFixed(3);
        const keyEl = w.parentElement.classList.contains('key') ? w.parentElement : null;
        if (keyEl) {
          const on = k > .92;
          keyEl.classList.toggle('on', on);
          w.style.color = on ? '#FFD21F' : '';
        } else {
          w.style.color = `rgb(${Math.round(lerp(c0[0], c1[0], k))},${Math.round(lerp(c0[1], c1[1], k))},${Math.round(lerp(c0[2], c1[2], k))})`;
        }
      });
      if (bar) bar.style.setProperty('--cp', p.toFixed(3));
    });
  }

  /* ====================== SERVICIOS (tarjetas apiladas) ====================== */
  function initStack() {
    const cards = $$('.scard');
    if (!cards.length || RM) return;
    scrollMods.push((y, vh) => {
      const tops = cards.map(c => c.getBoundingClientRect().top);
      cards.forEach((c, i) => {
        let cover = 0;
        for (let j = i + 1; j < cards.length; j++) {
          const stick = 84 + j * 16;
          cover += clamp(1 - (tops[j] - stick) / (vh * .7));
        }
        c.style.transform = `scale(${(1 - .035 * cover).toFixed(4)})`;
        c.style.filter = cover > .01 ? `brightness(${(1 - .11 * cover).toFixed(3)})` : '';
      });
    });
  }

  /* ====================== RUTA (mapa de puntos) ====================== */
  function initRuta() {
    const sec = $('#ruta'), svg = $('#map'), wrap = $('#mapWrap');
    if (!sec || !svg || !wrap) return;
    const poly = [[-124.7,48.4],[-124,46.3],[-124.2,43],[-124.4,40.4],[-123,38],[-121.9,36.6],[-120.6,34.5],[-118.5,34],[-117.1,32.5],[-116,30.8],[-115.1,29.3],[-114.1,27.8],[-112.8,26.3],[-112.1,24.6],[-110,22.9],[-109.6,23.6],[-110.3,24.4],[-111.4,26],[-112.4,28.2],[-113.9,30.8],[-114.8,31.8],[-113.2,31],[-112.2,29],[-110.9,27.9],[-109.5,26.3],[-108.4,25],[-106.4,23.2],[-105.4,21.5],[-105.3,20.4],[-104.3,19.1],[-102.2,17.9],[-100,16.8],[-97.5,15.9],[-95,16.2],[-93.5,15.8],[-92.2,14.6],[-91.4,16],[-90.5,17.8],[-89.2,17.8],[-88.2,18.5],[-87.4,20],[-86.8,21.2],[-88,21.5],[-90.3,21],[-90.4,19.8],[-91.5,18.5],[-92.5,18.5],[-94.5,18.2],[-96.1,19],[-97.2,20.5],[-97.8,22.4],[-97.4,25],[-97.2,25.9],[-97.4,27.4],[-95.5,28.7],[-94,29.6],[-91.5,29.5],[-89.4,29],[-89.5,30.2],[-88,30.3],[-86,30.3],[-84,30],[-83,29],[-82.7,27.7],[-81.9,26.2],[-80.5,25.2],[-80,26.8],[-80.9,29.5],[-81.4,31],[-79.5,33],[-77.5,34.2],[-75.6,35.4],[-76,37],[-75.3,38.6],[-74,39.7],[-74,40.6],[-72,41],[-70,41.7],[-70.8,42.7],[-70.2,43.7],[-68,44.5],[-67,44.8],[-67.8,47.1],[-69.2,47.4],[-70.8,45.3],[-74.7,45],[-76.5,44.1],[-79,43.3],[-83,42.2],[-83.5,46],[-89.5,48],[-95.2,49],[-123,49]];
    const inside = (lon, lat) => {
      let c = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
        if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) c = !c;
      }
      return c;
    };
    let d = '';
    for (let x = 5; x < 1200; x += 11) for (let y = 5; y < 720; y += 11) {
      if (inside(x / 20 - 125, 50 - y / 20)) d += `M${x} ${y}h.01`;
    }
    $('#landDim').setAttribute('d', d);
    $('#landLit').setAttribute('d', d);

    const lbls = $$('.lbl, .pin', svg);
    const applyView = (cx, cy, w) => {
      const cw = wrap.clientWidth || 1, ch = wrap.clientHeight || 1;
      const aspect = cw / ch;
      const h = w / aspect;
      let x = w <= 1200 ? clamp(cx - w / 2, 0, 1200 - w) : (1200 - w) / 2;
      let y = h <= 720 ? clamp(cy - h / 2, 0, 720 - h) : (720 - h) / 2;
      svg.setAttribute('viewBox', `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
      const s = (cw < 520 ? .86 : 1) / (cw / w);
      if (Math.abs(s - (applyView.s || 0)) > .015) {
        applyView.s = s;
        lbls.forEach(l => { l.style.transform = `scale(${s.toFixed(3)})`; });
      }
    };
    const fullW = () => { const a = (wrap.clientWidth || 1) / (wrap.clientHeight || 1); return Math.max(1040, 560 * a); };
    const FULL = { cx: 590, cy: 405 };

    const r1 = $('#route1'), r2 = $('#route2');
    const L1 = r1.getTotalLength(), L2 = r2.getTotalLength();
    const truck = $('#mapTruck'), mt = $('.mt', truck), spot = $('#mapSpot'), barr = $('#barr');
    const steps = $$('.step', sec), rail = $$('.rail li', sec);

    if (RM) {
      applyView(FULL.cx, FULL.cy, fullW());
      window.addEventListener('resize', () => applyView(FULL.cx, FULL.cy, fullW()));
      truck.setAttribute('transform', 'translate(1020 186)');
      return;
    }

    r1.style.strokeDasharray = L1; r2.style.strokeDasharray = L2;
    r1.style.strokeDashoffset = L1; r2.style.strokeDashoffset = L2;

    const view = { cx: 525, cy: 617, w: 1200 / 2.8 };
    let P = 0, curStep = 0, firstFrame = true;
    scrollMods.push((y, vh) => {
      const r = sec.getBoundingClientRect();
      vis.ruta = r.bottom > -100 && r.top < vh + 100;
      P = prog(sec);
    });
    const setStep = s => {
      if (s === curStep) return;
      curStep = s;
      sec.dataset.step = String(s);
      steps.forEach((el, i) => el.classList.toggle('is-active', i === s - 1));
      rail.forEach((el, i) => el.classList.toggle('is-on', i <= s - 1));
    };
    frameMods.push(dt => {
      if (!vis.ruta && !firstFrame) return;
      firstFrame = false;
      const p = P;
      setStep(p < .22 ? 1 : p < .45 ? 2 : p < .78 ? 3 : 4);
      const t = p < .45 ? 0 : clamp((p - .45) / .33);
      const dist = t * (L1 + L2);
      let pt, a;
      if (dist <= L1) {
        pt = r1.getPointAtLength(dist);
        const q = r1.getPointAtLength(Math.min(L1, dist + 2)), q0 = r1.getPointAtLength(Math.max(0, dist - 2));
        a = Math.atan2(q.y - q0.y, q.x - q0.x);
      } else {
        const dd = dist - L1;
        pt = r2.getPointAtLength(dd);
        const q = r2.getPointAtLength(Math.min(L2, dd + 2)), q0 = r2.getPointAtLength(Math.max(0, dd - 2));
        a = Math.atan2(q.y - q0.y, q.x - q0.x);
      }
      r1.style.strokeDashoffset = String(L1 - Math.min(dist, L1));
      r2.style.strokeDashoffset = String(L2 - Math.max(0, dist - L1));
      const deg = a * 180 / Math.PI;
      const flip = Math.abs(deg) > 90 ? -1 : 1;
      truck.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      mt.style.transform = `rotate(${deg.toFixed(1)}deg) scale(1, ${flip})`;
      spot.setAttribute('cx', pt.x.toFixed(1)); spot.setAttribute('cy', pt.y.toFixed(1));
      if (barr) barr.classList.toggle('up', dist > L1 * .88);

      // cámara
      let tx, ty, tw;
      if (p < .45) { tx = 525; ty = 617; tw = 1200 / 2.8; }
      else if (p < .78) { const u = easeIO(clamp((p - .45) / .2)); tx = pt.x; ty = pt.y; tw = 1200 / lerp(2.8, 2.2, u); }
      else {
        const u = easeIO(clamp((p - .78) / .22));
        tx = lerp(1020, FULL.cx, u); ty = lerp(186, FULL.cy, u); tw = lerp(1200 / 2.2, fullW(), u);
      }
      const k = 1 - Math.pow(.002, dt);
      view.cx = lerp(view.cx, tx, k); view.cy = lerp(view.cy, ty, k); view.w = lerp(view.w, tw, k);
      applyView(view.cx, view.cy, view.w);
    });
  }

  /* ====================== CAMIÓN (la foto que se abre) ====================== */
  function initCam() {
    const sec = $('#camion'), frame = $('#camFrame'), bg = $('.cam__bgtext', sec);
    if (!sec || !frame || RM) return;
    scrollMods.push((y, vh) => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const p = prog(sec), vw = window.innerWidth, mobile = vw < 640;
      const e = easeIO(clamp(p / .7));
      const w0 = vw * (mobile ? .86 : .78), h0 = w0 * 400 / 550;
      const w1 = mobile ? vw : Math.min(vw, 1180), h1 = vh * (mobile ? .62 : .82);
      frame.style.setProperty('--w', lerp(w0, w1, e).toFixed(1) + 'px');
      frame.style.setProperty('--h', lerp(h0, h1, e).toFixed(1) + 'px');
      frame.style.setProperty('--r', lerp(32, mobile ? 0 : 24, e).toFixed(1) + 'px');
      frame.style.setProperty('--z', lerp(1, 1.12, p).toFixed(4));
      if (bg) {
        const total = Math.max(0, bg.offsetWidth - vw * .9);
        bg.style.setProperty('--tx', (vw * .08 - total * p).toFixed(1) + 'px');
      }
      sec.classList.toggle('is-hot', p > .6);
      sec.classList.toggle('is-cta', p > .85);
    });
  }

  /* ====================== PILARES ====================== */
  function initPilares() {
    const ws = $$('.pilar-w');
    if (RM) return;
    scrollMods.push((y, vh) => {
      const wide = window.innerWidth >= 900;
      ws.forEach(w => {
        const par = +w.dataset.par || 0;
        if (!wide || !par) { w.style.setProperty('--py', '0px'); return; }
        const r = w.getBoundingClientRect();
        const q = clamp((vh - r.top) / (vh + r.height));
        w.style.setProperty('--py', (par * q).toFixed(1) + 'px');
      });
    });
    if (!FINE) return;
    $$('.pilar').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(800px) rotateX(${(-ny * 10).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg)`;
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  /* ====================== COBERTURA (pasaporte) ====================== */
  function initPassport() {
    const track = $('#passTrack'), pass = $('#passport');
    if (!track || !pass || RM) return;
    const stamps = $$('.stamp', pass);
    const th = [.30, .40, .50, .58, .68, .78];
    scrollMods.push((y, vh) => {
      const r = track.getBoundingClientRect();
      if (r.bottom < -100 && stamps.every(s => s.classList.contains('is-on'))) return;
      const p = prog(track);
      const ang = 70 * (1 - easeIO(clamp(p / .32)));
      pass.style.setProperty('--ang', ang.toFixed(1));
      stamps.forEach((s, i) => {
        const on = p > th[i] || r.bottom < 0;
        if (on && !s.classList.contains('is-on')) {
          s.classList.add('is-on');
          if (window.anime && s.parentElement) {
            const holder = s.parentElement;
            const w = document.createElement('i');
            w.className = 'wave';
            w.style.left = (s.offsetLeft + s.offsetWidth / 2) + 'px';
            w.style.top = (s.offsetTop + s.offsetHeight / 2) + 'px';
            w.style.color = s.classList.contains('stamp--b') ? '#2F6FDB' : '#138A43';
            holder.appendChild(w);
            window.anime({ targets: w, scale: [.6, 2.3], opacity: [.75, 0], duration: 750, easing: 'easeOutQuad', complete: () => w.remove() });
          }
        } else if (!on && s.classList.contains('is-on')) s.classList.remove('is-on');
      });
    });
  }

  /* ====================== TABLERO DE SALIDAS (flip-board) ====================== */
  function initFB() {
    const wrap = $('.fbwrap'), fb = $('#fb');
    if (!fb) return;
    const cols = $$('.fb__c', fb).map((el, i) => {
      const len = +el.dataset.len, text = el.dataset.t;
      el.setAttribute('aria-hidden', 'true');
      el.textContent = '';
      const cells = [];
      for (let k = 0; k < len; k++) { const s = document.createElement('span'); s.className = 'fc'; el.appendChild(s); cells.push(s); }
      const o = { el, cells, len, row: Math.floor(i / 3), st: el.classList.contains('fb__st'), col: i % 3 };
      setText(o, text);
      return o;
    });
    function setText(o, text) {
      const t = text.padEnd(o.len, ' ');
      o.cells.forEach((c, i) => { c.textContent = t[i] === ' ' ? '' : t[i]; });
    }
    const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const scramble = (o, text, base) => {
      const t = text.padEnd(o.len, ' ');
      o.cells.forEach((c, i) => {
        for (let k = 0; k < 6; k++) {
          setTimeout(() => {
            c.textContent = k === 5 ? (t[i] === ' ' ? '' : t[i]) : (t[i] === ' ' && k > 2 ? '' : CH[Math.floor(Math.random() * CH.length)]);
            c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip');
          }, base + i * 28 + k * 55 + o.col * 90);
        }
      });
    };
    if (RM) return;
    let started = false, state = 0;
    scrollMods.push((y, vh) => {
      const r = fb.getBoundingClientRect();
      vis.fb = r.bottom > 0 && r.top < vh;
      if (!started && wrap && wrap.classList.contains('is-in')) {
        started = true;
        cols.forEach(o => scramble(o, o.el.dataset.t, o.row * 160 + 350));
      }
    });
    setInterval(() => {
      if (!started || !vis.fb || document.hidden) return;
      state = 1 - state;
      const txt = state ? 'COTIZA AHORA' : 'PREGUNTA FECHA';
      cols.filter(o => o.st).forEach(o => scramble(o, txt, o.row * 120));
    }, 7000);
  }

  /* ====================== PREGUNTAS ====================== */
  function initFAQ() {
    const items = $$('.faq__item');
    items.forEach(it => {
      const q = $('.faq__q', it);
      q.addEventListener('click', () => {
        const open = !it.classList.contains('is-open');
        items.forEach(o => { o.classList.remove('is-open'); $('.faq__q', o).setAttribute('aria-expanded', 'false'); });
        if (open) { it.classList.add('is-open'); q.setAttribute('aria-expanded', 'true'); }
      });
    });
  }

  /* ====================== FORMULARIO + TELÉFONO ====================== */
  function initForm() {
    const form = $('#form'); if (!form) return;
    const nombre = $('#f-nombre'), destino = $('#f-destino'), detalle = $('#f-detalle');
    const bubble = $('#bubbleText'), contact = $('#contacto');
    const tipo = () => (form.querySelector('input[name="tipo"]:checked') || {}).value || 'México → USA';
    const build = (preview) => {
      const n = nombre.value.trim() || (preview ? '…' : '');
      const dst = destino.value || (preview ? '…' : '');
      const det = detalle.value.trim();
      return `Hola Conejo Express 👋 Soy ${n}. Quiero cotizar un envío ${tipo()} con destino a ${dst}.` + (det ? ` Detalles: ${det}.` : '') + ' ¡Gracias!';
    };
    const SAMPLE = 'Hola Conejo Express 👋 Quiero cotizar un envío México → USA con destino a Los Ángeles.';
    let touched = false, typed = false;
    if (bubble) bubble.textContent = SAMPLE;
    const live = () => { touched = true; if (bubble) bubble.textContent = build(true); };
    form.addEventListener('input', live);
    form.addEventListener('change', live);
    if (bubble && !RM) {
      scrollMods.push((y, vh) => {
        if (typed || !contact) return;
        if (contact.getBoundingClientRect().top < vh * .6) {
          typed = true;
          bubble.textContent = '';
          let i = 0;
          const tick = () => { if (touched) return; bubble.textContent = SAMPLE.slice(0, ++i); if (i < SAMPLE.length) setTimeout(tick, 30); };
          tick();
        }
      });
    }
    const err = (el, id, msg) => {
      const p = $('#' + id); if (p) p.textContent = msg;
      if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      let bad = null;
      if (!nombre.value.trim()) { err(nombre, 'e-nombre', 'Dinos tu nombre para saludarte.'); bad = bad || nombre; } else err(nombre, 'e-nombre', '');
      if (!destino.value) { err(destino, 'e-destino', 'Elige el destino de tu envío.'); bad = bad || destino; } else err(destino, 'e-destino', '');
      if (bad) { bad.focus(); return; }
      if (!WHATSAPP_NUMBER) return;
      openWA(build(false));
    });
    // botón magnético
    const btn = $('#formBtn');
    if (btn && FINE && !RM) {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 10}px,${((e.clientY - r.top) / r.height - .5) * 8}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    }
    // teléfono reacciona al cursor
    const ph = $('#phone'), pw = $('.phonewrap');
    if (ph && pw && FINE && !RM) {
      pw.addEventListener('pointermove', e => {
        const r = pw.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        ph.style.transform = `rotateY(${(-10 + nx * 14).toFixed(1)}deg) rotateX(${(5 - ny * 10).toFixed(1)}deg)`;
      });
      pw.addEventListener('pointerleave', () => { ph.style.transform = ''; });
    }
  }

  /* ====================== FOOTER ====================== */
  function initFooter() {
    const big = $('#bigword'), top = $('#toTop');
    if (top) top.addEventListener('click', () => {
      if (lenis) lenis.scrollTo(0, { duration: 1.8 });
      else window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    });
    if (!big || RM) return;
    big.style.setProperty('--fill', '0%');
    scrollMods.push((y, vh) => {
      const r = big.getBoundingClientRect();
      if (r.top > vh + 100) return;
      const q = clamp((vh - r.top) / (vh * .75));
      big.style.setProperty('--fill', (q * 100).toFixed(1) + '%');
      big.style.setProperty('--fy', ((1 - q) * 50).toFixed(1) + 'px');
    });
  }

  /* ====================== BUCLE PRINCIPAL ====================== */
  function startLoop() {
    let last = performance.now(), lastY = window.scrollY || 0;
    const onDirty = () => { dirty = true; };
    window.addEventListener('scroll', onDirty, { passive: true });
    window.addEventListener('resize', onDirty);
    window.addEventListener('load', onDirty);
    const frame = now => {
      requestAnimationFrame(frame);
      const dt = Math.min(Math.max((now - last) / 1000, .001), .05); last = now;
      if (document.hidden) return;
      if (lenis) lenis.raf(now);
      const y = window.scrollY || window.pageYOffset || 0;
      vel += (((y - lastY) / dt) - vel) * .12;
      if (Math.abs(vel) < 1) vel = 0;
      if (y !== lastY || dirty) {
        lastY = y; dirty = false;
        const vh = window.innerHeight;
        for (const f of scrollMods) safe(f, y, vh);
      }
      for (const f of frameMods) safe(f, dt, now);
    };
    requestAnimationFrame(frame);
    // respaldos: recalcula tras cargar fuentes/imágenes
    setTimeout(onDirty, 800); setTimeout(onDirty, 2200);
  }

  /* ====================== ARRANQUE ====================== */
  safe(initLenis);
  safe(initWA);
  safe(initLoader);
  safe(initAnchors);
  safe(initReveal);
  safe(initHeader);
  safe(initCursor);
  safe(initHero);
  safe(initTape);
  safe(initComp);
  safe(initStack);
  safe(initRuta);
  safe(initCam);
  safe(initPilares);
  safe(initPassport);
  safe(initFB);
  safe(initFAQ);
  safe(initForm);
  safe(initFooter);
  startLoop();
})();
