const { test } = require('node:test');
const assert = require('node:assert/strict');
const playwright = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const { createServer } = require('../../scripts/server.cjs');

test('diagnosevoorbeeld in geïntegreerde build is fictief en bereikbaar in drie talen', async t => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => {server.close(resolve); server.closeAllConnections();}));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const engine = process.env.TEST_BROWSER_ENGINE || 'chromium';
  const browser = await playwright[engine].launch({executablePath:process.env.TEST_BROWSER_EXECUTABLE || undefined});
  t.after(() => browser.close());
  const cases = [
    ['/diensten/','Fictief voorbeeld van een diagnoseopdracht','/contact/'],
    ['/fr/services/','Exemple fictif de mission de diagnostic','/fr/contact/'],
    ['/en/services/','Fictional example of a diagnosis assignment','/en/contact/'],
  ];
  for (const [route, heading, contact] of cases) for (const width of [320,390,1440]) {
    const context = await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
    const page = await context.newPage();
    await page.route('**/*', req => new URL(req.request().url()).origin === origin ? req.continue() : req.abort());
    const response = await page.goto(origin+route,{waitUntil:'domcontentloaded'});
    assert.equal(response.status(),200,route);
    assert.equal(await page.locator('#diagnose-example-title').innerText(),heading);
    assert.equal(await page.locator('#diagnose-example-title').count(),1);
    const details = await page.locator('section[aria-labelledby="diagnose-example-title"] p').count();
    assert.equal(details,4,route);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true,`${route} ${width}px`);
    const example = await page.locator('section[aria-labelledby="diagnose-example-title"]').innerText();
    const markers = route === '/diensten/' ? ['offerteaanvraag','verkoop','planning','nulmeting','Ontbreken']
      : route.startsWith('/fr/') ? ['demande de devis','commerciale','planification','moments de réception des demandes','mesure initiale','manquent']
      : ['quote request','sales','planning','baseline','assessment criteria','missing'];
    for (const marker of markers) assert.ok(example.includes(marker),`${route}: ${marker}`);
    if (width===390) {
      const report = await new AxeBuilder({page}).include('section[aria-labelledby="diagnose-example-title"]').analyze();
      assert.deepEqual(report.violations,[],route);
    }
    const link = route === '/diensten/' ? page.locator(`#diagnose-start a[href="${contact}"]`)
      : page.locator(`#diagnose-start + .route-actions a[href="${contact}"]`);
    await link.focus();
    assert.equal(await link.evaluate(el=>document.activeElement===el),true,route);
    await link.press('Enter');
    await page.waitForURL(new RegExp(`${contact.replaceAll('/','\\/')}($|[?#])`));
    assert.equal(new URL(page.url()).pathname,contact,route);
    await context.close();
  }
});
