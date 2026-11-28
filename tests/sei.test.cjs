const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

const read = file => readFileSync('dist/' + file, 'utf8');
const locales = {
  'index.html': ['nl', 'Waarom loopt uw strategische doel achter?'],
  'fr/index.html': ['fr', 'Pourquoi votre objectif stratégique a-t-il pris du retard ?'],
  'en/index.html': ['en', 'Why is your strategic objective behind schedule?'],
};

test('home opens with the approved diagnosis in each crawlable language', () => {
  for (const [file, [language, headline]] of Object.entries(locales)) {
    const html = read(file);
    assert.ok(html.includes('<html lang="' + language + '"') || html.includes('<html lang="' + language + '">'));
    assert.ok(html.includes('>' + headline + '</h1>'));
    assert.equal((html.match(/hreflang="/g) || []).length, 3);
    assert.doesNotMatch(html.match(/<main\b[\s\S]*?<\/main>/)[0], /Orion|<video\b/);
  }
});

test('SEI pages share the appointment destination and unique, trilingual CMS fields', () => {
  const context = { window: {}, document: { documentElement: { dataset: {} } } };
  vm.runInNewContext(read('assets/cms-catalog.js'), context);
  for (const file of ['index.html', 'oplossingen.html', 'sei-aanpak.html', 'voor-wie.html']) {
    const html = read(file);
    assert.match(html, /<a class="sei-action" href="afspraak\.html">/);
    const page = context.window.GF_CMS_CATALOG.find(item => item.route === file);
    assert.ok(page);
    for (const field of page.fields) {
      assert.deepEqual(['nl', 'fr', 'en'].map(language => typeof field[language]), ['string', 'string', 'string']);
      assert.equal(html.split('data-cms="' + field.key + '"').length - 1, 1);
    }
  }
});

test('the archive retains historical Orion addresses without advertising them in navigation or sitemap', () => {
  assert.match(read('orion.html'), /name="robots" content="noindex, follow"/);
  assert.match(read('fr/orion/index.html'), /name="robots" content="noindex, follow"/);
  assert.doesNotMatch(read('sitemap.xml'), /orion/);
  for (const file of ['index.html', 'insights.html', 'afspraak.html']) {
    const menu = read(file).match(/<ul id="navlist">[\s\S]*?<\/ul>/)[0];
    assert.doesNotMatch(menu, /orion\.html|automatisering\.html|training\.html/);
  }
});
