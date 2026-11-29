// Review edition: all pages are included in the document and work offline once loaded.
(() => {
  const cover = document.querySelector('.ej-layout');
  const reader = document.querySelector('[data-journal-reader]');
  if (!cover || !reader || !window.GrowFasterJournalReader) return;
  function navigate() {
    const match = /^#ej-page-(\d+)$/.exec(location.hash);
    const page = match && document.getElementById('ej-page-' + match[1]);
    reader.hidden = !page;
    cover.hidden = Boolean(page);
    if (page) {
      window.GrowFasterJournalReader.mount(reader, Number(match[1]) - 1);
      reader.focus({preventScroll: true});
      reader.scrollIntoView({block: 'start'});
    } else if (location.hash) {
      const section = document.getElementById(location.hash.slice(1));
      if (section && cover.contains(section)) {
        section.tabIndex = -1;
        section.focus({preventScroll: true});
        section.scrollIntoView({block:'start'});
      }
    }
  }
  window.addEventListener('hashchange', navigate);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#ej-page-"]');
    if (link && link.hash === location.hash) { event.preventDefault(); navigate(); }
  });
  navigate();
})();
