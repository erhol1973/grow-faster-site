(function () {
  const languages = document.querySelector('select.locales');
  const links = document.querySelector('nav.locales');
  if (languages && links) {
    const initial = Array.from(languages.options).findIndex(option => option.defaultSelected);
    const destinations = links.querySelectorAll('a');
    const reset = () => { languages.selectedIndex = initial < 0 ? 0 : initial; };
    reset();
    languages.addEventListener('change', () => {
      const destination = destinations[languages.selectedIndex];
      reset();
      destination?.click();
    });
    window.addEventListener('pageshow', reset);
    links.hidden = true;
    languages.hidden = false;
  }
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
