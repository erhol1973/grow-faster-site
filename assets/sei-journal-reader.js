(() => {
  const layout = document.querySelector('.reader-layout');
  const pages = [...layout.querySelectorAll('.frame > article.sheet')];
  const previous = layout.querySelector('[data-reader-previous]');
  const next = layout.querySelector('[data-reader-next]');
  const blank = layout.querySelector('[data-reader-blank]');
  const controls = document.querySelector('.reader-controls');
  const chapter = controls.querySelector('select');
  const position = controls.querySelector('output');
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

  function leafOnEdge(spread, direction) {
    const sides = narrow.matches ? spread.filter(Boolean) : spread;
    const edge = sheet(direction > 0 ? sides.at(-1) : sides[0]);
    if (narrow.matches && sides.length > 1) {
      const bounds = edge.getBoundingClientRect();
      if (bounds.top >= innerHeight || bounds.bottom <= 0) {
        return sheet(direction > 0 ? sides[0] : sides.at(-1));
      }
    }
    return edge;
  }

  function clearTurn() {
    if (!activeTurn) return;
    activeTurn.run.cancel();
    activeTurn.layer.remove();
    activeTurn.incoming.classList.remove('reader-under-leaf');
    activeTurn = undefined;
  }

  function snapshot(source) {
    const clone = source.cloneNode(true);
    if (source === pages.at(-1)) clone.classList.add('reader-back-cover');
    clone.removeAttribute('hidden');
    clone.removeAttribute('id');
    clone.removeAttribute('aria-labelledby');
    clone.removeAttribute('data-reader-blank');
    for (const node of clone.querySelectorAll('[id]')) node.removeAttribute('id');
    for (const image of clone.querySelectorAll('img[loading]')) image.removeAttribute('loading');
    return clone;
  }

  function createFace(content) {
    const face = document.createElement('div');
    face.className = 'reader-turn-face';
    face.append(content);
    return face;
  }

  function placeSnapshot(container, bounds) {
    container.style.left = bounds.left + 'px';
    container.style.top = bounds.top + 'px';
    container.style.width = bounds.width + 'px';
    container.style.height = bounds.height + 'px';
  }

  function turnLeaf(start, front, incoming, direction, stationary) {
    const end = incoming.getBoundingClientRect();
    if (!start.width || !end.width || start.bottom <= 0 || end.bottom <= 0 || start.top >= innerHeight) return;

    const layer = document.createElement('div');
    layer.className = 'reader-turn';
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    if (stationary) layer.append(stationary);

    const leaf = document.createElement('div');
    leaf.className = 'reader-turn-leaf';
    placeSnapshot(leaf, start);
    leaf.style.transformOrigin = direction > 0 ? 'left center' : 'right center';
    leaf.style.setProperty('--turn-shade-angle', direction > 0 ? '90deg' : '270deg');
    leaf.append(createFace(front), createFace(snapshot(incoming)));
    layer.append(leaf);
    document.body.append(layer);
    incoming.classList.add('reader-under-leaf');

    const x = direction > 0 ? end.right - start.left : end.left - start.right;
    const y = end.top + end.height / 2 - start.top - start.height / 2;
    const run = leaf.animate([
      {transform: 'translate(0, 0) perspective(1500px) rotateY(0deg) scale(1, 1)'},
      {transform: `translate(${x}px, ${y}px) perspective(1500px) rotateY(${-180 * direction}deg) scale(${end.width / start.width}, ${end.height / start.height})`},
    ], {duration: 620, easing: 'cubic-bezier(.36,.1,.28,1)'});

    activeTurn = {run, layer, incoming};
    const finish = () => {
      layer.remove();
      if (activeTurn?.run === run) {
        incoming.classList.remove('reader-under-leaf');
        activeTurn = undefined;
      }
    };
    run.finished.then(finish, finish);
  }

  function showPage(number, animate = false) {
    clearTurn();
    const index = spreads.findIndex(spread => spread.includes(number));
    const direction = Math.sign(index - current);
    const mayTurn = animate && direction !== 0 && !motion.matches && typeof layout.animate === 'function';
    const outgoing = mayTurn ? leafOnEdge(spreads[current], direction) : null;
    const start = outgoing?.getBoundingClientRect();
    const front = outgoing ? snapshot(outgoing) : null;
    const anchorSheet = document.activeElement?.closest('.sheet');
    const spread = spreads[index];
    let stationary;
    if (front && !narrow.matches && spreads[current].length === 2 && spread.length === 2) {
      const other = leafOnEdge(spreads[current], -direction);
      stationary = document.createElement('div');
      stationary.className = 'reader-turn-stationary';
      placeSnapshot(stationary, other.getBoundingClientRect());
      stationary.append(snapshot(other));
    }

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

    if (front) turnLeaf(start, front, leafOnEdge(spread, -direction), direction, stationary);
  }

  function navigate(number, animate = false) {
    const hash = '#pagina-' + number;
    if (location.hash !== hash) history.pushState(null, '', hash);
    showPage(number, animate);
  }

  function changeSpread(step) {
    const target = spreads[current + step];
    if (target) navigate(target[0], true);
  }

  previous.addEventListener('click', () => changeSpread(-1));
  next.addEventListener('click', () => changeSpread(1));
  chapter.addEventListener('change', () => navigate(Number(chapter.value)));
  addEventListener('hashchange', () => showPage(currentPage()));
  narrow.addEventListener('change', clearTurn);
  motion.addEventListener('change', clearTurn);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest('select, input, textarea, [contenteditable]')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      changeSpread(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  if (document.referrer) {
    const origin = new URL(document.referrer);
    if (origin.origin === location.origin && /^\/(fr|en)\/executive-journal\/?$/.test(origin.pathname)) {
      document.querySelector('.reader-return').href = '/' + origin.pathname.split('/')[1] + '/';
    }
  }

  layout.setAttribute('data-reader-ready', '');
  previous.hidden = false;
  next.hidden = false;
  controls.hidden = false;
  showPage(currentPage());
})();
