'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { test } = require('node:test');
const playwright = require('playwright');
const { publicFiles } = require('../../scripts/sei-public-surface.cjs');
const { createServer } = require('../../scripts/server.cjs');
const { replaceNavigation } = require('../../scripts/site-navigation.cjs');
const { productionPrimary } = require('../navigation-cases.json');

const root = path.resolve(__dirname, '../..');
const origin = 'https://grow-faster.be';
const cases = [
  ['/uitdagingen/', '/uitdagingen/'], ['/diensten/', '/diensten/'],
  ['/framework/', '/framework/'], ['/uitvoering-resultaat/', '/uitvoering-resultaat/'],
  ['/inzichten/', '/inzichten/'],
  // Tools no longer has a main-menu entry, so these routes have no active parent.
  ['/tools/', undefined],
  ['/tools/kmo-ai-kompas/', undefined], ['/tools/orion/', undefined],
  ['/tools/prioriteitenkompas/', undefined], ['/fr/defis/', '/fr/defis/'],
  ['/fr/outils/', undefined], ['/en/challenges/', '/en/challenges/'],
  ['/en/tools/', undefined], ['/executive-journal/issue-2026-11.html', '/inzichten/'],
];

async function checkPages(readPage) {
  const files = publicFiles.filter(file => file.endsWith('.html'));
  const pages = new Map(await Promise.all(files.map(async file => [
    '/' + file.replace(/index\.html$/, ''), await readPage(file),
  ])));
  let linkCount = 0;
  for (const [route, html] of pages) {
    const locale = /^\/(en|fr)\//.exec(route)?.[1] ?? 'nl';
    const [header] = Array.from(html.matchAll(/<header class="gf-header">[\s\S]*?<\/header>/g), item => item[0]);
    assert.ok(header, route);
    assert.equal(html.split('<header class="gf-header">').length - 1, 1, route);
    const bypass = html.match(/<a\b[^>]*class="(?:gf-)?skip(?:-link)?"[^>]*href="#([^"]+)"[^>]*>/);
    assert.ok(bypass && html.includes('id="' + bypass[1] + '"'), 'Skiplink op ' + route);
    assert.doesNotMatch(html, /<nav\b[^>]*class="[^"]*\bsei-topics\b/);
    assert.doesNotMatch(html, /aria-label="(?:Directienavigatie|Uitdagingen op deze pagina|Onderwerpen op deze pagina|Onderdelen van de werkwijze|Onderdelen van uitvoering en resultaat|Redactionele bestemmingen|Navigatie in het maandblad|Onderdelen van Tools en Prioriteitenkompas)"/);
    const nav = header.match(/<nav class="gf-primary"[^>]*>(.*?)<\/nav>/s)?.[1];
    const drawer = header.match(/<nav id="gf-mobile-menu"[^>]*>(.*?)<\/nav>/s)?.[1];
    const home = header.match(/<a class="gf-home"[^>]*>[^<]+<\/a>/)?.[0];
    assert.doesNotMatch(header, /gf-cta/, route + ' heeft geen knop naast de talen');
    assert.ok(home && nav?.startsWith(home), route);
    assert.equal(nav.slice(home.length), drawer.slice(drawer.indexOf('</a>') + 4), route);
    assert.equal(drawer.slice(0, drawer.indexOf('</a>') + 4), home.replace(' class="gf-home"', ''), route + ' heeft Home in het mobiele menu');
    assert.deepEqual([...nav.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)]
      .map(([,href,label]) => [href,label]), productionPrimary[locale], route);
    assert.match(header, /<nav class="gf-languages"[^>]*>.*>NL<\/a>.*>FR<\/a>.*>EN<\/a><\/nav>/);
    const uniqueLinks = new Set(Array.from(header.matchAll(/<a[^>]+href="([^"]+)"/g), item => item[1]));
    for (const href of uniqueLinks) {
      const url = new URL(href, origin + route);
      assert.equal(url.origin, origin);
      const target = pages.get(url.pathname);
      assert.ok(target, route + ' → ' + href);
      if (url.hash) assert.ok(target.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'), route + ' → ' + href);
      linkCount++;
    }
  }
  return `${pages.size} openbare HTML-pagina's en ${linkCount} navigatiebestemmingen gecontroleerd`;
}

test('elke openbare HTML-pagina gebruikt dezelfde navigatie en geldige bestemmingen', async () => {
  console.log(await checkPages(file => fs.readFile(path.join(root, 'dist', file), 'utf8')));
});

test('ook de statische bouwvariant heeft geldige navigatiebestemmingen', async () => {
  console.log(await checkPages(async file => {
    const source = await fs.readFile(path.join(root, file === '404.html' ? 'sei-not-found.html' : file), 'utf8');
    return replaceNavigation(source, file, '');
  }));
});

test('hoofdbalk blijft op één regel, met toetsenbordlade en veegbaar sublint', async t => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.closeAllConnections();
    return new Promise(resolve => server.close(resolve));
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  const engine = process.env.TEST_BROWSER_ENGINE || 'chromium';
  const browser = await playwright[engine].launch({executablePath:process.env.TEST_BROWSER_EXECUTABLE || undefined});
  t.after(() => browser.close());

  for (const width of [320, 390, 1119, 1120, 1440]) {
    const context = await browser.newContext({viewport:{width,height:844}, hasTouch:width < 400, reducedMotion:'reduce'});
    await context.route('**/*', req => new URL(req.request().url()).origin === base ? req.continue() : req.abort());
    const page = await context.newPage();
    for (const [route, parent] of cases) {
      const response = await page.goto(base + route, {waitUntil:'domcontentloaded'});
      assert.equal(response.status(), 200, route);
      await page.evaluate(() => document.fonts.ready);
      const desktop = width >= 1120;
      const layout = await page.locator('.gf-header').evaluate((header, desktop) => {
        const row = header.querySelector('.gf-bar').getBoundingClientRect();
        const barItems = [...header.querySelectorAll('.gf-brand, .gf-languages a, ' +
          (desktop ? '.gf-home, .gf-primary a' : '.gf-drawer summary'))];
        const brand = header.querySelector('.gf-brand').getBoundingClientRect();
        const homeLink = header.querySelector('.gf-home');
        const home = homeLink.getBoundingClientRect();
        const firstSection = homeLink.nextElementSibling;
        const nextSection = firstSection.getBoundingClientRect();
        const followingSection = firstSection.nextElementSibling.getBoundingClientRect();
        const ribbon = header.querySelector('.gf-ribbon').getBoundingClientRect();
        return {
          oneRow:barItems.every(node => {
            const box = node.getBoundingClientRect();
            return box.width > 0 && box.left >= row.left && box.right <= row.right &&
              Math.abs((box.bottom + box.top) / 2 - (row.bottom + row.top) / 2) < 1;
          }),
          adjacent:Math.abs(ribbon.top - row.bottom) < 1,
          // Desktop: Home beside the logo. Smaller screens: Home lives in the menu behind the hamburger.
          homeBesideLogo:desktop ? home.left - brand.right >= 6 && home.width >= 24 : home.width === 0,
          homeMatchesMenu:desktop
            ? Math.abs((nextSection.left - home.right) - (followingSection.left - nextSection.right)) < 1 &&
              getComputedStyle(homeLink).fontSize === getComputedStyle(firstSection).fontSize
            : nextSection.width === 0,
          active:header.querySelector('.gf-primary [aria-current]')?.getAttribute('href'),
        };
      }, desktop);
      assert.deepEqual(layout, {oneRow:true,adjacent:true,homeBesideLogo:true,homeMatchesMenu:true,active:parent}, route + ' @ ' + width);
    }
    if (width === 390) {
      await page.goto(base + '/uitdagingen/');
      const toggle = page.locator('.gf-drawer summary');
      const drawer = page.locator('#gf-mobile-menu');
      await toggle.press('Enter');
      await drawer.waitFor({state:'visible'});
      await drawer.locator('a').first().focus();
      await page.keyboard.press('Escape');
      await drawer.waitFor({state:'hidden'});
      assert.ok(await toggle.evaluate(node => document.activeElement === node));
      await toggle.press('Enter');
      await drawer.locator('a').last().press('Tab');
      await drawer.waitFor({state:'hidden'});
      const ribbon = page.locator('.gf-secondary');
      if (await ribbon.evaluate(node => document.activeElement === node)) {
        await page.keyboard.press('Tab');
      }
      assert.ok(await ribbon.locator('a').first().evaluate(node => document.activeElement === node));

      const bounds = await ribbon.boundingBox();
      assert.ok(await ribbon.evaluate(node => node.scrollWidth > node.clientWidth));
      if (engine === 'chromium') {
        const touch = await context.newCDPSession(page);
        const y = Math.round(bounds.y + bounds.height / 2);
        await touch.send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[{x:350,y}]});
        for (const x of [300,250,200,150,100,50]) {
          await touch.send('Input.dispatchTouchEvent', {type:'touchMove',touchPoints:[{x,y}]});
        }
        await touch.send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
        await page.waitForFunction(() => document.querySelector('.gf-secondary').scrollLeft > 0);
      }
      const target = ribbon.locator('a[href="#opschalen"]');
      await target.press('Enter');
      await page.waitForURL(url => url.hash === '#opschalen');
      await ribbon.locator('[aria-current="location"][href="#opschalen"]').waitFor();
      await page.waitForFunction(() => document.querySelector('#opschalen').getAttribute('aria-pressed') === 'true');
      const header = await page.locator('.gf-header').boundingBox();
      const section = await page.locator('#opschalen').boundingBox();
      assert.ok(Math.abs(header.y) < 1 && section.y >= header.height - 1, 'sticky header does not cover the target');
    }
    await context.close();
  }
});

