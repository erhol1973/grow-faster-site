(function () {
  if (document.getElementById('hero-title')) {
    let language = new URLSearchParams(location.search).get('lang');
    if (!language && location.pathname === '/index.html') {
      try { language = localStorage.getItem('avs-lang'); } catch {}
    }
    if (language === 'fr' || language === 'en') {
      location.replace('/' + language + '/' + location.hash);
      return;
    }
  }

  const languages = document.querySelector('.language-picker');
  if (languages) {
    const closeOutside = event => {
      if (!languages.contains(event.target)) languages.open = false;
    };
    document.addEventListener('click', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !languages.open) return;
      languages.open = false;
      languages.querySelector('summary').focus();
      event.preventDefault();
    });
  }
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('site-menu');
  if (!toggle || !menu) return;
  const compact = matchMedia('(max-width: 75rem)');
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
    if (!event.defaultPrevented && event.key === 'Escape' && compact.matches && !menu.hidden) {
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
