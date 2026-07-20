(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     Language switching (ar default, en optional) — persisted
     ============================================================ */
  var LANG_KEY = 'youngoobot-lang';

  function applyLang(lang) {
    root.classList.remove('lang-ar', 'lang-en');
    root.classList.add('lang-' + lang);
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      var active = btn.getAttribute('data-lang-btn') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  }

  function initLang() {
    var stored = null;
    try { stored = localStorage.getItem(LANG_KEY); } catch (e) {}
    applyLang(stored === 'en' ? 'en' : 'ar');

    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLang(btn.getAttribute('data-lang-btn'));
      });
    });
  }

  /* ============================================================
     Header scroll state
     ============================================================ */
  function initHeaderScroll() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    function update() {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ============================================================
     Mobile nav
     ============================================================ */
  function initMobileNav() {
    var toggle = document.querySelector('.nav-toggle');
    var panel = document.querySelector('.nav-mobile');
    if (!toggle || !panel) return;

    function close() {
      toggle.classList.remove('is-open');
      panel.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
    function open() {
      toggle.classList.add('is-open');
      panel.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    toggle.addEventListener('click', function () {
      toggle.classList.contains('is-open') ? close() : open();
    });
    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', close);
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  /* ============================================================
     Contact form (static — no backend)
     ============================================================ */
  function initContactForm() {
    var form = document.querySelector('.contact-form-card form');
    if (!form) return;
    var success = form.querySelector('.form-success');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (success) success.classList.add('is-visible');
      form.reset();
      if (success && success.scrollIntoView) {
        success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  }

  /* ============================================================
     GSAP animation
     ============================================================ */
  function initAnimations() {
    if (typeof gsap === 'undefined') {
      document.querySelectorAll('.reveal').forEach(function (el) { el.style.opacity = 1; });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    if (reduceMotion) {
      gsap.set('.reveal', { opacity: 1, y: 0, x: 0, scale: 1 });
      return;
    }

    /* Hero entrance */
    var heroTl = gsap.timeline({ defaults: { ease: 'power2.out' } });
    heroTl
      .from('.hero-badge-launch', { opacity: 0, y: -14, duration: .4 })
      .from('.hero-eyebrow', { opacity: 0, y: 12, duration: .4 }, '-=.2')
      .from('.hero-title', { opacity: 0, y: 22, duration: .55 }, '-=.2')
      .from('.hero-sub', { opacity: 0, y: 18, duration: .5 }, '-=.3')
      .from('.hero-actions .btn', { opacity: 0, y: 16, duration: .45, stagger: .1 }, '-=.25')
      .from('.hero-trust li', { opacity: 0, y: 10, duration: .35, stagger: .08 }, '-=.2')
      .from('.hero-art', { opacity: 0, scale: .88, duration: .7, ease: 'back.out(1.4)' }, '-=.5');

    /* Deco floating shapes */
    gsap.utils.toArray('.deco-shape').forEach(function (el, i) {
      gsap.to(el, {
        y: i % 2 === 0 ? -18 : 18,
        duration: 2.6 + i * .4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    });

    /* Robot mascot idle motion */
    if (document.querySelector('#heroRobot')) {
      gsap.to('#heroRobot', { y: -12, duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to('#heroRobotAntenna', { rotate: 8, transformOrigin: 'bottom center', duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to('#heroRobotAntennaTip', { scale: 1.25, transformOrigin: 'center', duration: 1, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      var blinkTl = gsap.timeline({ repeat: -1, repeatDelay: 2.6 });
      blinkTl.to('#heroRobotEyes', { scaleY: .08, transformOrigin: 'center', duration: .09 })
        .to('#heroRobotEyes', { scaleY: 1, transformOrigin: 'center', duration: .12 });
    }

    /* Generic scroll reveal for .reveal elements, grouped by parent for stagger */
    var groups = {};
    document.querySelectorAll('.reveal').forEach(function (el) {
      var key = el.getAttribute('data-reveal-group') || el.id || Math.random();
      var parent = el.closest('[data-reveal-container]') || el.parentElement;
      var groupKey = parent ? (parent.getAttribute('data-reveal-id') || (parent.setAttribute('data-reveal-id', 'g' + Math.random().toString(36).slice(2)), parent.getAttribute('data-reveal-id'))) : key;
      groups[groupKey] = groups[groupKey] || [];
      groups[groupKey].push(el);
    });
    Object.keys(groups).forEach(function (key) {
      var els = groups[key];
      gsap.from(els, {
        opacity: 0,
        y: 26,
        duration: .55,
        stagger: .08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: els[0],
          start: 'top 88%',
          toggleActions: 'play none none reverse'
        }
      });
    });

    /* Journey step numbers pop */
    gsap.utils.toArray('.journey-num').forEach(function (el) {
      gsap.from(el, {
        scale: .5,
        opacity: 0,
        duration: .5,
        ease: 'back.out(1.6)',
        scrollTrigger: { trigger: el, start: 'top 90%' }
      });
    });

    /* Stat number count-up */
    gsap.utils.toArray('.stat-num').forEach(function (el) {
      if (el.hasAttribute('data-no-count')) return;
      var target = parseFloat(el.getAttribute('data-count') || el.textContent);
      if (isNaN(target)) return;
      var suffix = el.getAttribute('data-suffix') || '';
      var obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.4,
        ease: 'power1.out',
        scrollTrigger: { trigger: el, start: 'top 100%', once: true },
        onUpdate: function () { el.textContent = Math.round(obj.val) + suffix; }
      });
    });

    /* The @import'd Google Fonts swap in after first paint (font-display:swap),
       reflowing the page taller — refresh so trigger positions match final layout. */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initLang();
    initHeaderScroll();
    initMobileNav();
    initContactForm();
    initAnimations();
  });
})();
