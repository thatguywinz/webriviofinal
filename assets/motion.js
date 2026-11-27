/* Webrivio — motion layer (Nov 2026 rebuild). Pairs with assets/site.css.
   Loads after enhance.js (which owns Lenis + ScrollTrigger registration).

   - Nothing here hides content. Every element is complete in the HTML; motion
     only animates from a softened state while the visitor scrolls. With JS off,
     reduced motion, or no GSAP, the static page stands.
   - Pinning (the "at a glance" rail) only runs at 900px and up.
   - Also owns the case-file dialog, which works with or without motion. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasST = typeof window.gsap !== 'undefined' && !!window.ScrollTrigger;

  /* ================= case-file dialog (always on) ================= */
  const modal = document.querySelector('.case-modal');
  if (modal && typeof modal.showModal === 'function') {
    const body = modal.querySelector('.case-modal-body');
    const full = modal.querySelector('[data-case-full]');
    let source = null;
    let lastFocus = null;
    let closeTimer = 0;
    const getSource = () => source || (source = fetch('/case-studies', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
      .then((t) => new DOMParser().parseFromString(t, 'text/html')));

    const open = (id, trigger) => getSource().then((doc) => {
      const art = doc.getElementById(id);
      if (!art) throw new Error('missing ' + id);
      // a stacked case file keeps its layout in .cf-in; take that, not the sticky shell
      const node = (art.querySelector('.cf-in') || art).cloneNode(true);
      node.removeAttribute('id');
      node.className = 'proof case-in-modal';
      node.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; });
      node.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
      node.querySelectorAll('.cf-count').forEach((n) => n.remove());
      const h = node.querySelector('h3');
      if (h) h.id = 'case-modal-title';
      body.replaceChildren(node);
      if (window.wireBA) node.querySelectorAll('.ba').forEach(window.wireBA);
      if (full) full.href = '/case-studies#' + id;
      lastFocus = trigger || document.activeElement;
      clearTimeout(closeTimer);
      if (modal.open) modal.close();
      modal.showModal();
      modal.scrollTop = 0;
      document.documentElement.classList.add('modal-open');
      if (window.lenis) window.lenis.stop();
      requestAnimationFrame(() => modal.classList.add('is-open'));
      const scr = node.querySelector('.proof-screen');
      if (scr && !reduce) setTimeout(() => scr.classList.add('is-playing'), 400);
    });
    const close = () => {
      modal.classList.remove('is-open');
      closeTimer = setTimeout(() => { if (modal.open) modal.close(); }, reduce ? 0 : 260);
    };
    modal.addEventListener('close', () => {
      document.documentElement.classList.remove('modal-open');
      if (window.lenis) window.lenis.start();
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    });
    modal.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-case-close]')) close();
    });
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-case]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault(); e.stopPropagation();
      open(a.dataset.case, a).catch(() => { location.href = a.href; });
    }, true);
    const work = document.getElementById('work');
    if (work && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((ents) => {
        if (ents.some((x) => x.isIntersecting)) { getSource().catch(() => {}); io.disconnect(); }
      }, { rootMargin: '400px 0px' });
      io.observe(work);
    }
  }

  /* ================= tile rail buttons (always on) ================= */
  document.querySelectorAll('.tiles-wrap').forEach((wrap) => {
    const rail = wrap.querySelector('.tiles');
    const prev = wrap.querySelector('[data-tiles-prev]');
    const next = wrap.querySelector('[data-tiles-next]');
    if (!rail || !prev || !next) return;
    const step = () => (rail.querySelector('.tile') || rail).getBoundingClientRect().width + 16;
    const sync = () => {
      prev.disabled = rail.scrollLeft < 8;
      next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
    };
    prev.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
    rail.addEventListener('scroll', sync, { passive: true });
    sync();
  });

  if (reduce || !hasST) return;
  const ST = window.ScrollTrigger;
  const desktop = matchMedia('(min-width: 900px)').matches;

  /* ================= hero hand-off (home) ================= */
  const hero = document.querySelector('.hero');
  const heroCopy = hero && hero.querySelector('.hero-copy');
  if (heroCopy) {
    gsap.to(heroCopy, { yPercent: -14, opacity: 0.12, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } });
    const field = hero.querySelector('.hero-field');
    if (field) gsap.to(field, { scale: 1.12, yPercent: 10, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } });
  }

  /* ================= Rejouice line reveal =================
     Split a statement into its rendered lines, mask each line, and slide the
     lines up in sequence when the statement enters. */
  const splitLines = (el) => {
    const words = [];
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w'; w.textContent = p;
            frag.appendChild(w); words.push(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          if (n.matches('a, .it, .dim, em, b, strong')) {
            // keep styled runs intact as one word group per word
            const cls = n.className; const tag = n.tagName.toLowerCase(); const href = n.getAttribute('href');
            const parts = n.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((p) => {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
              const inner = document.createElement(tag); if (cls) inner.className = cls; if (href) inner.setAttribute('href', href);
              inner.textContent = p;
              const w = document.createElement('span'); w.className = 'w'; w.appendChild(inner);
              frag.appendChild(w); words.push(w);
            });
            n.replaceWith(frag);
          } else walk(n);
        }
      });
    };
    walk(el);
    el.querySelectorAll('br').forEach((b) => b.remove());
    // group by line
    const lines = []; let top = null;
    words.forEach((w) => {
      const t = w.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
      lines[lines.length - 1].push(w);
    });
    el.textContent = '';
    lines.forEach((ws) => {
      const ln = document.createElement('span'); ln.className = 'ln';
      const inner = document.createElement('span');
      ws.forEach((w, i) => { inner.appendChild(w); if (i < ws.length - 1) inner.appendChild(document.createTextNode(' ')); });
      ln.appendChild(inner); el.appendChild(ln);
    });
    return [...el.querySelectorAll('.ln > span')];
  };
  const lineEls = [...document.querySelectorAll('[data-lines]')];
  const runLines = () => lineEls.forEach((el) => {
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const inner = splitLines(el);
    if (!el.hasAttribute('aria-label') && !/^H[1-6]$/.test(el.tagName)) el.setAttribute('aria-label', label);
    gsap.from(inner, {
      yPercent: 105, duration: 1.05, ease: 'power3.out', stagger: 0.09,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(runLines); else runLines();

  /* ================= Lusion ribbon: draws with the scroll ================= */
  document.querySelectorAll('.ribbon').forEach((svg) => {
    const path = svg.querySelector('path');
    const host = svg.closest('.ribbon-host') || svg.parentElement;
    if (!path || !host) return;
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;
    gsap.to(path, { strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: host, start: 'top 75%', end: 'bottom 60%', scrub: 0.8 } });
  });

  /* ================= Rejouice highlight: inset media opens to the frame ================= */
  document.querySelectorAll('.hl-frame').forEach((f) => {
    const img = f.querySelector('img');
    gsap.fromTo(f, { clipPath: 'inset(10% 12% 10% 12% round 28px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'none',
        scrollTrigger: { trigger: f, start: 'top 95%', end: 'center 55%', scrub: 0.6 } });
    if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none',
      scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });
  document.querySelectorAll('.panel img, .founder-card img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ================= rise: blocks settle in ================= */
  gsap.utils.toArray('[data-rise]').forEach((el) => {
    gsap.from(el, { y: 60, opacity: 0.001, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  gsap.utils.toArray('[data-stagger]').forEach((wrap) => {
    gsap.from(wrap.children, { y: 40, opacity: 0.001, duration: 0.9, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: wrap, start: 'top 88%', once: true } });
  });

  /* ================= Linear FIG art draws itself ================= */
  document.querySelectorAll('.fig-art svg, .tile-vis svg').forEach((svg) => {
    const shapes = [...svg.querySelectorAll('path, rect, circle, line, polyline, ellipse')];
    shapes.forEach((s) => { s.setAttribute('pathLength', '1'); s.style.strokeDasharray = '1'; s.style.strokeDashoffset = '1'; });
    gsap.to(shapes, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.04,
      scrollTrigger: { trigger: svg, start: 'top 85%', once: true } });
  });

  /* ================= Apple stats count up ================= */
  document.querySelectorAll('[data-count]').forEach((el) => {
    const to = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split('.')[1] || '').length;
    const fmt = (v) => (el.dataset.comma ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec));
    const o = { v: 0 };
    ST.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => {
      gsap.to(o, { v: to, duration: 1.8, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(o.v); },
        onComplete: () => { el.textContent = fmt(to); } });
    } });
  });

  /* ================= the leak: counter runs with the scroll ================= */
  document.querySelectorAll('[data-leak]').forEach((sec) => {
    const num = sec.querySelector('[data-leak-to]');
    if (!num) return;
    const to = parseFloat(num.dataset.leakTo);
    ST.create({ trigger: sec, start: 'top 80%', end: 'center 50%', scrub: 0.5,
      onUpdate: (self) => { num.textContent = (Math.round(to * self.progress / 10) * 10).toLocaleString('en-US'); },
      onLeave: () => { num.textContent = to.toLocaleString('en-US'); } });
  });

  /* ================= Rejouice "at a glance": pinned horizontal rail ================= */
  if (desktop) document.querySelectorAll('.glance').forEach((g) => {
    const track = g.querySelector('.glance-track');
    if (!track) return;
    const dist = () => Math.max(0, track.scrollWidth - g.clientWidth);
    gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: g.closest('.sx') || g, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true } });
  });

  /* ================= Noxediem / Oaksun: case files stack ================= */
  if (desktop) document.querySelectorAll('.cfs').forEach((stack) => {
    const panels = [...stack.querySelectorAll('.cf')];
    panels.forEach((p, i) => {
      const next = panels[i + 1];
      if (!next) return;
      const inner = p.querySelector('.cf-in');
      gsap.to(inner, { scale: 0.9, opacity: 0.25, ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: 0.4 } });
    });
  });

  /* ================= case-file screenshots scroll with the reader ================= */
  document.querySelectorAll('.proof-screen').forEach((scr) => {
    if (scr.closest('.case-modal')) return;
    const img = scr.querySelector('.proof-scroll-img');
    const art = scr.closest('.cf, .proof, .case-ba') || scr;
    if (!img) return;
    scr.classList.add('scrubbed');
    const set = (p) => {
      const travel = Math.max(0, img.offsetHeight - scr.clientHeight);
      img.style.transform = `translate3d(0, ${(-travel * p).toFixed(1)}px, 0)`;
    };
    ST.create({ trigger: art, start: 'top 70%', end: 'bottom 30%', scrub: 0.6,
      onUpdate: (self) => set(self.progress), onRefresh: (self) => set(self.progress) });
  });

  /* ================= footer wordmark rises ================= */
  const word = document.querySelector('.ft-word');
  if (word) gsap.fromTo(word, { yPercent: 35 }, { yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: word, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
  addEventListener('load', () => ST.refresh());
})();
