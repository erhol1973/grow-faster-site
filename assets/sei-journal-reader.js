(() => {
  'use strict';

  const instances = new WeakMap();
  const labels = {
    nl: { reader: 'Executive Journal lezen', previous: 'Vorige pagina', next: 'Volgende pagina', page: 'Pagina', of: 'van' },
    fr: { reader: 'Lire l’Executive Journal', previous: 'Page précédente', next: 'Page suivante', page: 'Page', of: 'sur' },
    en: { reader: 'Read the Executive Journal', previous: 'Previous page', next: 'Next page', page: 'Page', of: 'of' }
  };

  function mount(region, startPage) {
    if (!region) return;
    if (instances.has(region)) {
      region.hidden = false;
      if (Number.isInteger(startPage)) instances.get(region).render(startPage);
      return;
    }

    const pagesContainer = region.querySelector('[data-journal-pages]');
    if (!pagesContainer) return;
    const pages = [...pagesContainer.children].filter(node => node.matches('[data-journal-page]'));
    if (!pages.length) return;

    const language = document.documentElement.lang.split('-')[0];
    const words = labels[language] || labels.nl;
    const wide = window.matchMedia('(min-width: 66rem)');
    let cursor = Number.isInteger(startPage) ? startPage : 0;

    pagesContainer.id ||= 'journal-spread';
    region.tabIndex = -1;
    region.setAttribute('aria-label', words.reader);

    const status = document.createElement('span');
    status.className = 'ej-page-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    function arrow(direction, label, glyph) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ej-turn ej-' + direction;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-controls', pagesContainer.id);
      button.textContent = glyph;
      return button;
    }
    const previous = arrow('previous', words.previous, '‹');
    const next = arrow('next', words.next, '›');
    region.insertBefore(previous, pagesContainer);
    region.insertBefore(status, pagesContainer);
    region.insertBefore(next, pagesContainer);

    pages.forEach((page, index) => {
      const folio = document.createElement('small');
      folio.className = 'ej-folio';
      folio.textContent = String(index + 1).padStart(2, '0');
      folio.setAttribute('aria-hidden', 'true');
      page.append(folio);
    });

    function render(target) {
      const stride = wide.matches ? 2 : 1;
      const bounded = Math.min(pages.length - 1, Math.max(target, 0));
      cursor = bounded - bounded % stride;
      const end = Math.min(cursor + stride, pages.length);
      pages.forEach((page, index) => {
        page.hidden = index < cursor || index >= end;
      });
      previous.setAttribute('aria-disabled', String(cursor === 0));
      next.setAttribute('aria-disabled', String(end === pages.length));
      const range = end === cursor + 1 ? String(end) : (cursor + 1) + '–' + end;
      status.textContent = words.page + ' ' + range + ' ' + words.of + ' ' + pages.length;
    }

    function turn(step) {
      const control = step < 0 ? previous : next;
      if (control.getAttribute('aria-disabled') === 'true') return;
      region.dataset.turn = step < 0 ? 'back' : 'forward';
      render(cursor + step * (wide.matches ? 2 : 1));
      if (region.getBoundingClientRect().top < 0) region.scrollIntoView({ block: 'start' });
    }

    previous.addEventListener('click', () => turn(-1));
    next.addEventListener('click', () => turn(1));
    region.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          event.target.closest('input, select, textarea, [contenteditable="true"]')) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      turn(event.key === 'ArrowLeft' ? -1 : 1);
    });
    const resize = () => render(cursor);
    wide.addEventListener('change', resize);

    instances.set(region, { render, dispose: () => wide.removeEventListener('change', resize) });
    render(cursor);
    region.hidden = false;
    region.focus({ preventScroll: true });
  }

  function unmount(region) {
    instances.get(region)?.dispose();
    instances.delete(region);
  }

  window.GrowFasterJournalReader = { mount, unmount };
})();
