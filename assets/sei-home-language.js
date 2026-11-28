(function () {
  'use strict';
  const locales = { fr: '/fr/', en: '/en/' };
  const requested = new URLSearchParams(location.search).get('lang');
  let preferred = requested;
  if (!preferred && location.pathname === '/index.html') {
    try { preferred = localStorage.getItem('avs-lang'); } catch { preferred = null; }
  }
  if (Object.hasOwn(locales, preferred)) location.replace(locales[preferred] + location.hash);
})();

(function () {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('site-menu');
  if (!toggle || !menu) return;
  const compact = window.matchMedia('(max-width: 75rem)');
  function show(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = compact.matches && !open;
  }
  function adapt() {
    toggle.hidden = !compact.matches;
    show(false);
  }
  toggle.addEventListener('click', () => show(menu.hidden));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && compact.matches && !menu.hidden) {
      show(false);
      toggle.focus();
    }
  });
  menu.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !compact.matches) return;
    const target = document.querySelector(link.hash);
    show(false);
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({preventScroll: true});
    }
  });
  compact.addEventListener('change', adapt);
  adapt();
})();
