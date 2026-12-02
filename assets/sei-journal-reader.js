(() => {
  const layout = document.querySelector('.reader-layout');
  const spreadFrame = layout.querySelector('#journal-spread');
  const pages = [...spreadFrame.querySelectorAll('article.sheet')];
  const previous = layout.querySelector('[data-reader-previous]');
  const next = layout.querySelector('[data-reader-next]');
  const blank = layout.querySelector('[data-reader-blank]');
  const toolbar = document.querySelector('.reader-bar');
  const controls = toolbar.querySelector('.reader-controls');
  const chapter = controls.querySelector('select');
  const position = controls.querySelector('output');
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 939px)');
  const total = pages.length;
  const spreads = [[1]];

  for (let left = 2; left < total; left += 2) {
    spreads.push([left, left + 1 < total ? left + 1 : null]);
  }
  spreads.push([total]);

  let current = 0;
  let activeTurn;

  function currentPage() {
    const number = Number(/^#pagina-(\d+)$/.exec(location.hash)?.[1] || 1);
    return Math.max(1, Math.min(total, number));
  }

  function sheet(number) {
    return number === null ? blank : pages[number - 1];
  }

  function finishTurn(turn) {
    if (activeTurn !== turn) return;
    activeTurn = undefined;
    delete root.dataset.readerTransition;
    for (const property of ['--reader-old-x', '--reader-old-y', '--reader-old-width', '--reader-turn-clip']) {
      root.style.removeProperty(property);
    }
  }

  function stopTurn() {
    const turn = activeTurn;
    if (!turn) return;
    finishTurn(turn);
    turn.stop();
    return turn;
  }

  function settleTurn() {
    const turn = stopTurn();
    if (turn?.pendingPage) showPage(turn.pendingPage);
  }

  function warmNextIllustration() {
    if (typeof requestIdleCallback !== 'function' || navigator.connection?.saveData) return;
    const spreadIndex = current;
    const candidate = spreads[spreadIndex + 1];
    if (!candidate) return;
    const image = candidate.filter(Boolean).flatMap(number => [...sheet(number).querySelectorAll('img')])[0];
    if (image?.loading !== 'lazy') return;
    requestIdleCallback(() => {
      if (current !== spreadIndex || document.visibilityState !== 'visible') return;
      image.fetchPriority = 'low';
      image.loading = 'eager';
    });
  }

  function showPage(number) {
    const index = spreads.findIndex(spread => spread.includes(number));
    const anchorSheet = document.activeElement?.closest('.sheet');
    const spread = spreads[index];

    current = index;
    const visible = spread.filter(Boolean);
    layout.toggleAttribute('data-reader-single', spread.length === 1);
    pages.forEach((page, pageIndex) => { page.hidden = !visible.includes(pageIndex + 1); });
    blank.hidden = !spread.includes(null);
    position.textContent = visible.join('–') + ' / ' + total;
    previous.disabled = current === 0;
    next.disabled = current === spreads.length - 1;
    chapter.value = [...chapter.options].filter(option => Number(option.value) <= number).at(-1).value;

    if (previous.disabled && document.activeElement === previous) next.focus({preventScroll: true});
    if (next.disabled && document.activeElement === next) previous.focus({preventScroll: true});
    if (anchorSheet?.hidden) {
      const heading = sheet(number).querySelector('h1');
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
    }

    if (narrow.matches && number !== visible[0]) {
      sheet(number).scrollIntoView({block: 'start', behavior: 'instant'});
    } else {
      scrollTo({top: 0, behavior: 'instant'});
    }

    warmNextIllustration();
  }

  function turnClip() {
    const edge = Math.max(0, toolbar.getBoundingClientRect().bottom);
    const origin = '0 ' + edge + 'px';
    const points = [origin, '0 100%', '100% 100%', '100% ' + edge + 'px', origin];
    // The snapshots paint above the page. Leave both live controls uncovered.
    for (const button of [previous, next]) {
      const box = button.getBoundingClientRect();
      const top = Math.max(edge, box.top - 2);
      const bottom = Math.min(innerHeight, box.bottom + 2);
      if (top >= bottom) continue;
      const left = Math.max(0, box.left - 2) + 'px ';
      const right = Math.min(innerWidth, box.right + 2) + 'px ';
      points.push(left + top + 'px', left + bottom + 'px', right + bottom + 'px',
        right + top + 'px', left + top + 'px', origin);
    }
    return 'polygon(evenodd, ' + points.join(', ') + ')';
  }

  function animateWithFallback(mode) {
    if (typeof spreadFrame.animate !== 'function') return;
    const distance = mode === 'chapter' ? 0 : mode === 'previous' ? -16 : 16;
    const animation = spreadFrame.animate([
      {opacity: .45, transform: 'translateX(' + distance + 'px)'},
      {opacity: 1, transform: 'translateX(0)'},
    ], {duration: mode === 'chapter' ? 180 : 200, easing: 'ease-out'});
    const turn = {stop: () => animation.cancel()};
    activeTurn = turn;
    animation.finished.then(() => finishTurn(turn), () => finishTurn(turn));
  }

  function animatePage(number, mode) {
    if (typeof document.startViewTransition !== 'function' ||
        !CSS.supports('selector(::view-transition-new(reader-spread))')) {
      showPage(number);
      animateWithFallback(mode);
      return;
    }

    const before = spreadFrame.getBoundingClientRect();
    const turn = {pendingPage: number, stop: () => {}};
    activeTurn = turn;
    root.dataset.readerTransition = mode;
    try {
      const transition = document.startViewTransition(() => {
        if (activeTurn !== turn) return;
        turn.pendingPage = undefined;
        showPage(number);

        // Cancel the browser's size/position interpolation. Paint the outgoing
        // spread at its actual viewport position, even after a deep scroll.
        const after = spreadFrame.getBoundingClientRect();
        root.style.setProperty('--reader-old-x', before.left - after.left + 'px');
        root.style.setProperty('--reader-old-y', before.top - after.top + 'px');
        root.style.setProperty('--reader-old-width', before.width + 'px');
        root.style.setProperty('--reader-turn-clip', turnClip());
      });
      turn.stop = () => transition.skipTransition();
      transition.ready.catch(() => {});
      transition.finished.then(() => finishTurn(turn), () => finishTurn(turn));
    } catch {
      finishTurn(turn);
      showPage(number);
      animateWithFallback(mode);
    }
  }

  function navigate(number, mode) {
    const index = spreads.findIndex(spread => spread.includes(number));
    if (index < 0) return;
    const willAnimate = index !== current && !motion.matches;
    const interrupted = stopTurn();
    current = index;
    const hash = '#pagina-' + number;
    if (location.hash !== hash) history.pushState(null, '', hash);

    if (willAnimate && !interrupted) animatePage(number, mode);
    else showPage(number);
  }

  function changeSpread(step) {
    const target = spreads[current + step];
    if (target) navigate(target[0], step < 0 ? 'previous' : 'next');
  }

  previous.addEventListener('click', () => changeSpread(-1));
  next.addEventListener('click', () => changeSpread(1));
  chapter.addEventListener('change', () => navigate(Number(chapter.value), 'chapter'));
  spreadFrame.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey ||
        event.metaKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#pagina-"]');
    const match = /^#pagina-(\d+)$/.exec(link?.getAttribute('href') || '');
    if (!match || link.hasAttribute('download') || link.hasAttribute('target')) return;
    const number = Number(match[1]);
    if (number < 1 || number > total) return;
    event.preventDefault();
    navigate(number, 'chapter');
  });
  addEventListener('hashchange', () => {
    stopTurn();
    showPage(currentPage());
  });
  addEventListener('resize', settleTurn);
  motion.addEventListener('change', settleTurn);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest('select, input, textarea, [contenteditable]')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      changeSpread(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  const referrer = document.referrer && new URL(document.referrer);
  const localReturns = {
    '/fr/executive-journal': ['/fr/executive-journal/', 'fr-BE', 'Retour à Executive Journal'],
    '/en/executive-journal': ['/en/executive-journal/', 'en-GB', 'Back to Executive Journal'],
  };
  if (referrer?.origin === location.origin) {
    const localReturn = localReturns[referrer.pathname.replace(/\/$/, '')];
    if (localReturn) {
      const [href, language, label] = localReturn;
      const returnLink = toolbar.querySelector('.reader-return');
      returnLink.href = href;
      returnLink.lang = language;
      returnLink.lastChild.replaceWith(' ' + label);
      for (const contact of layout.querySelectorAll('.journal-contact')) {
        contact.href = href.replace('executive-journal/', 'contact/?from=journal#aanvraag');
      }
    }
  }

  layout.setAttribute('data-reader-ready', '');
  previous.hidden = false;
  next.hidden = false;
  controls.hidden = false;
  showPage(currentPage());
})();
