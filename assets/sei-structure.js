
(function () {
  const header = document.querySelector('header.top');
  if (header && document.getElementById('diagnose-start')) {
    const updateOffset = () => {
      document.documentElement.style.scrollPaddingBlockStart = header.offsetHeight + 'px';
    };
    updateOffset();
    new ResizeObserver(updateOffset).observe(header);
  }

  function revealFragment() {
    const target = document.getElementById(location.hash.slice(1));
    const disclosure = target?.closest('details.structure-more');
    if (!disclosure) return;
    disclosure.open = true;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'instant'});
  }

  window.addEventListener('hashchange', revealFragment);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link?.hash === location.hash) revealFragment();
  });
  revealFragment();
})();
