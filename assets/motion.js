/* Webrivio — motion layer (Nov 2026 rebuild). Pairs with assets/site.css.
   Loads after enhance.js (which registers ScrollTrigger).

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
    let req = 0;
    const getSource = () => source || (source = fetch('/case-studies', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
      .then((t) => new DOMParser().parseFromString(t, 'text/html')));

    const open = (id, trigger) => { const mine = ++req; return getSource().then((doc) => {
      if (mine !== req) return;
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
      requestAnimationFrame(() => modal.classList.add('is-open'));
      const scr = node.querySelector('.proof-screen');
      if (scr && !reduce) setTimeout(() => scr.classList.add('is-playing'), 400);
    }); };
    const close = () => {
      modal.classList.remove('is-open');
      closeTimer = setTimeout(() => { if (modal.open) modal.close(); }, reduce ? 0 : 260);
    };
    modal.addEventListener('close', () => {
      if (modal.open) return; // reopened before this event landed
      document.documentElement.classList.remove('modal-open');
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
  // one debounced refresh for the whole page (orbit.js and enhance.js never refresh)
  let rt = 0;
  const refresh = () => { clearTimeout(rt); rt = setTimeout(() => ST.refresh(), 120); };
  // the orbit and the kinetic pin are built for the width the page loaded at;
  // crossing a breakpoint (window resize, tablet rotation) rebuilds the page
  ['(min-width: 900px)'].forEach((q) => {
    const mq = matchMedia(q);
    const onCross = () => { if (!document.documentElement.classList.contains('modal-open')) location.reload(); };
    if (mq.addEventListener) mq.addEventListener('change', onCross);
  });

  /* inner-page head art drifts up a touch as the head scrolls away */
  gsap.utils.toArray('.ph-art').forEach((a) => {
    gsap.to(a, { yPercent: 18, ease: 'none',
      scrollTrigger: { trigger: a.closest('.ph') || a, start: 'top top', end: 'bottom top', scrub: true } });
  });

  /* ================= hero hand-off (home) ================= */
  const hero = document.querySelector('.hero');
  const heroCopy = hero && hero.querySelector('.hero-copy');
  if (heroCopy) {
    gsap.to(heroCopy, { yPercent: -14, opacity: 0.12, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    const field = hero.querySelector('.hero-field');
    if (field) gsap.to(field, { scale: 1.12, yPercent: 10, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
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
      scrollTrigger: { trigger: host, start: 'top 75%', end: 'bottom 60%', scrub: true } });
  });

  /* ================= Rejouice highlight: inset media opens to the frame ================= */
  document.querySelectorAll('.hl-frame').forEach((f) => {
    const img = f.querySelector('img');
    gsap.fromTo(f, { clipPath: 'inset(10% 12% 10% 12% round 28px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'none',
        scrollTrigger: { trigger: f, start: 'top 95%', end: 'center 55%', scrub: true } });
    if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none',
      scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  document.querySelectorAll('.panel img').forEach((img) => {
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
  document.querySelectorAll('.fig-art svg, .tile-vis svg, .kin-art svg').forEach((svg) => {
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
    ST.create({ trigger: sec, start: 'top 80%', end: 'center 50%', scrub: true,
      onUpdate: (self) => { num.textContent = (Math.round(to * self.progress / 10) * 10).toLocaleString('en-US'); },
      onLeave: () => { num.textContent = to.toLocaleString('en-US'); } });
  });

  /* ================= kinetic "What we build": pinned index, orbit-style ================= */
  if (desktop) document.querySelectorAll('.kin').forEach((sec) => {
    const lis = [...sec.querySelectorAll('.kin-list li')];
    const panels = [...sec.querySelectorAll('.kin-panel')];
    const bar = sec.querySelector('.kin-bar');
    if (!lis.length || lis.length !== panels.length) return;
    sec.classList.add('is-live');
    let cur = 0;
    const show = (i) => {
      if (i === cur) return; cur = i;
      lis.forEach((l, k) => l.classList.toggle('on', k === i));
      panels.forEach((p, k) => p.classList.toggle('on', k === i));
    };
    ST.create({ trigger: sec, start: 'top top', end: () => '+=' + Math.round(innerHeight * 1.6), pin: sec.querySelector('.kin-pin'),
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const n = lis.length;
        show(Math.min(n - 1, Math.floor(self.progress * n * 0.999)));
        if (bar) bar.style.setProperty('--kp', (0.06 + self.progress * 0.94).toFixed(3));
      } });
  });

  /* ================= Rejouice "at a glance": the rail drifts sideways as you pass (no pin) ================= */
  if (desktop) document.querySelectorAll('.glance').forEach((g) => {
    const track = g.querySelector('.glance-track');
    if (!track) return;
    g.classList.add('is-drift');
    const dist = () => Math.max(0, track.scrollWidth - g.clientWidth);
    gsap.fromTo(track, { x: () => dist() * 0.15 }, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });

  /* ================= marquee bands move with the scroll ================= */
  document.querySelectorAll('.marq').forEach((m) => {
    m.querySelectorAll('.marq-row').forEach((row, i) => {
      const dir = i % 2 ? 1 : -1;
      gsap.fromTo(row, { xPercent: dir < 0 ? 0 : -28 }, { xPercent: dir < 0 ? -28 : 0, ease: 'none',
        scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  /* ================= Noxediem / Oaksun: case files stack =================
     Sticky panels, each sliding over the last at full brightness. A file
     taller than the screen sticks only once its bottom reaches the bottom of
     the screen, so nothing is hidden under the next one. No scroll tween: a
     fade keyed to sticky triggers mis-measured and left panels dim. */
  document.querySelectorAll('.cfs').forEach((stack) => {
    const panels = [...stack.children].filter((n) => n.classList.contains('cf'));
    const wide = matchMedia('(min-width: 961px)');
    const fit = () => {
      stack.classList.toggle('is-stacked', wide.matches);
      panels.forEach((p) => { p.style.top = wide.matches ? Math.min(0, innerHeight - p.offsetHeight) + 'px' : ''; });
    };
    fit();
    addEventListener('resize', fit, { passive: true });
  });

  /* ================= case-file screenshots scroll with the reader ================= */
  document.querySelectorAll('.proof-screen').forEach((scr) => {
    if (scr.closest('.case-modal')) return;
    const img = scr.querySelector('.proof-scroll-img');
    const art = scr.closest('.cf, .proof, .case-ba') || scr;
    if (!img) return;
    scr.classList.add('scrubbed');
    let travel = 0;
    const measure = () => { travel = Math.max(0, img.offsetHeight - scr.clientHeight); };
    const set = (p) => { img.style.transform = `translate3d(0, ${(-travel * p).toFixed(1)}px, 0)`; };
    if (!img.complete) img.addEventListener('load', () => { measure(); refresh(); }, { once: true });
    // a stacked case file is sticky, so its live rect lies once it sticks: place
    // it from the (non-sticky) stack container plus the heights of the files above
    const cf = scr.closest('.cf');
    const cfTop = () => {
      const box = cf.parentElement;
      let y = box.getBoundingClientRect().top + scrollY;
      for (let n = box.firstElementChild; n && n !== cf; n = n.nextElementSibling) y += n.offsetHeight;
      return y;
    };
    const where = cf
      ? { start: () => cfTop() - innerHeight * 0.5, end: () => cfTop() + cf.offsetHeight * 0.8 }
      : { trigger: art, start: 'top 70%', end: 'bottom 30%' };
    ST.create(Object.assign(where, { scrub: true,
      onUpdate: (self) => set(self.progress), onRefresh: (self) => { measure(); set(self.progress); } }));
  });

  /* ================= footer wordmark rises ================= */
  const word = document.querySelector('.ft-word');
  if (word) gsap.fromTo(word, { yPercent: 35 }, { yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: word, start: 'top bottom', end: 'bottom bottom', scrub: true } });

  if (ST.sort) ST.sort();
  // settle once fonts and images are in
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  addEventListener('load', refresh);
})();
