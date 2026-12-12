const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createHash } = require('node:crypto');
const { gzipSync } = require('node:zlib');
const fs = require('node:fs/promises');
const path = require('node:path');
const playwright = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const { createServer } = require('../../scripts/server.cjs');

const routes = ['/', '/uitdagingen/', '/diensten/', '/framework/', '/uitvoering-resultaat/', '/inzichten/', '/executive-journal/', '/tools/prioriteitenkompas/'];
const preserved = ['/tools/', '/fr/', '/en/', '/fr/contact/', '/en/contact/', '/blog/welk-project-zet-u-stil/', '/executive-journal/issue-2026-11.html', '/sitemap.xml', '/robots.txt'];
const destination = '/contact/#strategy-request';
const homeContent = require('../../content/home/nl.json');

test('geïntegreerd Gemini-publicatiepakket', async t => {
  const server = createServer({ compress: true });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  const origin = 'http://127.0.0.1:'+server.address().port;
  const engine = process.env.TEST_BROWSER_ENGINE || 'chromium';
  const browser = await playwright[engine].launch({ executablePath: process.env.TEST_BROWSER_EXECUTABLE || undefined });
  t.after(() => browser.close());
  const targetLinks = new Map();
  const photos = new Map();
  const mistakes = [];
  const homepageAssets = new Set();
  const evidence = path.join(__dirname,'..','..','reports','gemini',engine==='chromium'?'':engine);
  await fs.mkdir(evidence,{recursive:true});
  for (const width of [320,390,1440]) {
    const context = await browser.newContext({ viewport:{width,height:width===320?568:width===390?844:900}, reducedMotion:'reduce' });
    const page = await context.newPage();
    const runtimeErrors = [];
    page.on('pageerror', e => runtimeErrors.push(e.message));
    await page.route('**/*', req => new URL(req.request().url()).origin === origin ? req.continue() : req.abort());
    for (const route of routes) {
      const response = await page.goto(origin+route);
      assert.equal(response.status(), 200, route);
      // Read the homepage's scripts and stylesheets from the Resource Timing list of that document,
      // rather than racing request events against page.url() during navigation.
      if (width === 1440 && route === '/') for (const name of await page.evaluate(() => performance.getEntriesByType('resource')
        .filter(entry => ['script','link'].includes(entry.initiatorType) && /\.(?:css|js)$/.test(new URL(entry.name).pathname))
        .map(entry => entry.name))) homepageAssets.add(name);
      const data = await page.evaluate(async () => ({
        heading: document.querySelectorAll('h1').length,
        width: document.documentElement.scrollWidth,
        intake: document.querySelectorAll('a[href="/contact/#strategy-request"]').length,
        fakeForms: document.querySelectorAll('#contact form,#diagnose-start form').length,
        assets: await Promise.all([...document.querySelectorAll('img[src^="/img/gemini/"]')].map(async image => {
          image.loading='eager';
          await image.decode();
          return [image.getAttribute('src'), image.naturalWidth, image.getAttribute('alt')];
        })),
        links: [...document.querySelectorAll('a[href]')].map(a=>a.href),
      }));
      if (data.width > width) mistakes.push(route+' op '+width+'px loopt uit tot '+data.width+'px');
      assert.equal(data.heading,1,route);
      assert.ok(data.intake,route+' heeft de bestaande intake');
      assert.equal(data.fakeForms,0,route);
      assert.equal(await page.getByText('Download website-code', {exact:false}).count(),0);
      for (const [file, imageWidth, alt] of data.assets) {
        assert.ok(imageWidth > 0 && alt, file);
        if (width===1440) photos.set(file,(photos.get(file)||0)+1);
      }
      if (width===1440) for (const href of data.links) {
        if (new URL(href).origin===origin) targetLinks.set(href,route);
      }
      if (width===1440 || width===320 && route==='/') {
        await page.screenshot({path:path.join(evidence,(route.split('/').filter(Boolean).join('-')||'home')+'-'+width+'.png')});
      }
    }
    if(width===320){
      await page.goto(origin+'/');
      const quickLinks=page.locator('.gf-secondary a');
      assert.equal(await quickLinks.count(),3);
      for (const link of await quickLinks.all()) {
        const bounds=await link.boundingBox();
        assert.ok(bounds && bounds.height>=44 && bounds.y+bounds.height<=568, 'Sublink blijft binnen het eerste scherm');
      }
      const accessibility=await new AxeBuilder({page}).withRules(['definition-list','dlitem','target-size']).analyze();
      await fs.writeFile(path.join(evidence,'home-320-toegankelijkheid.json'),JSON.stringify(accessibility.violations,null,2));
      assert.deepEqual(accessibility.violations.map(item=>item.id), []);
      await page.locator('.gf-drawer summary').press('Enter');
      await page.locator('#gf-mobile-menu').getByRole('link',{name:'Diensten',exact:true}).click();
      assert.equal(new URL(page.url()).pathname,'/diensten/');

    }
    assert.deepEqual(runtimeErrors, [], width+'px');
    await context.close();
  }
  const tablet = await browser.newContext({viewport:{width:1100,height:844},reducedMotion:'reduce'});
  try {
    const page = await tablet.newPage();
    await page.route('**/*', req => new URL(req.request().url()).origin === origin ? req.continue() : req.abort());
    await page.goto(origin+'/diensten/',{waitUntil:'domcontentloaded'});
    const toggle = page.locator('.gf-drawer summary');
    await toggle.click();
    const menu = page.locator('#gf-mobile-menu');
    await menu.waitFor({state:'visible'});
    assert.equal(await menu.getByRole('link',{name:'Diensten',exact:true}).getAttribute('aria-current'),'page');
    await page.keyboard.press('Escape');
    await menu.waitFor({state:'hidden'});
    assert.ok(await toggle.evaluate(node => document.activeElement === node));
  } finally {
    await tablet.close();
  }
  assert.deepEqual(mistakes, []);
  const loadedAssets = [...homepageAssets].map(url => new URL(url).pathname);
  assert.equal(loadedAssets.length, 2);
  assert.ok(loadedAssets.every(file => /^\/assets\/gemini\/home-[a-f0-9]+\.(?:css|js)$/.test(file)));
  const gzipBytes = (await Promise.all(loadedAssets.map(async asset => gzipSync(
    await fs.readFile(path.join(__dirname,'..','..','dist',asset))).length))).reduce((sum, bytes) => sum + bytes, 0);
  assert.ok(gzipBytes <= 4850, gzipBytes+' gzip-bytes'); // sponsor decision 11 Dec 2026 (was 4400)
  // 24 photos on the other Gemini pages are fixed; the three homepage photos are edited (or removed) in the content editor.
  assert.ok(photos.size >= 24 && photos.size <= 27, photos.size + ' photos');
  assert.ok([...photos.values()].every(count=>count===1));
  const fingerprints=await Promise.all([...photos.keys()].map(async file=>createHash('sha256')
    .update(await fs.readFile(path.join(__dirname,'..','..','dist',file))).digest('hex')));
  assert.equal(new Set(fingerprints).size,photos.size);

  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const originRequest=async req=>new URL(req.request().url()).origin===origin?req.continue():req.abort();
  await page.route('**/*', originRequest);
  for(const [href, source] of targetLinks){
    const rsp=await page.goto(href);
    if(rsp && rsp.status()!==200) mistakes.push(source+' → '+new URL(href).pathname+' HTTP '+rsp.status());
    const hash=new URL(href).hash.slice(1);
    if(hash && !await page.evaluate(hash=>!!document.getElementById(decodeURIComponent(hash)),hash)) mistakes.push(source+' → ontbrekend '+new URL(href).pathname+'#'+hash);
  }
  for(const route of preserved){
    const rsp=await page.request.get(origin+route);
    if(rsp.status()!==200) mistakes.push(route+' HTTP '+rsp.status());
  }
  assert.deepEqual(mistakes, []);
  assert.equal((await page.request.get(origin+'/onbekende-route-qa')).status(),404);
  assert.equal((await page.request.get(origin+'/privacy.html')).status(),404);
  assert.match((await page.request.get(origin+'/sitemap.xml')).headers()['content-type'],/application\/xml/);
  for (const language of ['fr','en']) {
    await page.goto(origin+'/index.html?lang='+language,{waitUntil:'commit'});
    await page.waitForURL(origin+'/'+language+'/',{waitUntil:'domcontentloaded'});
    await page.locator('h1').waitFor();
  }

  await page.goto(origin+'/executive-journal/#pagina-17');
  await page.getByText(/Pagina 17 \/ 33/).waitFor();
  for(let n=1;n<=33;n++){
    await page.getByRole('button',{name:new RegExp('^Ga naar pagina '+n+':')}).click();
    await page.getByText(new RegExp('Pagina '+String(n).padStart(2,'0')+' / 33')).waitFor();
  }
  await page.goto(origin+'/executive-journal/issue-2026-11.html#pagina-17');
  assert.ok(await page.locator('#pagina-17').count());
  for (const alias of ['/diensten/#dienst-diagnose','/uitdagingen/#haalbaarheid','/uitdagingen/#opschalen','/executive-journal/#editorial','/tools/prioriteitenkompas/#compare']) {
    await page.goto(origin+alias);
    await page.locator('#'+alias.split('#')[1]).waitFor();
  }
  await page.goto(origin+'/');
  for (const [section,names] of [
    ['#techniques',homeContent.techniques.methods.map(method => method.title)],
  ]) {
    for (const name of names) {
      const option = page.locator(section).getByRole('button',{name:new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i')});
      await option.press('Enter');
      assert.equal(await option.getAttribute('aria-pressed'),'true',name);
      const panel = await option.getAttribute('aria-controls');
      if (panel) assert.ok(await page.locator('#'+panel).isVisible(),name);
    }
  }
  // Sponsor decision 12 Dec 2026: the example and the approach are plain text, without tabs or a decision model.
  assert.equal(await page.locator('#questions button, #questions a, #questions .card, #approach figure, #approach button').count(),0);

  await page.goto(origin+'/');
  await page.getByRole('link',{name:homeContent.contact.form}).click();
  assert.equal(new URL(page.url()).pathname+new URL(page.url()).hash,destination);
  await page.locator('#strategy-request').waitFor();
  assert.ok(await page.locator('a[href^="mailto:info@grow-faster.be"]').count());
  const submissions=[];
  await page.route('**/rest/v1/rpc/submit_strategy_request', async req=>{
    const url=new URL(req.request().url());
    assert.equal(url.hostname.split('.')[0],'gqsvoioccvklzfmdmexy','alleen het bestaande testproject');
    submissions.push(req.request().postDataJSON());
    await req.fulfill({ status:submissions.length===1?503:200, contentType:'application/json', headers:{'Access-Control-Allow-Origin':origin},body:submissions.length===1?'false':'true' });
  });
  await page.locator('#reply-email').fill('qa@example.com');
  await page.locator('#strategy-question').fill('Fictieve QA-aanvraag');
  await page.locator('#strategy-request button').click();
  await page.getByText(/We konden de ontvangst niet bevestigen/).waitFor();
  assert.equal(await page.locator('#strategy-question').inputValue(),'Fictieve QA-aanvraag');
  await page.locator('#strategy-request button').click();
  await page.getByText(/Uw aanvraag is ontvangen/).waitFor();
  assert.equal(submissions.length,2);
  assert.deepEqual(submissions[0],submissions[1]);
  assert.equal(submissions[0].reply_email,'qa@example.com');
  assert.equal(submissions[0].language,'nl');
  await page.close();
  console.log(`24 routeprofielen, ${targetLinks.size} interne links, ${photos.size} unieke foto's, 33 Journal-pagina's, één interactieve groep, ${gzipBytes}/4850 gzip-bytes en de bestaande intake met lokaal gesimuleerd fout en herstel`);
});
