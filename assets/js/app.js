/* DBN site interactions. GSAP + ScrollTrigger + Lenis (localized). */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof gsap !== 'undefined';
  if (hasGSAP && typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if (!RM && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (hasGSAP && typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
    }
  }

  /* ---------- Preloader ---------- */
  var pre = document.querySelector('.pre');
  function killPre() {
    if (!pre) return;
    pre.classList.add('done');
    document.body.classList.remove('menu-open');
    setTimeout(function () { if (pre.parentNode) pre.style.display = 'none'; }, 800);
  }
  if (pre) {
    var bar = pre.querySelector('.pbar');
    if (!RM && hasGSAP) {
      var tl = gsap.timeline({ onComplete: killPre });
      tl.fromTo(pre.querySelectorAll('.pmark .ch'), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.55, ease: 'expo.out' }, 0.1);
      if (bar) tl.to(bar, { width: '100%', duration: 0.9, ease: 'expo.inOut' }, 0.2);
      tl.to({}, { duration: 0.35 });
    } else {
      setTimeout(killPre, RM ? 0 : 900);
    }
  }

  /* ---------- Nav ---------- */
  var nav = document.querySelector('.nav');
  function onScroll() {
    if (!nav) return;
    var y = window.scrollY || document.documentElement.scrollTop;
    nav.classList.toggle('scrolled', y > 40);
    // invert nav color over light sections
    var lightSecs = document.querySelectorAll('[data-nav-light]');
    var onLight = false;
    var navMid = nav.getBoundingClientRect().height / 2 + 4;
    lightSecs.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top <= navMid && r.bottom >= navMid) onLight = true;
    });
    nav.classList.toggle('on-light', onLight);
    // back to top
    var tt = document.querySelector('.totop');
    if (tt) tt.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      if (lenis) { open ? lenis.stop() : lenis.start(); }
    });
    document.querySelectorAll('.mobile-menu a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('menu-open'); if (lenis) lenis.start(); });
    });
  }

  /* ---------- Back to top ---------- */
  var tt = document.querySelector('.totop');
  if (tt) tt.addEventListener('click', function () { lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); });

  /* ---------- Reveals ---------- */
  function doReveals() {
    var els = document.querySelectorAll('[data-reveal],.split-line');
    if (RM) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          var d = el.getAttribute('data-reveal-delay');
          if (d) el.style.transitionDelay = d + 'ms';
          el.classList.add('in');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }
  doReveals();

  /* ---------- Split lines (wrap children for stagger) ---------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var lines = el.querySelectorAll('.split-line');
    lines.forEach(function (l, i) {
      if (!l.querySelector('span')) {
        var inner = document.createElement('span');
        inner.innerHTML = l.innerHTML; l.innerHTML = ''; l.appendChild(inner);
        inner.style.transitionDelay = (i * 0.07) + 's';
      }
    });
  });

  /* ---------- Hero word letter rise ---------- */
  if (!RM && hasGSAP) {
    var hw = document.querySelector('.hero-word');
    if (hw && hw.querySelectorAll('.ch').length) {
      gsap.fromTo(hw.querySelectorAll('.ch'),
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.95, ease: 'expo.out', delay: pre ? 1.0 : 0.2 });
    }
    // hero media parallax
    var hm = document.querySelector('.hero-media');
    if (hm) {
      gsap.to(hm, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
  }

  /* ---------- Practice cards pinned scroll (the signature) ---------- */
  if (!RM && hasGSAP && typeof ScrollTrigger !== 'undefined' && window.innerWidth > 980) {
    var track = document.querySelector('.practices-track');
    if (track) {
      var cards = gsap.utils.toArray('.practices-track .pcard');
      cards.forEach(function (card, i) {
        if (i === cards.length - 1) return;
        ScrollTrigger.create({
          trigger: card, start: 'top 88px', endTrigger: cards[cards.length - 1], end: 'top 88px',
          pin: true, pinSpacing: false, id: 'pc' + i
        });
        gsap.to(card, {
          scale: 0.94, opacity: 0.35, ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 88px', scrub: true }
        });
      });
    }
    // active practice index highlight
    gsap.utils.toArray('.practices-track .pcard').forEach(function (card, i) {
      ScrollTrigger.create({
        trigger: card, start: 'top center', end: 'bottom center',
        onToggle: function (self) {
          var dot = document.querySelector('.p-index [data-i="' + i + '"]');
          if (dot) dot.classList.toggle('on', self.isActive);
        }
      });
    });
  }

  /* ---------- Monumental section word scale reveal ---------- */
  if (!RM && hasGSAP && typeof ScrollTrigger !== 'undefined') {
    gsap.utils.toArray('[data-word-reveal]').forEach(function (w) {
      gsap.fromTo(w, { scale: 0.86, opacity: 0.2 }, {
        scale: 1, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: w, start: 'top 90%', end: 'top 45%', scrub: true }
      });
    });
  }

  /* ---------- Marquee ---------- */
  document.querySelectorAll('.marquee').forEach(function (m) {
    var inner = m.querySelector('.marquee-inner');
    if (!inner) return;
    inner.innerHTML += inner.innerHTML; // duplicate for seamless loop
    var dir = m.getAttribute('data-dir') === 'right' ? 1 : -1;
    if (RM || !hasGSAP) return;
    var w = inner.scrollWidth / 2;
    gsap.to(inner, { x: dir * -w, duration: w / 60, ease: 'none', repeat: -1, modifiers: { x: function (x) { return (parseFloat(x) % w) + 'px'; } } });
  });

  /* ---------- Animated numbers ---------- */
  if (!RM && hasGSAP && typeof ScrollTrigger !== 'undefined') {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var end = parseFloat(el.getAttribute('data-count'));
      var obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: 'top 85%', once: true,
        onEnter: function () {
          gsap.to(obj, { v: end, duration: 1.4, ease: 'expo.out', onUpdate: function () { el.textContent = Math.round(obj.v); } });
        }
      });
    });
  }

  /* ---------- 3D accent card transition ---------- */
  if (!RM && hasGSAP && typeof ScrollTrigger !== 'undefined') {
    var cube = document.querySelector('[data-cube]');
    if (cube) {
      gsap.to(cube.querySelector('.cube-inner'), {
        rotateY: 78, ease: 'none',
        scrollTrigger: { trigger: cube, start: 'top 70%', end: 'bottom top', scrub: true }
      });
    }
  }

  /* refresh ScrollTrigger once everything (incl. images) settles */
  window.addEventListener('load', function () { if (hasGSAP && typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh(); });
})();
