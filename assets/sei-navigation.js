(function () {
  const languages = document.querySelector('select.locales');
  const links = document.querySelector('nav.locales');
  if (languages && links) {
    const initial = languages.selectedIndex;
    languages.addEventListener('change', () => {
      const link = links.children[languages.selectedIndex];
      languages.selectedIndex = initial;
      link.click();
    });
    links.hidden = true;
    languages.hidden = false;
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
