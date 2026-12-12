const fs=require('node:fs'),{chromium}=require('playwright');
const path = require('node:path');
const {readRegularFile} = require('./file-reader.cjs');
const {productionPrimary} = require('../tests/navigation-cases.json');

const productionOrigin = 'https://grow-faster.be';
const journalIssuePath = '/executive-journal/issue-2026-11.html';
const seiLocales = [
  { route: '/', locale: 'nl', lang: 'nl-BE', sources: 'Bronnen', challenges: '/uitdagingen/', services: '/diensten/', perspectives: '/inzichten/' },
  { route: '/fr/', locale: 'fr', lang: 'fr-BE', sources: 'Sources', challenges: '/fr/defis/', services: '/fr/services/', perspectives: '/fr/perspectives/' },
  { route: '/en/', locale: 'en', lang: 'en-GB', sources: 'Evidence', challenges: '/en/challenges/', services: '/en/services/', perspectives: '/en/perspectives/' },
];

async function readReleaseHeadings(page, sourceRoot = path.resolve(__dirname, '..')) {
  const sources = seiLocales.map(({route}) => ({
    route,
    html: readRegularFile(path.join(sourceRoot, route.slice(1), 'index.html')).toString('utf8'),
  }));
  return page.evaluate(sources => Object.fromEntries(sources.map(({route, html}) => {
    // The checked-out HTML is parsed without loading its scripts, links or images.
    const template = document.createElement('template');
    template.innerHTML = html;
    const headings = template.content.querySelectorAll('h1#hero-title');
    const title = headings[0];
    title?.querySelectorAll('br').forEach(lineBreak => lineBreak.replaceWith(' '));
    const heading = title?.textContent.replace(/\s+/g, ' ').trim();
    if (headings.length !== 1 || !heading) throw Error('Expected one release source heading at ' + route);
    return [route, heading];
  })), sources);
}
async function getRadarPublicPayload(request,url,origin){
  const base=new URL(origin).origin,target=new URL(url);
  if(target.origin!==base||target.username||target.password)throw Error('Unexpected external Radar payload URL');
  // Never follow a script redirect: even a subsequently rejected foreign response
  // would already have sent a request outside the verified publication origin.
  const response=await request.get(target.href,{maxRedirects:0});
  if(new URL(response.url()).origin!==base)throw Error('Unexpected external Radar payload response');
  if(response.status()!==200)throw Error('Radar public payload unavailable (HTTP '+response.status()+'): '+target.pathname);
  return response;
}
async function verifyRadarPublicSurface(page,origin='https://grow-faster.be'){
  const policy=require('./baies-dev-public-policy.cjs'),base=new URL(origin).origin,scriptCache=new Map(),results=[],writes=[];
  const requestListener=request=>{if(!['GET','HEAD'].includes(request.method()))writes.push(request.method()+' '+new URL(request.url()).pathname);};page.on('request',requestListener);
  try{
    for(const route of ['executive-radar','baies-dev'])for(const lang of ['nl','fr']){
      const response=await page.goto(base+'/'+route+'/?lang='+lang+'#about');if(!response||response.status()!==200)throw Error('Radar public route unavailable: '+route+' '+lang);
      if(new URL(response.url()).origin!==base)throw Error('Unexpected external Radar page response');
      const raw=await response.text(),findings=policy.inspectPublicText(route+'/index.html',raw);if(findings.length)throw Error(findings.join('\n'));
      const scripts=[...raw.matchAll(/<script\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi)].map(match=>new URL(policy.decodePolicyText(match[1]||match[2]||match[3]),response.url()));
      if(!scripts.length)throw Error('Radar runtime scripts missing: '+route);
      for(const script of scripts){if(script.origin!==base)throw Error('Unexpected external Radar script');if(!scriptCache.has(script.href)){
        const payload=await getRadarPublicPayload(page.request,script.href,base);
        const text=await payload.text(),violations=policy.inspectPublicText(script.pathname,text);if(violations.length)throw Error(violations.join('\n'));
        scriptCache.set(script.href,{path:script.pathname+script.search,sha256:require('node:crypto').createHash('sha256').update(text).digest('hex')});
      }}
      const current=new URL(page.url());if(current.pathname!=='/'+route+'/'||current.searchParams.get('lang')!==lang||current.hash!=='#overview')throw Error('Removed Radar About route did not safely preserve locale: '+route+' '+lang);
      if(await page.locator('html').getAttribute('lang')!==lang+'-BE'||!await page.locator('#overview').isVisible())throw Error('Radar overview fallback unavailable: '+route+' '+lang);
      if(await page.locator('#about,#heading-about,[data-view=about],[href="#about"],[id^=signup-]').count())throw Error('Internal Radar About DOM remains public');
      const views=await page.locator('#product-links .nav-link').evaluateAll(links=>links.map(link=>link.dataset.view));
      if(JSON.stringify(views)!==JSON.stringify(['overview','dashboard','radar','evidence','editorial']))throw Error('Expected exactly five public Radar views');
      results.push({route:route+'/',language:lang,internalAboutAbsent:true,legacyHashFallback:'overview',publicViews:views,rawSha256:require('node:crypto').createHash('sha256').update(raw).digest('hex')});
    }
    if(writes.length)throw Error('Unexpected Radar write request: '+writes.join(', '));
    return {routes:results,scripts:[...scriptCache.values()],readOnly:true,writes:0};
  }finally{page.off('request',requestListener);}
}

async function verifyDestination(page, response, site, route, language, failure) {
  const expectedUrl = site + route;
  const expectedCanonical = productionOrigin + route.split('#')[0];
  const actual = await page.evaluate(() => ({
    language: document.documentElement.lang,
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
  })).catch(() => ({language:null, canonical:null}));
  const evidence = {
    route,
    status: response?.status() ?? null,
    finalUrl: page.url(),
    language: actual.language,
    expectedLanguage: language,
    canonical: actual.canonical,
    expectedCanonical,
    release: process.env.GITHUB_SHA ?? 'local',
  };
  if (failure || evidence.status !== 200 || evidence.finalUrl !== expectedUrl ||
      actual.language !== language || actual.canonical !== expectedCanonical) {
    throw Error('Unexpected published page ' + JSON.stringify(evidence), {cause:failure});
  }
  return evidence;
}

async function followJourney(page, link, site, route, language) {
  let response;
  let failure;
  try {
    [response] = await Promise.all([
      page.waitForResponse(candidate => candidate.request().isNavigationRequest() &&
        candidate.frame() === page.mainFrame() && ![301, 302, 303, 307, 308].includes(candidate.status())),
      link.press('Enter'),
    ]);
    const documentUrl = new URL(response.url());
    await page.waitForURL(url => url.origin === documentUrl.origin &&
      url.pathname === documentUrl.pathname && url.search === documentUrl.search,
    {waitUntil:'domcontentloaded'});
  } catch (error) {
    failure = error;
  }
  return verifyDestination(page, response, site, route, language, failure);
}

const challengeLabels = {
  nl: {test:'Test ingreep: +16 plaatsen/week', perWeek:'/ week'},
  fr: {test:'Tester : +16 places/semaine', perWeek:'/ semaine'},
  en: {test:'Test the change: +16 slots/week', perWeek:'/ week'},
};

async function verifyLocaleJourneys(page, site, {route:home, lang, challenges, services}) {
  const destinations = [];
  const contact = home + 'contact/';
  const blog = home + 'blog/';
  const journal = home + 'executive-journal/';
  const deepCase = services + '#erp-praktijkcase';
  const deepDiagnosis = services + '#diagnose-start';
  // Every locale homepage uses the Gemini layout; the other Gemini pages are Dutch only.
  const geminiHome = await page.locator('#techniques [data-group]').count() > 0;
  const gemini = home === '/' && geminiHome;
  const hero = page.locator(geminiHome ? '.gf-primary' : '.hero-journeys');
  const reading = page.locator('#verder-lezen');
  const approach = home + 'framework/';

  // Challenges left the main menu; the journey reaches it through the homepage footer.
  destinations.push(await followJourney(page, page.locator((geminiHome ? 'footer' : '.hero-journeys') + ' a[href="' + challenges + '"]').first(), site, challenges, lang));
  // The challenge pages use the Gemini layout in every language; the services pages only in Dutch.
  const geminiChallenges = await page.locator('#knelpunten [aria-pressed]').count() > 0;
  destinations.push(await followJourney(page, page.locator(geminiChallenges ? '#diagnose-start a[href="' + deepDiagnosis + '"]' : '#directievraagstukken + .route-actions .action'), site, deepDiagnosis, lang));
  const preparation = gemini ? '#diagnose-start ol > li' : '#diagnose-start p';
  if (await page.locator(preparation).count() !== (gemini ? 3 : 2) ||
      await page.locator('#diagnose-uitkomst li').count() !== 3) {
    throw Error('Diagnosis preparation or deliverables missing ' + JSON.stringify(destinations.at(-1)));
  }
  destinations.push(await followJourney(page, page.locator(gemini ? '#diagnose-start a[href="/contact/"]' : '#diagnose-start + .route-actions .action'), site, contact, lang));

  await page.goto(site + home, {waitUntil:'domcontentloaded'});
  destinations.push(await followJourney(page, (geminiHome ? page.locator('#contact') : hero).locator('a[href="' + deepDiagnosis + '"]'), site, deepDiagnosis, lang));

  await page.goto(site + home, {waitUntil:'domcontentloaded'});
  destinations.push(await followJourney(page, hero.locator('a[href="' + approach + '"]'), site, approach, lang));
  const detailLink = page.locator(gemini ? 'footer a[href="/framework/volledige-aanpak/"]' : '.approach-choices a').first();
  const detail = await detailLink.getAttribute('href');
  const choices = gemini ? [await detailLink.getAttribute('href'), await page.locator('main a[href="/diensten/#diagnose-start"]').getAttribute('href'), await page.locator('footer a[href="/uitdagingen/"]').getAttribute('href')] : await page.locator('.approach-choices a').evaluateAll(links => links.map(link => link.getAttribute('href')));
  if (!detail?.startsWith(approach) || detail === approach ||
      JSON.stringify(choices) !== JSON.stringify([detail, deepDiagnosis, challenges])) {
    throw Error('Unexpected Approach choices ' + JSON.stringify(destinations.at(-1)));
  }
  destinations.push(await followJourney(page, detailLink, site, detail, lang));
  if (await page.locator('#dimensions ol.approach-model-steps > li').count() !== 4 ||
      await page.locator('#dimensions .approach-model img').count() !== 1) {
    throw Error('Approach steps or model unavailable ' + JSON.stringify(destinations.at(-1)));
  }

  await page.goto(site + home, {waitUntil:'domcontentloaded'});
  // The homepage example no longer links to the case (sponsor decision 12 Dec 2026); open it directly.
  destinations.push(await verifyDestination(page, await page.goto(site + deepCase).catch(() => null), site, deepCase, lang));
  if (await page.locator('#erp-praktijkcase .service-case-metrics > li').count() !== 4) {
    throw Error('ERP measurements missing ' + JSON.stringify(destinations.at(-1)));
  }

  await page.goto(site + home, {waitUntil:'domcontentloaded'});
  destinations.push(await followJourney(page, reading.locator('a[href="' + blog + '"]'), site, blog, lang));
  if (await page.locator('main .blog-card').count() !== 6) {
    throw Error('Blog topics missing ' + JSON.stringify(destinations.at(-1)));
  }

  await page.goto(site + home, {waitUntil:'domcontentloaded'});
  destinations.push(await followJourney(page, reading.locator('a[href="' + journal + '"]'), site, journal, lang));
  const journalCover = gemini ? '#cover a[href="/executive-journal/issue-2026-11.html#pagina-1"]' : 'main .ej-cover-sample';
  if (await page.locator(journalCover).getAttribute('href') !== journalIssuePath + '#pagina-1') {
    throw Error('Current Executive Journal issue missing ' + JSON.stringify(destinations.at(-1)));
  }
  return destinations;
}

async function verifyPublicJourneys(page, site = productionOrigin) {
  const results = [];
  for (const locale of seiLocales) {
    await page.goto(site + locale.route, {waitUntil:'domcontentloaded'});
    results.push(...await verifyLocaleJourneys(page, site, locale));
  }
  return results;
}

async function verifySeiHomepage(page, site = productionOrigin) {
  const headings = await readReleaseHeadings(page);
  const response = await page.goto(site + '/');
  if (response?.status() !== 200) throw Error('SEI homepage unavailable');
  const results = [];
  for (const { route: path, locale, lang, sources, challenges, services, perspectives } of seiLocales) {
    if (new URL(page.url()).pathname !== path) {
      await page.locator(`.gf-languages a[href="${path}"]`).click();
    }
    await page.waitForURL(site + path);
    await page.locator('#hero-title').waitFor({state:'visible'});
    if (await page.locator('html').getAttribute('lang') !== lang ||
        (await page.locator('#hero-title').innerText()).replace(/\s+/g, ' ').trim() !== headings[path] ||
        await page.locator('link[rel=canonical]').getAttribute('href') !== productionOrigin + path) {
      throw Error('Unexpected SEI content or language at ' + path);
    }
    // Every locale homepage uses the Gemini layout; the other Gemini pages are Dutch only.
    const geminiHome = await page.locator('#techniques [data-group]').count() === 1;
    const gemini = locale === 'nl' && geminiHome;
    const contact = path + 'contact/';
    if (geminiHome) {
      const tabs = page.locator('#techniques [data-group] button[aria-controls]');
      const choice = tabs.nth(1);
      const panel = page.locator('#' + await choice.getAttribute('aria-controls'));
      if (await panel.isVisible()) throw Error('Gemini diagnosis panel visible before activation');
      await choice.press('Enter');
      await panel.waitFor({state:'visible'});
      await tabs.first().press('Enter');
      await panel.waitFor({state:'hidden'});
      await page.locator('#contact a[href="' + contact + '#strategy-request"]').click();
    } else {
      const reveal = page.locator('.scan summary');
      const layer = page.locator('.layers strong').filter({hasText:sources});
      if (await layer.isVisible()) throw Error('SEI sources revealed before activation in ' + lang);
      await reveal.focus();
      await page.keyboard.press('Enter');
      await layer.waitFor({state:'visible'});
      await reveal.click();
      await layer.waitFor({state:'hidden'});
      const action = page.locator('main .action').first();
      if (await action.getAttribute('href') !== contact) throw Error('Missing direct contact page link in ' + lang);
      await action.click();
    }
    await page.waitForURL(url => url.origin === new URL(site).origin && url.pathname === contact);
    await page.locator('#strategy-request button[type=submit]').waitFor({state:'visible'});
    const email = await page.locator('main .route-intro a[href^="mailto:"]').getAttribute('href');
    if (await page.locator('html').getAttribute('lang') !== lang ||
        await page.locator('link[rel=canonical]').getAttribute('href') !== productionOrigin + contact ||
        !email?.startsWith('mailto:info@grow-faster.be?subject=') ||
        !email.includes('&body=') ||
        await page.locator('#contact-email').innerText() !== 'info@grow-faster.be') {
      throw Error('Unexpected localized email contact in ' + lang);
    }
    await page.goto(site + path);
    const approach = path + 'framework/';
    const mining = path + 'process-mining/';
    const menu = productionPrimary[locale];
    const links = await page.locator('.gf-primary a').evaluateAll(items => items.map(item => [item.getAttribute('href'), item.textContent.trim()]));
    if (JSON.stringify(links) !== JSON.stringify(menu)) throw Error('Unexpected navigation at ' + path);
    if (await page.locator('.gf-brand').getAttribute('href') !== path ||
        await page.locator((geminiHome ? 'footer' : '.bottom') + ' a[href="' + challenges + '"]').count() !== 1) {
      throw Error('Home logo or Challenges footer link unavailable in ' + lang);
    }
    const hubLinks = [path + 'blog/', path + 'executive-journal/', path === '/' ? '/visie/' : path + 'vision/'];
    for (const route of [...menu.map(([href]) => href), mining, ...hubLinks]) {
      let destination;
      let failure;
      try {
        destination = await page.goto(site + route);
      } catch (error) {
        failure = error;
      }
      await verifyDestination(page, destination, site, route, lang, failure);
      if (route === services && gemini) {
        const offers = page.locator('.gf-secondary');
        const expected = ['#dienst-diagnose', '#dienst-processen', '#dienst-operating-model'];
        const links = await offers.locator('a').evaluateAll(nodes => nodes.slice(0, 3).map(node => node.hash));
        if (JSON.stringify(links) !== JSON.stringify(expected)) throw Error('Missing three service offers');
        for (const hash of expected) {
          await offers.locator('a[href="' + hash + '"]').press('Enter');
          await page.locator(hash + '[aria-pressed="true"]').waitFor();
        }
        const deliverables = page.locator('#diagnose-uitkomst');
        const proposal = deliverables.locator('a[href="#voorbeeldbeslisnota"]');
        if (await deliverables.locator('ul > li').count() !== 3 || await proposal.count() !== 1 ||
            await page.locator('#erp-praktijkcase .service-case-summary dt').count() !== 2 ||
            await page.locator('#erp-praktijkcase .service-case-metrics > li').count() !== 4 ||
            !await page.locator('main a[href="/contact/"]').first().isVisible()) {
          throw Error('Diagnosis deliverables, case metrics or direct contact unavailable in ' + route);
        }
        await proposal.press('Enter');
        await page.waitForURL(url => url.hash === '#voorbeeldbeslisnota');
      }
      if (route === services && !gemini && (
          !await page.locator('.gf-secondary').isVisible() ||
          JSON.stringify(await page.locator('.gf-secondary a').evaluateAll(links =>
            links.map(link => link.getAttribute('href')))) !==
              JSON.stringify(['#dienst-diagnose', '#dienst-processen', '#dienst-operating-model']) ||
          await page.locator('.structure-grid > .structure-card').count() !== 3 ||
          await page.locator('.service-deliverables a[href="#voorbeeldbeslisnota"]').count() !== 1 ||
          await page.locator('.service-deliverables ul > li').count() !== 3 ||
          await page.locator('.framework-intro .route-actions a[href="#erp-praktijkcase"]').count() !== 1 ||
          await page.locator('#erp-praktijkcase .service-case-summary dt').count() !== 2 ||
          await page.locator('#erp-praktijkcase .service-case-metrics > li').count() !== 4 ||
          await page.locator('main .framework-intro a.action').getAttribute('href') !== contact)) {
        throw Error('Diagnosis deliverables or direct contact unavailable in ' + route);
      }
      if (route === approach && (
          await page.locator('#business-context-title').count() !== 1 ||
          await page.locator('#dimensions h2').count() !== 1 ||
          await page.locator('#twee-sporen .structure-tracks > .structure-node').count() !== 2 ||
          await page.locator('#dimensions .structure-method a[href="#twee-sporen"]').count() !== 1 ||
          await page.locator('#contact a.action').getAttribute('href') !== contact)) {
        throw Error('Approach context, summary or links unavailable in ' + lang);
      }
      if (route === perspectives &&
          JSON.stringify(await page.locator('.gf-secondary a').evaluateAll(links =>
            links.map(link => link.getAttribute('href')))) !== JSON.stringify(hubLinks)) {
        throw Error('Editorial destinations unavailable in ' + lang);
      }
      const geminiChallenges = route === challenges && await page.locator('#knelpunten [aria-pressed]').count() > 0;
      if (geminiChallenges) {
        const {test: testLabel, perWeek} = challengeLabels[locale];
        const topics = page.locator('.gf-secondary');
        await topics.locator('a[href="#haalbaarheid"]').press('Enter');
        await page.locator('#haalbaarheid').getByRole('button', {pressed:true}).waitFor();
        const test = page.getByRole('button', {name:testLabel});
        if (!await page.getByText('168 ' + perWeek, {exact:true}).isVisible()) throw Error('Missing baseline capacity');
        await test.press('Enter');
        await page.getByText('184 ' + perWeek, {exact:true}).waitFor();
        await topics.locator('a[href="#silent-killers"]').press('Enter');
        const barriers = page.locator('#silent-killers details');
        if (await barriers.count() !== 6) throw Error('Missing six organizational barriers');
        await barriers.first().locator('summary').press('Enter');
        await barriers.first().locator('dd').first().waitFor();
        const dynamicLink = topics.locator('a[href="#silent-killers"] + a[href="#dynamic-capabilities"]');
        await dynamicLink.press('Enter');
        const capabilities = page.locator('#dynamic-capabilities button[aria-pressed]');
        if (await capabilities.count() !== 3) throw Error('Missing dynamic-capability views');
        await capabilities.nth(1).press('Enter');
        await page.locator('#dynamic-capabilities button[aria-pressed="true"]').waitFor();
        if (await capabilities.nth(1).getAttribute('aria-pressed') !== 'true') throw Error('Capability selection failed');
        await topics.locator('a[href="#opschalen"]').press('Enter');
        const table = page.locator('#stress-test table');
        await table.waitFor();
        if (!/92\s?%[\s\S]*78\s?%/.test(await table.innerText())) throw Error('Missing scaling metrics');
      }
      if (route === challenges && !geminiChallenges && (await page.locator('main > .challenge').count() !== 9 ||
          await page.locator('main #haalbaarheid h2').count() !== 1 ||
          await page.locator('#silent-killers details').count() !== 6 ||
          await page.locator('#dynamic-capabilities .capability-figure').count() !== 3 ||
          await page.locator('.gf-secondary a[href="#silent-killers"] + a[href="#dynamic-capabilities"]').count() !== 1)) {
        throw Error('Expected feasibility, six silent killers and dynamic capabilities in ' + lang);
      }
      if (route === path + 'executive-journal/' &&
          !await page.locator(`main a[href="${journalIssuePath}#pagina-1"]`).count()) {
        throw Error('Missing direct link to the Executive Journal in ' + lang);
      }
      if (route === path + 'blog/') {
        const cards = page.locator('.blog-card');
        if (await cards.count() !== 6) throw Error('Expected six Blog articles in ' + lang);
        const href = await cards.first().getAttribute('href');
        if (!href?.startsWith(route)) throw Error('Unexpected Blog article route in ' + lang);
        const post = await page.goto(site + href);
        if (post?.status() !== 200 ||
            await page.locator('link[rel=canonical]').getAttribute('href') !== productionOrigin + href ||
            await page.locator('.blog-body section h2').count() !== 4 ||
            await page.locator('.blog-body > p.route-actions > a.action').getAttribute('href') !== contact ||
            await page.locator('.blog-back').getAttribute('href') !== route) {
          throw Error('Blog article unavailable at ' + href);
        }
        results.push({route:href, language:lang, status:200});
      }
      results.push({route, language:lang, status:200});
    }
    await page.goto(site + path);
    results.push({route:path, language:lang, reveal:'passed', contact:'contact page and email'});
  }
  return results;
}

async function verifyPublicJournal(page) {
  const lastPage = '#pagina-33';
  const response = await page.goto(productionOrigin + journalIssuePath + lastPage);
  if (response?.status() !== 200 || page.url() !== productionOrigin + journalIssuePath + lastPage ||
      await page.locator('html').getAttribute('lang') !== 'nl-BE') {
    throw Error('Public Executive Journal is unavailable at its last page');
  }
  const pageIds = await page.locator('main article[id^="pagina-"]').evaluateAll(pages => pages.map(page => page.id));
  if (pageIds.length !== 33 || pageIds.some((id, index) => id !== `pagina-${index + 1}`)) {
    throw Error('Public Executive Journal does not contain its 33 numbered pages in order');
  }
  await page.locator(lastPage).waitFor({state:'visible'});
  return {route:journalIssuePath, status:200, pages:pageIds.length, lastPage:'visible'};
}

async function main(){
  const browser=await chromium.launch({headless:true,...(process.env.TEST_BROWSER_EXECUTABLE?{executablePath:process.env.TEST_BROWSER_EXECUTABLE}:{})});
  try{
    const page=await browser.newPage();await page.addInitScript(()=>{localStorage.setItem('avs-lang','nl');localStorage.setItem('avs-consent',JSON.stringify({v:4,ext:false,ana:false,ts:Date.now()}))});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));const results=[];
    results.push(...await verifySeiHomepage(page));
    results.push(...await verifyPublicJourneys(page));
    results.push(await verifyPublicJournal(page));
    for(const route of require('./sei-public-surface.cjs').retiredRoutes){
      const prior=await page.request.get('https://grow-faster.be'+route+'?release-check='+Date.now(),{maxRedirects:0});
      if(prior.status()!==404)throw Error('Retired route still served: '+route+' (HTTP '+prior.status()+')');
      results.push({route,status:404});
    }
    if(errors.length)throw Error(errors.join('\n')); fs.mkdirSync('reports',{recursive:true});fs.writeFileSync('reports/production-smoke.json',JSON.stringify({results,errors,at:new Date().toISOString()},null,2));
  }finally{await browser.close()}
}
module.exports={verifyRadarPublicSurface,getRadarPublicPayload,verifySeiHomepage,readReleaseHeadings,verifyDestination,verifyPublicJourneys};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
