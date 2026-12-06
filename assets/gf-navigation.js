(() => {
  const header = document.querySelector('.gf-header');
  if (!header) return;

  const drawer = header.querySelector('.gf-drawer');
  const toggle = drawer.querySelector('summary');
  const desktop = matchMedia('(min-width: 70rem)');
  desktop.addEventListener('change', () => { drawer.open = false; });
  const closeOutside = event => {
    if (!drawer.contains(event.target)) drawer.open = false;
  };
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !drawer.open || event.defaultPrevented) return;
    drawer.open = false;
    toggle.focus();
    event.preventDefault();
  });

  const secondary = header.querySelector('.gf-secondary');
  if (!secondary) return;
  const ribbon = secondary.parentElement;
  const links = Array.from(secondary.querySelectorAll('a'));
  const pageLink = links.find(link => link.hasAttribute('aria-current'));
  const pageCurrent = pageLink?.getAttribute('aria-current');

  function updateOverflow() {
    ribbon.toggleAttribute('data-overflow-start', secondary.scrollLeft > 1);
    ribbon.toggleAttribute('data-overflow-end', secondary.scrollLeft + secondary.clientWidth < secondary.scrollWidth - 1);
  }

  function reveal(link) {
    const offset = link.offsetLeft - secondary.scrollLeft;
    if (offset < 0 || offset + link.offsetWidth > secondary.clientWidth) {
      secondary.scrollLeft += offset - (secondary.clientWidth - link.offsetWidth) / 2;
    }
  }

  function showCurrent() {
    const fragment = links.find(link => location.hash && link.getAttribute('href') === location.hash);
    const selected = fragment ?? pageLink;
    for (const link of links) {
      if (link === selected) link.setAttribute('aria-current', fragment ? 'location' : pageCurrent);
      else link.removeAttribute('aria-current');
    }
    if (selected) reveal(selected);
    updateOverflow();
  }

  secondary.addEventListener('scroll', updateOverflow, {passive:true});
  secondary.addEventListener('focusin', event => reveal(event.target));
  const layout = new ResizeObserver(updateOverflow);
  layout.observe(secondary);
  layout.observe(secondary.firstElementChild);
  window.addEventListener('hashchange', showCurrent);
  showCurrent();
})();
