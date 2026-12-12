const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const read = route => fs.readFileSync(path.join('dist', route, 'index.html'), 'utf8');
const variants = [
  { home: '', vision: 'visie/', services: 'diensten/', hub: 'inzichten/' },
  { home: 'fr/', vision: 'fr/vision/', services: 'fr/services/', hub: 'fr/perspectives/' },
  { home: 'en/', vision: 'en/vision/', services: 'en/services/', hub: 'en/perspectives/' }
];

const evidence = [
  ['expertise/', 'capaciteit-in-cijfers', [[5, 3.42, 3.26], [100, 77.3, 67.9, 63.9, 72.8]]],
  ['uitvoering-resultaat/', 'productiviteit-in-cijfers', [[20, 18, 8]]],
  ['framework/', 'digitalisering-in-cijfers', [[100, 28.8, 54.5, 76.4]]],
  ['process-mining/', 'betalingen-in-cijfers', [[100, 44, 42, 42, 50, 50, 51]]]
];

function checkEvidence(html, anchor, expected) {
  const start = html.indexOf('id="' + anchor + '"');
  assert.notEqual(start, -1, anchor);
  const section = html.slice(start, html.indexOf('</section>', start));
  const figures = [...section.matchAll(/<figure\b[\s\S]*?<\/figure>/g)];
  assert.equal(figures.length, expected.length, anchor);
  assert.match(section, /<header class="evidence-decision">\s*<h2[^>]*>[^<]+<\/h2>\s*<p>[^<]+<\/p>\s*<\/header>[\s\S]*?<div class="evidence-figures">/, anchor);
  for (const [index, [figure]] of figures.entries()) {
    const [scale, ...values] = expected[index];
    const bars = [...figure.matchAll(/<meter min="0" max="(\d+)" value="([\d.]+)" aria-hidden="true">/g)];
    assert.deepEqual(bars.map(([, max, value]) => [Number(max), Number(value)]),
      values.map(value => [scale, value]), anchor);
    assert.equal([...figure.matchAll(/<strong>\+?[\d.,]+(?:&nbsp;)?%<\/strong>/g)].length, values.length);
    const maxScale = new RegExp('0[^.]*' + scale + '(?:\\s|&nbsp;)*%');
    assert.match(figure.slice(figure.indexOf('<figcaption>')), maxScale, anchor);
    assert.match(figure, /<figcaption>[\s\S]*?<a href="https:\/\//);
  }
}

for (const { home, vision, services, hub } of variants) {
  test('the execution evidence is linked and sourced in ' + (home || 'nl/'), () => {
    const overview = read(vision);
    // Sponsor decision 12 Dec 2026: the homepage example is five sentences without links; the insights hub links the evidence.
    assert.ok(read(hub).includes('href="/' + vision + '"'));
    assert.ok(overview.includes('href="/' + services + '#erp-praktijkcase"'));
    assert.ok(fs.existsSync(path.join('dist', 'assets', 'sei-evidence.css')));
    checkEvidence(overview, 'strategie-in-cijfers', [[5, 2.3, 3.1, 2.5, 2.6]]);
    for (const [route, anchor, figures] of evidence) {
      assert.ok(overview.includes('href="/' + home + route + '#' + anchor + '"'));
      checkEvidence(read(home + route), anchor, figures);
    }
  });
}
