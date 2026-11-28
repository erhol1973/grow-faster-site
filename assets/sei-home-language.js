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
