const { test, expect } = require('playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { createServer } = require('../../scripts/server.cjs');
const { verifySeiHomepage, verifyPublicJourneys } = require('../../scripts/verify-production.cjs');
const { publicFiles } = require('../../scripts/sei-public-surface.cjs');
const { publicPrimary } = require('../navigation-cases.json');

let server;
let baseURL;
test.beforeAll(async () => {
  server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  baseURL = 'http://127.0.0.1:' + server.address().port;
});
test.afterAll(async () => {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
});

test('the production smoke verifier follows the published language links', async ({page}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'The production smoke runs in desktop Chromium');
  const results = await verifySeiHomepage(page, baseURL);
  const homepages = results.filter(result => result.reveal === 'passed');
  expect(homepages.map(({route, language}) => [route, language])).toEqual([
    ['/', 'nl-BE'],
    ['/fr/', 'fr-BE'],
    ['/en/', 'en-GB'],
  ]);
});

test('Gemini public release verifier visits all 27 commercial destinations', async ({page}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'The public verifier uses desktop Chromium');
  const results = await verifyPublicJourneys(page, baseURL);
  expect(results.map(({language, status}) => [language, status])).toEqual(
    ['nl-BE', 'fr-BE', 'en-GB'].flatMap(language => Array.from({length:9}, () => [language,200])),
  );
});

async function chooseLanguage(page, route) {
  const picker = page.locator('.language-picker');
  if (!await picker.count()) {
    await page.getByRole('navigation', {name:'Talen', exact:true}).locator('a[href="' + route + '"]').click();
    return;
  }
  await picker.locator('summary').click();
  await picker.locator('a[href="' + route + '"]').click();
}

test('SEI homepage reveals evidence by keyboard in all three languages', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  const locales = [
    ['NL Nederlands', 'nl-BE', '/', 'Bekijk wat we onderzoeken', 'Bronnen'],
    ['FR Français', 'fr-BE', '/fr/', 'Voir ce que nous examinons', 'Sources'],
    ['EN English', 'en-GB', '/en/', 'See what we examine', 'Evidence'],
  ];
  await page.goto(new URL(locales[0][2], baseURL).href);
  for (const [language, docLang, url, label, evidence] of locales) {
    if (language !== 'NL Nederlands') {
      await chooseLanguage(page, url);
    }
    await expect(page).toHaveURL(new URL(url, baseURL).href);
    await expect(page.locator('html')).toHaveAttribute('lang', docLang);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://grow-faster.be' + url);
    await expect(page.locator('meta[name=robots]')).toHaveCount(0);
    await expect(page.getByRole('heading', {level: 1})).toHaveCount(1);
    if (docLang === 'nl-BE') await expect(page.locator('#hero-title')).toHaveText('Waarom blijft uw strategisch doel buiten bereik?');
    const disclosure = page.locator('summary').filter({hasText: label});
    const sources = page.locator('.layers strong').filter({hasText: evidence});
    if (docLang === 'nl-BE' && !await disclosure.count()) {
      const choice = page.locator('#questions [aria-controls]').nth(1);
      const panel = page.locator('#' + await choice.getAttribute('aria-controls'));
      await expect(panel).toBeHidden();
      await choice.focus();
      await page.keyboard.press('Enter');
      await expect(panel).toBeVisible();
      await page.locator('#questions [aria-controls]').first().press('Enter');
      await expect(panel).toBeHidden();
      await expect(page.locator('#contact a[href="/contact/#strategy-request"]')).toBeVisible();
    } else {
      await expect(sources).toBeHidden();
      await disclosure.focus();
      await page.keyboard.press('Enter');
      await expect(sources).toBeVisible();
      await disclosure.click();
      await expect(sources).toBeHidden();
      for (const link of await page.locator('main .action').all()) {
        await expect(link).toHaveAttribute('href', url + 'contact/');
      }
    }
    const font = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].some(face => face.family === 'Hanken Grotesk' && face.status === 'loaded');
    });
    expect(font).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth + 1));
    // Start the full-page audit at the top after the keyboard interaction.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    const result = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations).toEqual([]);
  }
});

test('old homepage language parameters reach the canonical locale', async ({page}) => {
  const aliases = [['/index.html?lang=fr', '/fr/'], ['/index.html?lang=en', '/en/']];
  for (const [legacy, locale] of aliases) {
    await page.goto(new URL(legacy, baseURL).href);
    await expect(page).toHaveURL(new URL(locale, baseURL).href);
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  }
});

const publicPagesWithMenu = publicFiles.filter(file => file.endsWith('index.html'));
for (const [locale, links] of Object.entries(publicPrimary)) {
  const localized = file => (/^(fr|en)\//.exec(file)?.[1] ?? 'nl') === locale;
  const cases = publicPagesWithMenu.filter(localized).map(file => '/' + file.slice(0, -'index.html'.length));
  test('published pages offer Home, the primary sections and a contact action in ' + locale, async ({page}) => {
    for (const [href] of links) {
      const response = await page.request.get(new URL(href, baseURL).href);
      expect(response.status(), href).toBe(200);
    }
    for (const route of cases) {
      await page.goto(new URL(route, baseURL).href, {waitUntil:'domcontentloaded'});
      const modern = page.getByRole('navigation', {name:'Hoofdmenu', exact:true, includeHidden:true});
      if (await modern.count() && !await page.locator('.sections').count()) {
        const items = modern.locator('a');
        await expect(items).toHaveText(links.map(([, label]) => label));
        expect(await items.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))).toEqual(links.map(([href]) => href));
        await expect(page.getByRole('navigation', {name:'Talen', exact:true}).locator('a')).toHaveCount(2);
        continue;
      }
      const items = page.locator('.sections a');
      await expect(items).toHaveText(links.map(([, label]) => label));
      await expect(page.locator('.sections a.action')).toHaveAttribute('href', links.at(-1)[0]);
      expect(await items.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))).toEqual(links.map(([href]) => href));
      const choices = page.locator('.language-picker summary');
      await expect(page.locator('.language-options a')).toHaveText(['België - NL','Belgique - FR','Belgium - EN']);
      const languageColors = await choices.evaluate(choice => ({
        ink: getComputedStyle(choice).color,
        background: getComputedStyle(choice.closest('header')).backgroundColor,
      }));
      const darkHeader = ['rgb(11, 37, 69)', 'rgb(16, 46, 80)', 'rgb(1, 26, 68)'].includes(languageColors.background);
      expect(languageColors.ink).toBe(darkHeader ? 'rgb(255, 255, 255)' : 'rgb(11, 37, 69)');
    }
  });
}

test('Gemini Executive Journal opens the first page without JavaScript', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  try {
    const page = await context.newPage();
    await page.goto(new URL('/executive-journal/',baseURL).href,{waitUntil:'domcontentloaded'});
    await page.getByRole('link',{name:'Begin op pagina 1',exact:true}).press('Enter');
    await expect(page).toHaveURL(new URL('/executive-journal/issue-2026-11.html#pagina-1',baseURL).href);
    await expect(page.locator('#pagina-1')).toBeVisible();
  } finally {
    await context.close();
  }
});

const insightDestinations = ['/blog/', '/executive-journal/', '/visie/'];
for (const path of insightDestinations) {
  test('Gemini Inzichten links to ' + path, async ({page}) => {
    await page.goto(new URL('/inzichten/',baseURL).href,{waitUntil:'commit'});
    const destinations = page.getByRole('navigation',{name:'Redactionele bestemmingen',exact:true});
    await expect(destinations.getByRole('link')).toHaveCount(insightDestinations.length);
    expect(await destinations.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(insightDestinations);
    await destinations.locator('a[href="' + path + '"]').press('Enter');
    await expect(page).toHaveURL(new URL(path,baseURL).href);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://grow-faster.be' + path);
  });
}

async function visiblePrimaryNav(page) {
  const legacyToggle = page.locator('.menu-toggle');
  if (await legacyToggle.isVisible()) await legacyToggle.click();
  const homeToggle = page.locator('header details.menu > summary');
  if (await homeToggle.isVisible()) await homeToggle.click();
  const geminiToggle = page.getByRole('button',{name:'Open menu',exact:true});
  if (!await homeToggle.isVisible() && await geminiToggle.isVisible()) await geminiToggle.click();
  return page.locator('header :is(.sections, nav[aria-label="Hoofdmenu"], nav[aria-label="Mobiel menu"]):visible');
}

test('Blog opens all six localized executive case pages', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const prefix of ['/', '/fr/', '/en/']) {
    await page.goto(new URL(prefix, baseURL).href);
    const perspective = prefix === '/' ? '/inzichten/' : prefix + 'perspectives/';
    await (await visiblePrimaryNav(page)).locator('a[href="' + perspective + '"]').click();
    await expect(page).toHaveURL(new URL(perspective, baseURL).href);
    await expect(page.locator('main .structure-card')).toHaveCount(3);
    await page.locator('main .structure-card[href="' + prefix + 'blog/"]').click();
    const overview = new URL(prefix + 'blog/', baseURL);
    await expect(page).toHaveURL(overview.href);
    const cards = page.locator('.blog-card');
    await expect(cards).toHaveCount(6);
    for (let index = 0; index < 6; index++) {
      const card = cards.nth(index);
      const title = await card.locator('h2').innerText();
      const destination = new URL(await card.getAttribute('href'), baseURL);
      await card.click();
      await expect(page).toHaveURL(destination.href);
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page.locator('.blog-body section h2')).toHaveCount(4);
      await expect(page.locator('.blog-body section p')).toHaveCount(4);
      await expect(page.locator('.blog-related a')).toHaveCount(2);
      await expect(page.locator('.blog-body > p.route-actions > a.action')).toHaveAttribute('href', prefix + 'contact/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
      await page.locator('.blog-back').click();
      await expect(page).toHaveURL(overview.href);
    }
  }
});

test('compact menu returns keyboard focus on Escape and opens the selected page', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto(new URL('/en/', baseURL).href);
  const toggle = page.locator('.menu-toggle');
  await toggle.click();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(page.locator('#site-menu')).toBeHidden();
  await toggle.click();
  await page.locator('.sections a[href="/en/framework/"]').click();
  await expect(page).toHaveURL(new URL('/en/framework/',baseURL).href);
  await expect(page.locator('#site-menu')).toBeHidden();
});

test('Dutch leadership journey reaches the diagnosis, questions and email contact', async ({page}) => {
  await page.goto(baseURL);
  await (await visiblePrimaryNav(page)).locator('a[href="/framework/"]').click();
  await page.locator('footer a[href="/diagnose/"]').click();
  await expect(page.locator('h1')).toHaveText('Welke keuze kunt u na de diagnose maken?');
  await page.getByRole('link', {name:'Lees de veelgestelde vragen'}).click();
  const question = page.getByText('Wat kost een diagnose en hoe lang duurt ze?', {exact:true});
  await question.focus();
  await page.keyboard.press('Enter');
  await expect(question.locator('..')).toHaveAttribute('open', '');
  await page.getByRole('link', {name:'Stel uw vraag', exact:true}).click();
  await expect(page.getByRole('link',{name:'Open een e-mail met de twee vragen',exact:true})).toHaveAttribute('href', /^mailto:info@grow-faster\.be\?subject=/);
});

const serviceContactCases = [
    ['/diensten/', '/contact/', 'nl-BE', 'Zo start u een diagnose'],
    ['/fr/services/', '/fr/contact/', 'fr-BE', 'Comment démarrer un diagnostic'],
    ['/en/services/', '/en/contact/', 'en-GB', 'How to start a diagnosis'],
  ];
for (const [service, contact, lang, diagnosisTitle] of serviceContactCases) {
  test('the service deliverables lead straight to the localized contact page in ' + lang, async ({page}) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} }, configurable: true });
    });
    await page.goto(new URL(service, baseURL).href, {waitUntil:'domcontentloaded'});
    await expect(page.locator('#service-deliverables-title')).toBeVisible();
    const gemini = await page.getByRole('navigation', {name:'Diensten', exact:true}).count() === 1;
    await expect(page.locator(gemini ? '#diagnose-uitkomst ul > li' : '.service-deliverables ul > li')).toHaveCount(3);
    const start = page.locator('#diagnose-start');
    await expect(start.locator('#diagnose-start-title')).toHaveText(diagnosisTitle);
    if (gemini) await expect(start.locator('ol > li')).toHaveCount(3);
    else await expect(start.locator('p')).toHaveCount(2);
    const diagnosisAction = gemini ? start : page.locator('#diagnose-start + .route-actions');
    await expect(diagnosisAction.locator('a[href="' + contact + '"]')).toBeVisible();
    const caseLink = gemini ? page.getByRole('link', {name:'Bekijk de ERP-praktijkcase', exact:true}).and(page.locator('section[aria-labelledby=page-title] a')) : page.locator('.framework-intro .route-actions a[href="#erp-praktijkcase"]');
    await caseLink.click();
    await expect(page).toHaveURL(new URL(service + '#erp-praktijkcase', baseURL).href);
    const caseStudy = page.locator('#erp-praktijkcase');
    await expect(caseStudy.getByRole('heading', {level:2})).toBeVisible();
    await expect(caseStudy.locator('.service-case-summary dt')).toHaveCount(2);
    await expect(caseStudy.locator('.service-case-metrics > li')).toHaveCount(4);
    const action = gemini ? page.locator('section[aria-labelledby=page-title] a[href="' + contact + '"]') : page.locator('.framework-intro a.action');
    await expect(action).toHaveAttribute('href', contact);
    await action.click();
    await expect(page).toHaveURL(new URL(contact, baseURL).href);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('main .route-intro a[href^="mailto:"]')).toHaveAttribute('href', /^mailto:info@grow-faster\.be\?subject=.+&body=.+/);
    const draft = new URL(await page.locator('.route-intro a[href^="mailto:"]').getAttribute('href'));
    const prompts = draft.searchParams.get('body').trim().split(/\r?\n/).filter(Boolean);
    expect(prompts).toHaveLength(2);
    await expect(page.locator('.contact-prompts li')).toHaveText(prompts);
    await expect(page.locator('#contact-email')).toHaveText('info@grow-faster.be');
    const copy = page.locator('#copy-email');
    const success = lang === 'nl-BE' ? 'E-mailadres gekopieerd.' : await copy.getAttribute('data-copy-success');
    expect(success).toBeTruthy();
    await copy.click();
    await expect(page.locator('#copy-status')).toHaveText(success);
    await expect(page.locator('.language-options a')).toHaveCount(3);
    expect(await page.locator('.language-options a').evaluateAll(links =>
      links.map(link => link.getAttribute('href')))).toEqual(['/contact/', '/fr/contact/', '/en/contact/']);
  });
}

const serviceSubmenuLocales = [
    ['/diensten/', '/contact/', 'Strategische diagnose', 'Processen verbeteren', 'Operating model verbeteren'],
    ['/fr/services/', '/fr/contact/', 'Diagnostic stratégique', 'Améliorer les processus', 'Améliorer le modèle opérationnel'],
    ['/en/services/', '/en/contact/', 'Strategic diagnosis', 'Improve processes', 'Improve the operating model'],
  ];
const serviceSubmenuAnchors = ['#dienst-diagnose', '#dienst-processen', '#dienst-operating-model'];
for (const [service, contact, ...labels] of serviceSubmenuLocales) {
  for (const width of [320,390,1200,1440]) {
    test.describe('Diensten ' + service + ' ' + width + 'px', () => {
      test.use({viewport:{width,height:900}, reducedMotion:'reduce'});
      test('the services submenu presents three offers at ' + service + ' ' + width + 'px', async ({page}) => {
        const anchors = serviceSubmenuAnchors;
        await page.goto(new URL(service, baseURL).href);
        const offers = page.getByRole('navigation', {name:'Diensten', exact:true});
        if (await offers.count()) {
          const links = offers.getByRole('link');
          await expect(links).toHaveText(labels);
          expect(await links.evaluateAll(nodes => nodes.map(node => node.hash))).toEqual(anchors);
          expect(await links.evaluateAll(nodes => nodes.every(node => node.getBoundingClientRect().height >= 44))).toBe(true);
          for (const anchor of anchors) {
            await offers.locator('a[href="' + anchor + '"]').press('Enter');
            await expect(page).toHaveURL(new URL(service + anchor, baseURL).href);
            await expect(page.locator(anchor)).toBeFocused();
            await expect(page.locator(anchor)).toHaveAttribute('aria-pressed', 'true');
          }
          await page.locator('#diagnose-uitkomst a[href="#voorbeeldbeslisnota"]').click();
          await expect(page).toHaveURL(new URL(service + '#voorbeeldbeslisnota', baseURL).href);
          await page.locator('#diagnose-start a[href="' + contact + '"]').click();
          await expect(page).toHaveURL(new URL(contact, baseURL).href);
          return;
        }
        const nav = page.locator('header.top > .sei-topics');
        await expect(page.locator('.sei-topics')).toHaveCount(1);
        await expect(nav).toBeInViewport();
        if (width <= 1200) {
          const toggle = page.locator('.menu-toggle');
          await toggle.click();
          await expect(nav).toBeHidden();
          await toggle.press('Escape');
          await expect(nav).toBeInViewport();
        }
        const links = nav.locator('a');
        await expect(links).toHaveText(labels);
        expect(await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href'))))
          .toEqual(anchors);
        expect(await links.evaluateAll(nodes => nodes.every(node =>
          node.getBoundingClientRect().height >= 44 &&
          node.offsetTop === nodes[0].offsetTop))).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if (width <= 390) {
          const strip = nav.locator('.sei-topics-inner');
          expect(await strip.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
          await links.last().focus();
          await expect(links.last()).toBeInViewport({ratio:0.95});
          expect(await strip.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
        }
        for (const anchor of anchors) {
          await nav.locator('a[href="' + anchor + '"]').press('Enter');
          await expect(page).toHaveURL(new URL(service + anchor, baseURL).href);
          await expect(page.locator(anchor)).toBeFocused();
        }
        await page.locator('#diagnose-uitkomst a[href="#voorbeeldbeslisnota"]').click();
        await expect(page).toHaveURL(new URL(service + '#voorbeeldbeslisnota', baseURL).href);
        await page.locator('#diagnose-start + .route-actions .action').click();
        await expect(page).toHaveURL(new URL(contact, baseURL).href);
      });
    });
  }
}

test('the homepage decision diagram follows four steps and loops back to the explanation', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const route of ['/', '/fr/', '/en/']) {
    const home = new URL(route, baseURL).href;
    await page.setViewportSize({width:1440,height:900});
    await page.goto(home + '#approach');
    const model = page.locator('#approach figure');
    const stages = model.locator('.model-flow > li');
    await expect(stages).toHaveCount(4);
    if (route === '/') {
      await expect(stages.getByRole('button')).toHaveCount(4);
      for (const stage of await stages.getByRole('button').all()) {
        await stage.press('Enter');
        await expect(stage).toHaveAttribute('aria-pressed','true');
        await expect(page.locator('#' + await stage.getAttribute('aria-controls'))).toBeVisible();
      }
    } else await expect(stages.locator('.model-arrow')).toHaveCount(3);
    await expect(model.locator('.outcomes dt')).toHaveCount(3);
    const paints = await stages.evaluateAll(nodes => nodes.map(node => getComputedStyle(node).backgroundColor));
    if (route !== '/') expect(new Set(paints).size).toBe(4);
    const desktop = await stages.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top));
    expect(new Set(desktop).size).toBe(1);
    await page.setViewportSize({width:320,height:568});
    const mobile = await stages.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top));
    expect(new Set(mobile).size).toBe(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const loop = model.locator('.model-loop');
    await expect(loop).toHaveAttribute('href', '#model-verify');
    expect((await loop.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await loop.press('Enter');
    const destination = stages.nth(1).getByRole(route === '/' ? 'button' : 'heading');
    await expect(destination).toBeFocused();
    await expect(page).toHaveURL(home + '#model-verify');
    await expect(destination).toBeInViewport();
    await page.locator(route === '/' ? '#approach a[href="#case"]' : '#approach .model-case[href="#case"]').press('Enter');
    await expect(page).toHaveURL(home + '#case');
    const method = route + 'framework/#twee-sporen';
    await page.locator('#approach ' + (route === '/' ? 'a' : '.model-case') + '[href="' + method + '"]').press('Enter');
    await expect(page).toHaveURL(new URL(method, baseURL).href);
    await expect(page.locator('#twee-sporen')).toBeVisible();
  }
});

test('homepage entry points fit on the first mobile screen and precede the customer example', async ({page}) => {
  const routes = [
    ['/', ['/uitdagingen/', '/framework/', '/diensten/#diagnose-start']],
    ['/fr/', ['/fr/defis/', '/fr/framework/', '/fr/services/#diagnose-start']],
    ['/en/', ['/en/challenges/', '/en/framework/', '/en/services/#diagnose-start']]
  ];
  for (const [route, destinations] of routes) {
    await page.setViewportSize({width:1440,height:900});
    await page.goto(new URL(route, baseURL).href);
    if (route === '/') {
      const topics = page.getByRole('navigation',{name:'Directienavigatie',exact:true});
      const links = topics.getByRole('link');
      const anchors = ['#questions','#case','#techniques'];
      expect(await links.evaluateAll(nodes => nodes.map(node => node.hash))).toEqual(anchors);
      for (const viewport of [{width:320,height:568},{width:390,height:844}]) {
        await page.setViewportSize(viewport);
        await page.goto(new URL(route,baseURL).href,{waitUntil:'domcontentloaded'});
        await page.evaluate(() => document.fonts.ready);
        for (const link of await links.all()) {
          const box = await link.boundingBox();
          expect(box.y).toBeGreaterThanOrEqual(0);
          expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        await expect(page.locator('.hero a[href="#contact"]')).toBeInViewport({ratio:1});
        const toggle = page.locator('header details.menu > summary');
        await toggle.press('Enter');
        await expect(page.getByRole('navigation',{name:'Mobiel menu'})).toBeVisible();
        await toggle.press('Escape');
        await expect(toggle).toBeFocused();
      }
      for (const anchor of anchors) {
        await topics.locator('a[href="' + anchor + '"]').press('Enter');
        await expect(page).toHaveURL(new URL(route + anchor,baseURL).href);
        await expect(page.locator(anchor)).toBeInViewport();
      }
      await page.locator('#questions a[href="/visie/"]').press('Enter');
      await expect(page).toHaveURL(new URL('/visie/',baseURL).href);
      continue;
    }
    const topics = page.locator('header.top > .sei-topics');
    await expect(page.locator('.sei-topics')).toHaveCount(1);
    await expect(topics).toBeInViewport();
    const starts = page.locator('.hero-journeys a');
    await expect(starts).toHaveCount(3);
    expect(await starts.evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(destinations);
    for (const viewport of [{width:320,height:568}, {width:390,height:844}]) {
      await page.setViewportSize(viewport);
      // Load at the target width so mobile browsers compute text sizing for that screen.
      await page.goto(new URL(route, baseURL).href);
      await expect(starts).toHaveCount(3);
      await expect(topics).toBeInViewport();
      const toggle = page.locator('.menu-toggle');
      await toggle.click();
      await expect(topics).toBeHidden();
      await toggle.press('Escape');
      await expect(topics).toBeInViewport();
      await expect(page.locator('.hero a.action')).toBeInViewport({ratio:1});
      await page.evaluate(async () => { await document.fonts.ready; });
      await expect.poll(() => starts.evaluateAll(links => links.flatMap(link => {
        const {top, bottom, left, right, height} = link.getBoundingClientRect();
        const fits = top >= 0 && bottom <= innerHeight && left >= 0 &&
          right <= document.documentElement.clientWidth && height >= 44;
        return fits ? [] : [{text:link.textContent.trim(), top, bottom, left, right, height}];
      })), {message:route + ' first screen at ' + viewport.width + ' × ' + viewport.height}).toEqual([]);
    }
    await expect(page.locator('.hero + #questions')).toBeVisible();
    const anchors = ['#questions','#approach','#techniques','#case','#about'];
    const links = topics.locator('a');
    expect(await links.evaluateAll(nodes => nodes.map(node => node.hash))).toEqual(anchors);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await links.last().focus();
    await expect(links.last()).toBeInViewport({ratio:0.95});
    for (const anchor of anchors) {
      await topics.locator('a[href="' + anchor + '"]').press('Enter');
      await expect(page).toHaveURL(new URL(route + anchor, baseURL).href);
      await expect(page.locator(anchor)).toBeFocused();
    }
    const caseRoute = destinations[2].replace('#diagnose-start', '#erp-praktijkcase');
    const caseLink = page.locator('#questions a[href="' + caseRoute + '"]');
    await expect(caseLink).toBeVisible();
    await caseLink.press('Enter');
    await expect(page).toHaveURL(new URL(caseRoute, baseURL).href);
    await expect(page.locator('#erp-praktijkcase .service-case-metrics > li')).toHaveCount(4);
    await page.goto(new URL(route, baseURL).href);
    const vision = route === '/' ? '/visie/' : route + 'vision/';
    await page.locator('#questions a[href="' + vision + '"]').press('Enter');
    await expect(page).toHaveURL(new URL(vision, baseURL).href);
  }
});

test('execution leads with the reported ERP case before the worked example', async ({page}) => {
  const cases = [
    ['/', '/diensten/', 'Gerapporteerde uitkomst'],
    ['/fr/', '/fr/services/', 'Résultat rapporté'],
    ['/en/', '/en/services/', 'Reported outcome'],
  ];
  for (const [prefix, services, outcome] of cases) {
    await page.goto(new URL(prefix + 'uitvoering-resultaat/', baseURL).href);
    const section = page.locator(prefix === '/' ? '#erp-resultaat' : 'main > .route-intro + #erp-resultaat');
    if (prefix === '/') {
      await expect(section.getByRole('heading',{level:2})).toBeVisible();
      await expect(section.getByText('Gerapporteerde uitkomst:',{exact:true})).toBeVisible();
      await expect(page.locator('#outcome')).toBeVisible();
      expect(await page.locator('#erp-resultaat, #outcome').evaluateAll(elements => elements.map(element => element.id))).toEqual(['erp-resultaat','outcome']);
      await section.getByRole('link',{name:'Lees de volledige ERP-praktijkcase'}).press('Enter');
      await expect(page).toHaveURL(new URL(services + '#erp-praktijkcase',baseURL).href);
      await expect(page.locator('#erp-praktijkcase .service-case-metrics > li')).toHaveCount(4);
      continue;
    }
    await expect(section.getByRole('heading', {level:2})).toBeVisible();
    await expect(section.locator('dt').last()).toHaveText(outcome);
    const opening = await section.locator('.lead').innerText();
    await expect(page.locator('#erp-resultaat ~ .route-band #outcome')).toBeVisible();
    const jump = page.locator('.sei-topics a').first();
    await expect(jump).toHaveAttribute('href', '#erp-resultaat');
    await jump.press('Enter');
    await expect(page).toHaveURL(new URL(prefix + 'uitvoering-resultaat/#erp-resultaat', baseURL).href);
    await section.locator('a').press('Enter');
    await expect(page).toHaveURL(new URL(services + '#erp-praktijkcase', baseURL).href);
    const fullCase = page.locator('#erp-praktijkcase');
    expect(await fullCase.locator('.lead').innerText()).toContain(opening);
    await expect(fullCase.locator('.service-case-metrics > li')).toHaveCount(4);
  }
});

test('contextual reading links distinguish the six challenges from the current Journal issue', async ({page}) => {
  const locales = [
    ['/', 'Zes directievraagstukken', 'Lees de huidige editie'],
    ['/fr/', 'Six défis pour la direction', 'Lire l’édition en cours'],
    ['/en/', 'Six leadership challenges', 'Read the current issue'],
  ];
  for (const [prefix, blogLabel, journalLabel] of locales) {
    const home = new URL(prefix, baseURL).href;
    await page.goto(home);
    const reading = page.locator('#case #verder-lezen');
    const blog = reading.getByRole('link', {name:blogLabel, exact:true});
    await expect(blog).toHaveAttribute('href', prefix + 'blog/');
    await blog.press('Enter');
    await expect(page).toHaveURL(new URL(prefix + 'blog/', baseURL).href);
    await expect(page.locator('main .blog-card')).toHaveCount(6);
    await page.goto(home);
    const journal = reading.getByRole('link', {name:journalLabel, exact:true});
    await expect(journal).toHaveAttribute('href', prefix + 'executive-journal/');
    await journal.press('Enter');
    await expect(page).toHaveURL(new URL(prefix + 'executive-journal/', baseURL).href);
    const start = prefix === '/' ? page.getByRole('link',{name:'Begin op pagina 1',exact:true}) : page.locator('main .ej-cover-sample');
    await expect(start).toHaveAttribute('href', /^\/executive-journal\/issue-.*#pagina-1$/);
  }
});

const approachLocales = [
    ['/', 'Werkwijze', ['Doel en scope','Diagnose in twee sporen','Van proef naar besluit'], 'volledige-aanpak', '/diensten/', '/uitdagingen/'],
    ['/fr/', 'Démarche', ['Objectif et périmètre','Diagnostic sur deux axes','Du test à la décision'], 'demarche-complete', '/fr/services/', '/fr/defis/'],
    ['/en/', 'How we work', ['Goal and scope','Two diagnostic tracks','From pilot to decision'], 'full-approach', '/en/services/', '/en/challenges/'],
  ];
for (const [prefix, label, phases, slug, services, challenges] of approachLocales) {
  test('the approach guides leaders from a target to a tested decision on ' + prefix, async ({page}) => {
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(new URL(prefix,baseURL).href);
    await (await visiblePrimaryNav(page)).getByRole('link',{name:label,exact:true}).click();
    const route = new URL(prefix + 'framework/',baseURL).href;
    await expect(page).toHaveURL(route);
    await expect((await visiblePrimaryNav(page)).locator('[aria-current="page"]')).toHaveText(label);
    const legacyToggle = page.locator('.menu-toggle[aria-expanded="true"]');
    const geminiToggle = page.getByRole('button',{name:'Sluit menu',exact:true});
    if (await legacyToggle.isVisible()) await legacyToggle.press('Escape');
    if (await geminiToggle.isVisible()) await geminiToggle.press('Escape');
    if (prefix === '/') {
      const topics = page.getByRole('navigation',{name:'Onderdelen van de werkwijze'});
      for (const [phase, anchor] of phases.map((name,index) => [name,['doel-scope','twee-sporen','proef-besluit'][index]])) {
        await topics.getByRole('link',{name:phase,exact:true}).press('Enter');
        await expect(page).toHaveURL(route + '#' + anchor);
        const stage = page.locator('#' + anchor);
        await expect(stage).toBeFocused();
        await stage.press('Enter');
        await expect(stage).toHaveAttribute('aria-pressed','true');
      }
      await expect(page.locator('#dimensions .structure-outcomes li')).toHaveCount(3);
      await expect(page.locator('#digitalisering-in-cijfers .evidence-chart')).toBeVisible();
      const diagnosis = services + '#diagnose-start';
      await page.locator('main a[href="' + diagnosis + '"]').press('Enter');
      await expect(page).toHaveURL(new URL(diagnosis,baseURL).href);
      await expect(page.locator('#diagnose-start a[href="/contact/"]')).toBeVisible();
      await page.goto(route);
      await page.locator('footer a[href="' + challenges + '"]').press('Enter');
      await expect(page).toHaveURL(new URL(challenges,baseURL).href);
      await page.goto(route);
      await page.locator('footer a[href="/framework/volledige-aanpak/"]').press('Enter');
      await expect(page).toHaveURL(new URL('/framework/volledige-aanpak/',baseURL).href);
    }
    await expect(page.locator('main h1')).toHaveCount(1);
    if (prefix === '/') {
      await expect(page.locator('#dimensions ol.approach-model-steps > li')).toHaveCount(4);
      await expect(page.locator('#dimensions .approach-model img')).toHaveAttribute('src','/img/grow-faster-operating-model.webp');
      await expect(page.locator('#dimensions .approach-model-next a')).toHaveAttribute('href','/blog/');
      await page.locator('.approach-back').press('Enter');
      await expect(page).toHaveURL(route);
      return;
    }
    const anchors = ['doel-scope', 'twee-sporen', 'proef-besluit'];
    for (const [index, anchor] of anchors.entries()) {
      const name = phases[index];
      const topic = page.locator('.sei-topics').getByRole('link',{name,exact:true});
      await topic.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      const section = page.locator('#' + anchor);
      await expect(section).toBeFocused();
      await expect(section.getByRole('heading',{level:3}).first()).toBeInViewport();
    }
    await expect(page.locator('#twee-sporen .structure-tracks > .structure-node')).toHaveCount(2);
    const outcomes = page.locator('#dimensions .structure-method .structure-outcomes li');
    await expect(outcomes).toHaveCount(3);
    const feedback = page.locator('#dimensions .structure-method a[href="#twee-sporen"]');
    await expect(feedback).toHaveCount(1);
    await feedback.press('Enter');
    await expect(page.locator('#twee-sporen')).toBeFocused();
    await page.goto(route + '#digitalisering-in-cijfers');
    await expect(page.locator('#digitalisering-in-cijfers .evidence-chart')).toBeVisible();
    const diagnosis = services + '#diagnose-start';
    const detail = prefix + 'framework/' + slug + '/';
    const choices = page.locator('main > section:first-child .approach-choices a');
    await expect(choices).toHaveCount(3);
    expect(await choices.evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual([detail, diagnosis, challenges]);
    await expect(page.locator('#business-context-title')).toBeAttached();
    await expect(page.locator('#contact a.action')).toHaveAttribute('href', prefix + 'contact/');
    await expect(page.locator('#digitalisering-in-cijfers .evidence-chart')).toBeVisible();
    await choices.nth(1).press('Enter');
    await expect(page).toHaveURL(new URL(diagnosis, baseURL).href);
    await expect(page.locator('#diagnose-start + .route-actions .action')).toHaveAttribute('href', prefix + 'contact/');
    await page.goto(route);
    await choices.last().press('Enter');
    await expect(page).toHaveURL(new URL(challenges, baseURL).href);
    await page.goto(route);
    await choices.first().press('Enter');
    await expect(page).toHaveURL(new URL(detail, baseURL).href);
    await expect(page.locator('.sections [aria-current="true"]')).toHaveText(label);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://grow-faster.be' + detail);
    expect(await page.locator('.language-options a').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(
      approachLocales.map(([language, , , detailSlug]) => language + 'framework/' + detailSlug + '/'));
    await expect(page.locator('#dimensions ol.approach-model-steps > li')).toHaveCount(4);
    const suffix = prefix === '/' ? '' : '-' + prefix.split('/')[1];
    const image = '/img/grow-faster-operating-model' + suffix + '.webp';
    const model = page.locator('#dimensions .approach-model');
    await expect(model.locator('img')).toHaveAttribute('src', image);
    await expect(model.locator('img')).toHaveAttribute('alt', /Grow Faster/);
    await expect(model.locator('a')).toHaveAttribute('href', image);
    await expect(page.locator('#dimensions .approach-model-next a')).toHaveAttribute('href', prefix + 'blog/');
    expect((await page.request.get(new URL(image, baseURL).href)).ok()).toBeTruthy();
    await page.locator('.approach-back').press('Enter');
    await expect(page).toHaveURL(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  });
}

test('Gemini Werkwijze gives keyboard access to context, diagnosis and intake', async ({page}) => {
  await page.goto(new URL('/framework/',baseURL).href);
  const semantics = await new AxeBuilder({page}).include('main').withRules(['definition-list','dlitem']).analyze();
  expect(semantics.violations).toEqual([]);
  const context = page.getByRole('region',{name:'Uw bedrijfscontext bepaalt onze aanpak'});
  await expect(context.getByRole('heading',{level:2,name:'Uw bedrijfscontext bepaalt onze aanpak',exact:true})).toBeVisible();
  const scenarios = context.locator('button[aria-pressed]');
  const firstScenario = await context.getByRole('heading',{level:3}).innerText();
  await scenarios.nth(1).press('Enter');
  await expect(scenarios.nth(1)).toHaveAttribute('aria-pressed','true');
  await expect(context.getByRole('heading',{level:3})).not.toHaveText(firstScenario);
  const diagnosis = page.locator('#twee-sporen');
  await expect(diagnosis.locator('.structure-tracks > .structure-node')).toHaveCount(2);
  await page.locator('#doel-scope').press('Enter');
  await expect(diagnosis).toHaveAttribute('aria-pressed','false');
  await page.getByRole('link',{name:'Terug naar de diagnose',exact:true}).press('Enter');
  await expect(diagnosis).toBeFocused();
  await expect(diagnosis).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#dimensions .structure-outcomes li')).toHaveCount(3);
  const contact = page.locator('#contact');
  await expect(contact.getByRole('link',{name:'Open het contactformulier'})).toHaveAttribute('href','/contact/#strategy-request');
  await expect(contact.getByRole('link',{name:'Hoe we uw gegevens gebruiken'})).toHaveAttribute('href','/contact/#gegevens');
  await contact.getByRole('link',{name:'Bespreek uw doelstelling',exact:true}).press('Enter');
  await expect(page).toHaveURL(new URL('/contact/',baseURL).href);
  await expect(page.locator('#strategy-request')).toBeVisible();
});

test('the official homepage logo keeps its header width on desktop and mobile', async ({page}) => {
  for (const [width, logoWidth] of [[320, 160], [1440, 216]]) {
    await page.setViewportSize({width, height: 900});
    for (const route of ['/', '/uitdagingen/']) {
      await page.goto(new URL(route, baseURL).href);
      const logo = page.locator('header a[href="/"] img');
      await expect(logo).toHaveAttribute('src', '/img/grow-faster-officieel.webp');
      await expect(logo).toBeVisible();
      const box = await logo.boundingBox();
      expect(box.width).toBe(logoWidth);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(await logo.locator('xpath=ancestor::header').evaluate(header => header.scrollWidth - header.clientWidth))
        .toBeLessThanOrEqual(1);
    }
  }
});

const homeRoutes = ['/', '/fr/', '/en/'];
for (const route of [...homeRoutes, '/uitdagingen/', '/tools/', '/tools/kmo-ai-kompas/', '/fr/executive-journal/', '/en/process-mining/', '/executive-journal/issue-2026-11.html']) {
  test(`public menu matches the logo background on ${route}`, async ({page}) => {
    await page.goto(new URL(route, baseURL).href, {waitUntil:'domcontentloaded'});
    const header = page.locator('header').first();
    await expect(header).toHaveCSS('background-color', 'rgb(1, 26, 68)');
    if (homeRoutes.includes(route)) {
      await expect(header).toHaveCSS('border-bottom-width', '0px');
      await expect(header).toHaveCSS('box-shadow', 'none');
      const bar = await header.boundingBox();
      const hero = await page.locator('main .hero').first().boundingBox();
      expect(Math.abs(bar.y + bar.height - hero.y)).toBeLessThan(1);
    }
    if (route === '/tools/kmo-ai-kompas/') {
      await expect(page.locator('#root header').first()).toHaveCSS('background-color', 'rgb(1, 26, 68)');
    }
  });
}

test('the language selector sits alongside the logo above the mobile menu', async ({page}) => {
  for (const width of [320,390]) {
    await page.setViewportSize({width,height:844});
    await page.goto(new URL('/framework/', baseURL).href);
    const geminiLanguages = page.getByRole('navigation',{name:'Talen',exact:true});
    const geminiToggle = page.getByRole('button',{name:'Open menu',exact:true});
    if (await geminiToggle.isVisible()) {
      const languageLinks = geminiLanguages.getByRole('link');
      await expect(languageLinks).toHaveText(['FR','EN']);
      for (const link of await languageLinks.all()) expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
      const brand = await page.locator('header a[href="/"]').first().boundingBox();
      const languages = await geminiLanguages.boundingBox();
      expect(Math.abs(brand.y + brand.height / 2 - languages.y - languages.height / 2)).toBeLessThan(2);
      await languageLinks.last().focus();
      await page.keyboard.press('Tab');
      await expect(geminiToggle).toBeFocused();
      await geminiToggle.press('Enter');
      await expect(page.getByRole('navigation',{name:'Mobiel menu'})).toBeVisible();
      await page.getByRole('navigation',{name:'Mobiel menu'}).getByRole('link').first().press('Escape');
      await expect(geminiToggle).toBeFocused();
      await expect(page.getByRole('navigation',{name:'Mobiel menu'})).toBeHidden();
      await chooseLanguage(page, '/fr/framework/');
      await expect(page).toHaveURL(new URL('/fr/framework/',baseURL).href);
      await chooseLanguage(page, '/en/framework/');
      await expect(page).toHaveURL(new URL('/en/framework/',baseURL).href);
      await page.goBack();
      await expect(page).toHaveURL(new URL('/fr/framework/',baseURL).href);
      continue;
    }
    const toggle = page.locator('.menu-toggle');
    const picker = page.locator('.language-picker');
    const summary = picker.locator('summary');
    const choices = picker.locator('.language-options');
    const logo = await page.locator('.top .brand').boundingBox();
    const language = await summary.boundingBox();
    const hamburger = await toggle.boundingBox();
    expect(Math.abs(logo.y + logo.height/2 - language.y - language.height/2)).toBeLessThan(2);
    expect(language.y + language.height).toBeLessThanOrEqual(hamburger.y);
    await expect(summary).toHaveCSS('min-height','44px');
    expect(Math.round(language.height)).toBeGreaterThanOrEqual(44);
    await expect(summary).toHaveText('België - NL');
    await expect(choices).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(choices).toBeVisible();
    await expect(choices.locator('a')).toHaveText(['België - NL','Belgique - FR','Belgium - EN']);
    await page.keyboard.press('Escape');
    await expect(summary).toBeFocused();
    await expect(choices).toBeHidden();
    await summary.press('Enter');
    await choices.locator('a').last().focus();
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();
    await expect(choices).toBeHidden();
    await chooseLanguage(page, '/fr/framework/');
    await expect(page).toHaveURL(new URL('/fr/framework/',baseURL).href);
    await expect(summary).toHaveText('Belgique - FR');
    await chooseLanguage(page, '/en/framework/');
    await expect(page).toHaveURL(new URL('/en/framework/',baseURL).href);
    await expect(summary).toHaveText('Belgium - EN');
    await page.goBack();
    await expect(summary).toHaveText('Belgique - FR');
  }
});

test('mobile menu shows the localized navigation, active section and close icon', async ({page}) => {
  for (const width of [320,390]) {
    await page.setViewportSize({width,height:844});
    for (const route of ['/diensten/','/fr/framework/','/en/executive-journal/']) {
      await page.goto(new URL(route, baseURL).href);
      const modern = page.getByRole('button', {name:'Open menu', exact:true});
      if (await modern.count()) {
        await modern.click();
        const panel = page.getByRole('navigation', {name:'Mobiel menu'});
        await expect(panel.locator('[aria-current=page]')).toHaveCount(1);
        await expect(panel.locator('a')).toHaveCount(publicPrimary.nl.length);
        for (const link of await panel.locator('a').all()) expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(48);
        await page.getByRole('button', {name:'Sluit menu'}).click();
        await expect(panel).toBeHidden();
        continue;
      }
      const toggle = page.locator('.menu-toggle');
      await toggle.click();
      await expect(toggle.locator('span')).toBeVisible();
      const panel = page.locator('#site-menu .sections');
      const active = panel.locator('[aria-current]');
      await expect(active).toHaveCount(1);
      await expect(active).toHaveCSS('box-shadow', /inset/);
      const bounds = await panel.boundingBox();
      const rows = await panel.locator('a').evaluateAll(links =>
        links.map(link => link.getBoundingClientRect().toJSON()));
      const locale = (await page.locator('html').getAttribute('lang')).split('-')[0];
      expect(rows).toHaveLength(publicPrimary[locale].length);
      rows.forEach((row,i) => {
        expect(row.x).toBe(rows[0].x);
        expect(row.width).toBe(rows[0].width);
        expect(row.x).toBeGreaterThan(bounds.x);
        expect(row.right).toBeLessThan(bounds.x + bounds.width);
        expect(row.height).toBeGreaterThanOrEqual(48);
        if (i) expect(row.y).toBeGreaterThan(rows[i-1].bottom);
      });
      await toggle.click();
      await expect(page.locator('#site-menu')).toBeHidden();
    }
  }
});

test('Home and the logo lead to the same localized homepage', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const [home, label] of [['/', 'Home'], ['/fr/', 'Accueil'], ['/en/', 'Home']]) {
    for (const width of [320,1440]) {
      await page.setViewportSize({width,height:844});
      await page.goto(new URL(home + 'framework/', baseURL).href);
      const toggle = page.locator('.menu-toggle');
      if (await toggle.isVisible()) await toggle.click();
      const modern = page.getByRole('navigation',{name:'Hoofdmenu',exact:true,includeHidden:true});
      if (!await page.locator('.sections').count() && await modern.count() && width === 320) await page.getByRole('button',{name:'Open menu',exact:true}).click();
      const homeLink = (await page.locator('.sections').count() ? page.locator('.sections a') : width === 320 ? page.getByRole('navigation',{name:'Mobiel menu'}).locator('a') : modern.locator('a')).first();
      await expect(homeLink).toHaveText(label);
      await expect(homeLink).toHaveAttribute('href', home);
      await expect(page.locator('header a').first()).toHaveAttribute('href', home);
      await homeLink.press('Enter');
      await expect(page).toHaveURL(new URL(home, baseURL).href);
      const current = page.locator('.sections').count().then(count => count ? page.locator('.sections a[aria-current="page"]') : page.locator('#site-menu a[aria-current="page"]'));
      await expect(await current).toHaveText(label);
    }
  }
});

test('portfolio challenges open from the homepage footer in all three languages', async ({page}) => {
  await page.setViewportSize({width:320,height:740});
  for (const [home, route] of [['/', '/uitdagingen/'], ['/fr/', '/fr/defis/'], ['/en/', '/en/challenges/']]) {
    await page.goto(new URL(home,baseURL).href);
    await page.locator('footer a[href="' + route + '"]').click();
    await expect(page).toHaveURL(new URL(route,baseURL).href);
    if (home === '/') {
      const topics = page.getByRole('navigation',{name:'Uitdagingen op deze pagina'});
      const bottlenecks = page.locator('#knelpunten');
      const choices = bottlenecks.getByRole('button');
      await expect(choices).toHaveCount(5);
      for (const choice of await choices.all()) {
        await choice.press('Enter');
        await expect(choice).toHaveAttribute('aria-pressed','true');
        await expect(bottlenecks.locator('dl dt')).toHaveCount(3);
      }
      await topics.locator('a[href="#haalbaarheid"]').press('Enter');
      await expect(page.locator('#haalbaarheid')).toBeFocused();
      await expect(page.getByText('168 / week',{exact:true})).toBeVisible();
      await page.getByRole('button',{name:'Test ingreep: +16 plaatsen/week'}).press('Enter');
      await expect(page.getByText('184 / week',{exact:true})).toBeVisible();
      await topics.locator('a[href="#silent-killers"]').press('Enter');
      const killers = page.locator('#silent-killers');
      await expect(killers).toBeFocused();
      const barriers = killers.locator('details');
      await expect(barriers).toHaveCount(6);
      for (const barrier of await barriers.all()) await expect(barrier.locator('dt')).toHaveCount(3);
      await barriers.first().locator('summary').press('Enter');
      await expect(barriers.first().locator('dd').first()).toBeVisible();
      await topics.locator('a[href="#dynamic-capabilities"]').press('Enter');
      const capabilities = page.locator('#dynamic-capabilities');
      await expect(capabilities).toBeFocused();
      const views = capabilities.getByRole('button');
      await expect(views).toHaveCount(3);
      for (const view of await views.all()) {
        await view.press('Enter');
        await expect(view).toHaveAttribute('aria-pressed','true');
      }
      await topics.locator('a[href="#opschalen"]').press('Enter');
      await expect(page.locator('#stress-test table')).toContainText(/92\s*%.*78\s*%/s);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      continue;
    }
    await expect(page.locator('main > .challenge')).toHaveCount(9);
    const sections = page.locator('main > .challenge:not(#silent-killers, #dynamic-capabilities)');
    for (const section of await sections.all()) await expect(section.locator('dl dt')).toHaveCount(3);
    await page.locator('details.challenge-more > summary').click();
    await page.locator('.sei-topics a[href="#haalbaarheid"]').click();
    await expect(page).toHaveURL(new URL(route+'#haalbaarheid',baseURL).href);
    await expect(page.locator('#haalbaarheid .challenge-example')).toContainText(/180[\s\S]*168[\s\S]*184/);
    const killersLink = page.locator('.sei-topics a[href="#silent-killers"]');
    await killersLink.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new URL(route+'#silent-killers',baseURL).href);
    const killers = page.locator('#silent-killers');
    await expect(killers).toBeFocused();
    const barriers = killers.locator('.killer-group details');
    await expect(barriers).toHaveCount(6);
    for (const barrier of await barriers.all()) await expect(barrier.locator('dt')).toHaveCount(3);
    await barriers.first().locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(barriers.first()).toHaveAttribute('open','');
    await expect(barriers.first().getByRole('definition').first()).toBeVisible();
    await expect(killers.locator('.killer-figures a')).toHaveCount(4);
    const dynamicLink = page.locator('.sei-topics a[href="#silent-killers"] + a[href="#dynamic-capabilities"]');
    await expect(dynamicLink).toHaveText('Dynamic capabilities');
    await dynamicLink.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new URL(route+'#dynamic-capabilities',baseURL).href);
    const dynamic = page.locator('#dynamic-capabilities');
    await expect(dynamic).toBeFocused();
    await expect(dynamic.locator('.capability-figure')).toHaveCount(3);
    await expect(dynamic.locator('meter[value="34.5"]')).toHaveCount(1);
    await expect(dynamic.locator('meter[value="65"]')).toHaveCount(1);
    await page.locator('.sei-topics a[href="#opschalen"]').click();
    await expect(page).toHaveURL(new URL(route+'#opschalen',baseURL).href);
    await expect(page.locator('#opschalen table')).toContainText(/92\s*%.*78\s*%/s);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  await chooseLanguage(page, '/fr/defis/');
  await expect(page).toHaveURL(new URL('/fr/defis/',baseURL).href);

  for (const [width, columnGap] of [[1201, '20px'], [1440, '20px']]) {
    await page.setViewportSize({width,height:850});
    for (const route of ['/uitdagingen/', '/fr/defis/', '/en/challenges/']) {
      await page.goto(new URL(route,baseURL).href);
      await page.evaluate(() => document.fonts.ready);
      const controls = await page.locator('.top :is(.brand,.language-picker)').evaluateAll(nodes =>
        nodes.map(node => {
          const box = node.getBoundingClientRect();
          return box.top + box.height / 2;
        }));
      if (route === '/uitdagingen/') {
        const nav = await visiblePrimaryNav(page);
        await expect(nav.getByRole('link')).toHaveCount(publicPrimary.nl.length);
        const header = page.locator('header').first();
        const box = await header.boundingBox();
        const links = await nav.getByRole('link').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()));
        expect(links.every(link => link.left >= box.x && link.right <= box.x + box.width)).toBe(true);
        if (width === 1440) {
          const centers = links.map(link => link.y + link.height / 2);
          expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(2);
        }
        continue;
      }
      const menu = page.locator('#site-menu .sections');
      await expect(menu).toHaveCSS('column-gap',columnGap);
      const rows = await menu.locator('a').evaluateAll(links => links.map(link => link.offsetTop));
      expect(new Set(rows).size).toBe(1);
      expect(controls).toHaveLength(2);
      expect((await menu.boundingBox()).y).toBeGreaterThan(Math.max(...controls));
      expect(Math.max(...controls) - Math.min(...controls)).toBeLessThan(2);
    }
  }
});

test('language links reach the translated approach without JavaScript', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false, viewport:{width:320,height:720}});
  try {
    const page = await context.newPage();
    await page.goto(new URL('/framework/', baseURL).href);
    await chooseLanguage(page, '/fr/framework/');
    await expect(page).toHaveURL(new URL('/fr/framework/',baseURL).href);
  } finally {
    await context.close();
  }
});

test('process mining keeps its context across languages and displays distinct photographs', async ({page}) => {
  await page.goto(new URL('/process-mining/',baseURL).href);
  const sources = new Set();
  const locales = [
    ['/process-mining/', 'Van procesinzicht naar een betere werkwijze'],
    ['/fr/process-mining/', 'De l’analyse des processus à une meilleure façon de travailler'],
    ['/en/process-mining/', 'From process evidence to a better way of working'],
  ];
  for (const [route, heading] of locales) {
    if (new URL(page.url()).pathname !== route) await chooseLanguage(page, route);
    await expect(page).toHaveURL(new URL(route,baseURL).href);
    const improvement = page.locator('main .route-intro + #procesverbetering');
    await expect(improvement.getByRole('heading', {level:2})).toHaveText(heading);
    await expect(improvement.locator('p')).toHaveCount(3);
    await expect(page.locator('#procesverbetering + #procesbeeld')).toBeVisible();
    const parent = route === '/process-mining/' ? '/diensten/' : route.replace('process-mining/','services/');
    await expect(page.locator('.sections [aria-current="true"]')).toHaveAttribute('href',parent);
    const photos = page.locator('main img');
    await expect(photos).toHaveCount(3);
    for (const photo of await photos.all()) {
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      sources.add(await photo.getAttribute('src'));
    }
  }
  expect(sources.size).toBe(9);
});

test('visitors can email directly from each homepage', async ({page}) => {
  for (const home of ['/', '/fr/', '/en/']) {
    await page.goto(new URL(home, baseURL).href);
    const email = page.locator(home === '/' ? '#contact' : '.contact-address').getByRole('link', {name:'info@grow-faster.be', exact:true});
    await expect(email).toHaveAttribute('href', 'mailto:info@grow-faster.be');
    await email.focus();
    await expect(email).toBeFocused();
  }
});

test('process mining is reachable from techniques and the framework in each language', async ({page}) => {
  for (const [home, language] of [['/', 'nl-BE'], ['/fr/', 'fr-BE'], ['/en/', 'en-GB']]) {
    const destination = home + 'process-mining/';
    await page.goto(new URL(home, baseURL).href);
    const diagramsUrl = destination + '#procesbeeld';
    const technique = page.locator('#techniques details').filter({has: page.locator('a[href="' + diagramsUrl + '"]')});
    if (home === '/') {
      await page.locator('#techniques button[aria-controls="tech-process-mining"]').press('Enter');
      await page.locator('#tech-process-mining a[href="' + diagramsUrl + '"]').click();
    } else {
      await technique.locator('summary').click();
      await technique.getByRole('link').click();
    }
    await expect(page).toHaveURL(new URL(diagramsUrl, baseURL).href);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    const main = page.getByRole('main');
    const section = main.locator('#procesbeeld');
    await expect(section).toBeInViewport();
    const diagrams = section.getByRole('figure');
    const labels = {
      'nl-BE': ['1. Op papier', '2. Volgens het team', '3. Volgens de registraties'],
      'fr-BE': ['1. Sur le papier', '2. Selon l’équipe', '3. Selon les enregistrements'],
      'en-GB': ['1. On paper', '2. According to the team', '3. In the records'],
    };
    await expect(diagrams).toHaveCount(3);
    await expect(diagrams.getByRole('heading', {level:3})).toHaveText(labels[language]);
    for (const diagram of await diagrams.all()) {
      await expect(diagram.locator('svg')).toHaveAttribute('aria-hidden', 'true');
      await expect(diagram.locator('figcaption')).toContainText(/\S/);
      await expect(diagram.locator('figcaption')).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
    await expect(section.locator('a[href^="https://www.mckinsey.com/"]')).toHaveAttribute('href',
      'https://www.mckinsey.com/about-us/new-at-mckinsey-blog/mckinsey-and-celonis-bring-power-of-process-mining-technology-to-transformations');
    await main.locator('a[href="#example"]').click();
    await expect(page.locator('#example')).toBeInViewport();
    await expect(main.locator('a.action').last()).toHaveAttribute('href',home + 'contact/');
    await main.locator('a[href="' + home + 'framework/"]').click();
    if (home === '/') {
      await page.locator('footer a[href="' + destination + '"]').click();
    } else {
      await page.locator('.approach-choices a').first().click();
      await page.locator('#dimensions .approach-model-steps a[href="' + destination + '"]').click();
    }
    await expect(page).toHaveURL(new URL(destination, baseURL).href);
  }
});

test('the brand opens the locale homepage with an untinted hero photo', async ({page}) => {
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:844});
    for (const prefix of ['/','/fr/','/en/']) {
      await page.goto(new URL(prefix+'framework/',baseURL).href);
      if (prefix === '/') {
        await page.locator('header a[href="/"]').first().click();
        await expect(page).toHaveURL(new URL('/',baseURL).href);
        const image = page.locator('.hero img');
        await expect(image).toHaveAttribute('src','/img/gemini/grow-faster-hero.webp');
        await expect.poll(() => image.evaluate(node => node.naturalWidth)).toBeGreaterThan(0);
        const paint = await image.evaluate(node => [getComputedStyle(node).filter,getComputedStyle(node).mixBlendMode]);
        expect(paint).toEqual(['none','normal']);
        const photo = await image.boundingBox();
        const copy = await page.locator('.hero .hero-grid > div').first().boundingBox();
        if (width === 1440) expect(photo.x).toBeGreaterThanOrEqual(copy.x + copy.width - 1);
        else expect(photo.y).toBeGreaterThanOrEqual(copy.y + copy.height - 1);
        continue;
      }
      const home = page.locator('.top .brand');
      await expect(home).toHaveAttribute('href', prefix);
      await home.click();
      await expect(page).toHaveURL(new URL(prefix,baseURL).href);
      await expect(home).toHaveAttribute('aria-current','page');
      const image = page.locator('.hero-photo');
      await expect(image).toHaveAttribute('src', '/img/sei-strategie-atomium.webp');
      await expect(image).toHaveAttribute('alt', /Atomium/);
      await expect.poll(() => image.evaluate(photo => photo.naturalWidth)).toBeGreaterThan(0);
      const layout = await page.evaluate(() => {
        const header = document.querySelector('.top');
        const hero = document.querySelector('.hero');
        const copy = document.querySelector('.hero-grid');
        const photo = document.querySelector('.hero-photo');
        const box = photo.getBoundingClientRect();
        const text = copy.getBoundingClientRect();
        const style = getComputedStyle(photo);
        return {
          headerBottom: header.getBoundingClientRect().bottom,
          heroTop: hero.getBoundingClientRect().top,
          heroBackground: getComputedStyle(hero).backgroundImage,
          filter: style.filter,
          blending: style.mixBlendMode,
          photoLeft: box.left,
          photoTop: box.top,
          copyRight: text.right,
          copyBottom: text.bottom,
        };
      });
      expect(Math.abs(layout.heroTop - layout.headerBottom)).toBeLessThan(2);
      expect([layout.heroBackground, layout.filter, layout.blending]).toEqual(['none', 'none', 'normal']);
      if (width === 1440) expect(layout.photoLeft).toBeGreaterThanOrEqual(layout.copyRight - 1);
      else expect(layout.photoTop).toBeGreaterThanOrEqual(layout.copyBottom - 1);
    }
  }
});

test('the navigation stays at the top while the page scrolls', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:800});
    for (const path of ['/','/framework/','/process-mining/']) {
      await page.goto(new URL(path,baseURL).href);
      const header = page.locator('header').first();
      await expect(header).toBeInViewport();
      await page.evaluate(() => window.scrollTo(0,innerHeight));
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
      await expect(header).toBeInViewport();
      expect(Math.abs((await header.boundingBox()).y)).toBeLessThan(1);
      if (width === 390) {
        const legacyToggle = page.locator('.menu-toggle');
        const summary = page.locator('header details.menu > summary');
        const modernToggle = page.getByRole('button',{name:'Open menu',exact:true});
        const toggle = await legacyToggle.isVisible() ? legacyToggle : await summary.isVisible() ? summary : modernToggle;
        const hasToggle = await toggle.isVisible();
        const navigation = await visiblePrimaryNav(page);
        await expect(navigation.getByRole('link').last()).toBeInViewport();
        if (hasToggle) {
          const close = toggle === modernToggle ? page.getByRole('button',{name:'Sluit menu',exact:true}) : toggle;
          await close.click();
          await expect(navigation).toHaveCount(0);
        }
      }
      await page.evaluate(() => window.scrollTo(0,0));
      await expect(header).toBeInViewport();
    }
  }
});


test('execution and results opens from the menu and has three distinct photographs per language', async ({page}) => {
  for (const home of ['/', '/fr/', '/en/']) {
    await page.goto(new URL(home, baseURL).href);
    const route = home + 'uitvoering-resultaat/';
    await (await visiblePrimaryNav(page)).locator('a[href="' + route + '"]').click();
    await expect(page).toHaveURL(new URL(route, baseURL).href);
    await expect((await visiblePrimaryNav(page)).locator('[aria-current="page"]')).toHaveAttribute('href', route);
    const photos = page.locator('main img');
    const expectedPhotos = home === '/' ? 5 : 3;
    await expect(photos).toHaveCount(expectedPhotos);
    const sources = new Set();
    for (const photo of await photos.all()) {
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      sources.add(await photo.getAttribute('src'));
    }
    expect(sources.size).toBe(expectedPhotos);
  }
});

test('process mining offers a decision check and a local diagnosis route', async ({page}) => {
  for (const prefix of ['/','/fr/','/en/']) {
    await page.goto(new URL(prefix + 'process-mining/#geschiktheid', baseURL).href);
    const section = page.locator('#geschiktheid');
    await expect(section.getByRole('heading', {level:2})).toBeInViewport();
    await expect(section.getByRole('listitem')).toHaveCount(3);
    await section.getByRole('link').click();
    await expect(page).toHaveURL(new URL(prefix === '/' ? '/diagnose/' : prefix + '#approach',baseURL).href);
  }
});

test('the Executive Journal offers the issue contents without the separate article section', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  const locales = [
    {prefix:'/', lang:'nl-BE', contents:'In dit nummer'},
    {prefix:'/fr/', lang:'fr-BE', contents:'Au sommaire', readerLanguage:'Les chapitres ci-dessous s’ouvrent dans l’édition néerlandaise.'},
    {prefix:'/en/', lang:'en-GB', contents:'In this issue', readerLanguage:'The chapters below open in the Dutch edition.'},
  ];
  for (const {prefix, lang, contents, readerLanguage} of locales) {
    await page.goto(new URL(prefix, baseURL).href);
    const perspectives = prefix === '/' ? '/inzichten/' : prefix + 'perspectives/';
    await (await visiblePrimaryNav(page)).locator('a[href="' + perspectives + '"]').click();
    await expect(page).toHaveURL(new URL(perspectives, baseURL).href);
    await page.locator('main .structure-card[href="' + prefix + 'executive-journal/"]').click();
    const journal = new URL(prefix + 'executive-journal/', baseURL);
    await expect(page).toHaveURL(journal.href);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('#articles, .ej-short-article, .sei-topics a[href="#articles"]')).toHaveCount(0);

    const contentsLink = prefix === '/' ? page.getByRole('navigation',{name:'Navigatie in het maandblad'}).locator('a[href="#inhoud"]') : page.locator('.sei-topics').getByRole('link', {name:contents, exact:true});
    await contentsLink.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(journal.href + '#inhoud');
    await expect(page.locator('#issue-contents')).toBeVisible();
    const chapters = page.locator('#inhoud h3 a');
    expect(await chapters.evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(
      [4, 11, 17, 24, 31].map(number => '/executive-journal/issue-2026-11.html#pagina-' + number));
    if (readerLanguage) {
      await expect(page.locator('#journal-edition-language')).toHaveText(readerLanguage);
      await expect(page.locator('#journal-edition-language')).toBeVisible();
      await expect(page.locator('.ej-cover-foot a')).toHaveAttribute('hreflang', 'nl-BE');
      for (const chapter of await chapters.all()) {
        await expect(chapter).toHaveAttribute('hreflang', 'nl-BE');
        await expect(chapter).toHaveAccessibleDescription(readerLanguage);
      }
    }
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  }
});

test('the Executive Journal opens all 33 pages without a reader account', async ({page, browser}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  const locales = [
    ['/', 'Terug naar Executive Journal', 'nl-BE'],
    ['/fr/', 'Retour à Executive Journal', 'fr-BE'],
    ['/en/', 'Back to Executive Journal', 'en-GB'],
  ];
  for (const [prefix, returnLabel, lang] of locales) {
    await page.goto(new URL(prefix + 'executive-journal/', baseURL).href);
    await expect(page.locator('main')).toContainText(/novemb(?:er|re) 2026/i);
    await expect(page.locator('[data-journal-access], [data-journal-dialog], [data-journal-reader]')).toHaveCount(0);
    const coverPhoto = page.locator(prefix === '/' ? '#cover img' : '.ej-cover-photo img');
    if (prefix === '/') await expect(coverPhoto).toHaveAttribute('src', /^\/img\/gemini\/journal_cover_/);
    else await expect(coverPhoto).toHaveAttribute('src', '/img/executive-journal-2026-11-01.webp');
    await expect.poll(() => coverPhoto.evaluate(photo => photo.naturalWidth)).toBeGreaterThan(0);
    if (prefix !== '/') await expect(page.locator('.ej-cover-foot a')).toHaveCount(1);
    const issueLink = page.locator((prefix === '/' ? '#cover' : '.ej-cover-foot') + ' a[href="/executive-journal/issue-2026-11.html#pagina-1"]');
    await expect(issueLink).toBeVisible();
    await issueLink.click();
    const exit = page.getByRole('link', {name:returnLabel});
    await expect(exit).toHaveAttribute('href', prefix + 'executive-journal/');
    if (prefix !== '/') await expect(exit).toHaveAttribute('lang', lang);
    await exit.click();
    await expect(page).toHaveURL(new URL(prefix + 'executive-journal/', baseURL).href);
  }
  await page.goto(new URL('/executive-journal/issue-2026-11.html#pagina-1', baseURL).href);
  await expect(page.locator('main article[id^="pagina-"]')).toHaveCount(33);
  const photos = page.locator('main img[src^="/img/executive-journal-2026-11-"]');
  const sourceList = await photos.evaluateAll(images => images.map(image => image.getAttribute('src')));
  expect(sourceList).toHaveLength(12);
  expect(new Set(sourceList).size).toBe(12);
  const previous = page.getByRole('button', {name:'Vorige pagina'});
  const next = page.getByRole('button', {name:'Volgende pagina'});
  const cover = page.locator('#pagina-1');
  await expect(cover).toBeVisible();
  await expect(cover.getByRole('img')).toHaveAttribute('alt', /Collega’s.*werkplanning/);
  await expect(previous).toBeDisabled();
  await expect(page.locator('#pagina-2')).toBeHidden();
  const returnLink = page.getByRole('link', {name:'Terug naar Executive Journal'});
  await expect(returnLink).toBeVisible();
  await expect(returnLink).toHaveAttribute('href', '/executive-journal/');
  if (page.viewportSize().width >= 940) {
    const [left, front, right] = await Promise.all([previous.boundingBox(), cover.boundingBox(), next.boundingBox()]);
    expect(left.x + left.width).toBeLessThanOrEqual(front.x + 1);
    expect(right.x).toBeGreaterThanOrEqual(front.x + front.width - 1);
  }
  await next.press('Enter');
  await expect(page).toHaveURL(new URL('/executive-journal/issue-2026-11.html#pagina-2', baseURL).href);
  await expect(page.locator('.reader-position')).toHaveText('2–3 / 33');
  await expect(next).toBeFocused();
  await expect(page.locator('#pagina-2')).toBeVisible();
  await expect(page.locator('#pagina-3')).toBeVisible();
  await expect(cover).toBeHidden();
  await expect(page.locator('#pagina-4')).toBeHidden();
  if (page.viewportSize().width >= 940) {
    const [left, right] = await Promise.all([page.locator('#pagina-2').boundingBox(), page.locator('#pagina-3').boundingBox()]);
    expect(right.x).toBeGreaterThan(left.x);
    expect(Math.abs(right.y - left.y)).toBeLessThan(2);
  }
  await previous.click();
  await expect(cover).toBeVisible();
  await page.getByRole('combobox', {name:'Ga naar'}).selectOption('3');
  await expect(page.locator('#pagina-3')).toBeVisible();
  await page.getByRole('link', {name: /Wat de procesdata vertellen/}).click();
  await expect(page.locator('#pagina-17')).toBeVisible();

  const photoPages = await photos.evaluateAll(images => images.map(image => image.closest('article').id));
  for (const id of photoPages) {
    await page.goto(new URL('/executive-journal/issue-2026-11.html#' + id, baseURL).href);
    const sheet = page.locator('#' + id);
    await sheet.scrollIntoViewIfNeeded();
    const image = sheet.locator('img');
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    await expect(image).toBeVisible();
  }
  await page.goto(new URL('/executive-journal/issue-2026-11.html#pagina-33', baseURL).href);
  await expect(page.locator('#pagina-33')).toBeVisible();
  await expect(next).toBeDisabled();
  await expect(page.locator('#pagina-32')).toBeHidden();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#pagina-32')).toBeVisible();
  await expect(page.locator('[data-reader-blank]')).toBeVisible();
  await expect(page.locator('#pagina-33')).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#pagina-33')).toBeVisible();
  await page.emulateMedia({media:'print'});
  await expect(page.locator('.reader-bar')).toBeHidden();
  await expect(previous).toBeHidden();
  await expect(next).toBeHidden();
  await expect(cover).toBeVisible();
  await expect(page.locator('#pagina-33')).toBeVisible();
  await page.emulateMedia({media:'screen'});
  await returnLink.click();
  await expect(page).toHaveURL(new URL('/executive-journal/', baseURL).href);

  const fallback = await browser.newContext({javaScriptEnabled: false, viewport: {width: 320, height: 720}});
  try {
    const reader = await fallback.newPage();
    await reader.goto(new URL('/executive-journal/issue-2026-11.html#pagina-33', baseURL).href);
    await expect(reader.getByRole('button', {name:'Volgende pagina'})).toHaveCount(0);
    await expect(reader.getByRole('link', {name:'Terug naar Executive Journal'})).toHaveAttribute('href', '/executive-journal/');
    await expect(reader.locator('#pagina-1')).toBeVisible();
    await expect(reader.locator('#pagina-33')).toBeVisible();
    await expect(reader.locator('#pagina-33 .copy p').first()).toHaveCSS('font-size', '16px');
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await fallback.close();
  }
});

async function observeJournalMotion(page, forceFallback = false) {
  await page.addInitScript(({forceFallback}) => {
    const trace = window.journalMotionTrace = [];
    const start = document.startViewTransition;
    if (forceFallback) {
      Object.defineProperty(document, 'startViewTransition', {value:undefined});
    } else if (typeof start === 'function') {
      document.startViewTransition = function (update) {
        const root = document.documentElement;
        const entry = {mode:root.dataset.readerTransition, scroll:scrollY};
        trace.push(entry);
        const transition = start.call(this, update);
        transition.ready.then(() => {
          const incoming = getComputedStyle(root, '::view-transition-new(reader-spread)');
          entry.name = incoming.animationName;
          entry.enter = incoming.getPropertyValue('--reader-enter-x').trim();
          entry.duration = parseFloat(incoming.animationDuration) * (incoming.animationDuration.endsWith('ms') ? 1 : 1000);
        }, () => {});
        transition.finished.then(() => { entry.finished = true; }, () => {});
        return transition;
      };
    }
    const animate = Element.prototype.animate;
    if (typeof animate === 'function') {
      Element.prototype.animate = function (...args) {
        const animation = animate.apply(this, args);
        if (this.id === 'journal-spread') {
          window.journalFallbackAnimation = animation;
          const frame = animation.effect.getKeyframes()[0];
          trace.push({duration:animation.effect.getTiming().duration, transform:frame.transform});
        }
        return animation;
      };
    }
  }, {forceFallback});
}

test('the Executive Journal animates only the reading area and keeps mobile spread navigation in place', async ({page}) => {
  await page.setViewportSize({width:390, height:844});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await observeJournalMotion(page);
  const issue = new URL('/executive-journal/issue-2026-11.html', baseURL).href;
  await page.goto(issue + '#pagina-3', {waitUntil:'domcontentloaded'});
  await expect(page.locator('#pagina-3')).toBeVisible();
  await page.locator('#pagina-3').scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  const startScroll = await page.evaluate(() => scrollY);
  const native = await page.evaluate(() => typeof document.startViewTransition === 'function' &&
    CSS.supports('selector(::view-transition-new(reader-spread))'));
  const trace = () => page.evaluate(() => window.journalMotionTrace);
  expect(await trace()).toEqual([]);

  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(issue + '#pagina-4');
  await expect(page.locator('#pagina-4')).toBeVisible();
  await expect(page.locator('#pagina-3')).toBeHidden();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  if (native) {
    await expect.poll(trace).toMatchObject([{mode:'next', scroll:startScroll, name:'reader-slide-in', enter:'16px', duration:200, finished:true}]);
  }

  await page.getByRole('button', {name:'Vorige pagina'}).click();
  await expect(page).toHaveURL(issue + '#pagina-2');
  await expect(page.locator('.reader-position')).toHaveText('2–3 / 33');
  if (native) {
    await expect.poll(trace).toMatchObject([{mode:'next'}, {mode:'previous', name:'reader-slide-in', enter:'-16px', duration:200, finished:true}]);
  }

  const chapter = page.getByRole('combobox', {name:'Ga naar'});
  await chapter.focus();
  await chapter.selectOption('4');
  await expect(page).toHaveURL(issue + '#pagina-4');
  await expect(page.locator('#pagina-4')).toBeVisible();
  await expect(chapter).toBeFocused();
  if (native) {
    await expect.poll(trace).toMatchObject([{mode:'next'}, {mode:'previous'},
      {mode:'chapter', name:'reader-fade-in', enter:'', duration:180, finished:true}]);
  }

  await chapter.selectOption('3');
  await expect(page).toHaveURL(issue + '#pagina-3');
  await expect(page.locator('#pagina-3')).toBeVisible();
  if (native) await expect.poll(async () => (await trace())[3]?.finished).toBe(true);
  await page.getByRole('link', {name:/Wat de procesdata vertellen/}).press('Enter');
  await expect(page).toHaveURL(issue + '#pagina-17');
  await expect(page.locator('#pagina-17 h1')).toBeFocused();
  if (native) await expect.poll(async () => (await trace())[4]).toMatchObject(
    {mode:'chapter', name:'reader-fade-in', enter:'', duration:180, finished:true});
  await expect(page.locator('.reader-turn')).toHaveCount(0);
});

test('the Executive Journal keeps the latest page and preserves history with reduced motion', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await observeJournalMotion(page);
  const issue = new URL('/executive-journal/issue-2026-11.html', baseURL).href;
  await page.goto(issue + '#pagina-2', {waitUntil:'domcontentloaded'});
  const next = page.getByRole('button', {name:'Volgende pagina'});
  await next.focus();
  await next.evaluate(button => {
    button.click();
    button.click();
  });
  await expect(page).toHaveURL(issue + '#pagina-6');
  await expect(page.locator('.reader-position')).toHaveText('6–7 / 33');
  await expect(next).toBeFocused();

  const traceSize = () => page.evaluate(() => window.journalMotionTrace.length);
  const turns = await traceSize();
  await page.goBack();
  await expect(page).toHaveURL(issue + '#pagina-4');
  await expect(page.locator('.reader-position')).toHaveText('4–5 / 33');
  await page.goBack();
  await expect(page).toHaveURL(issue + '#pagina-2');
  await expect(page.locator('.reader-position')).toHaveText('2–3 / 33');
  await page.goForward();
  await expect(page).toHaveURL(issue + '#pagina-4');
  await expect(page.locator('.reader-position')).toHaveText('4–5 / 33');

  expect(await traceSize()).toBe(turns);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('button', {name:'Vorige pagina'}).click();
  await expect(page).toHaveURL(issue + '#pagina-2');
  const contents = page.getByRole('link', {name:/Wat de procesdata vertellen/});
  await contents.press('Enter');
  await expect(page).toHaveURL(issue + '#pagina-17');
  await expect(page.locator('#pagina-17 h1')).toBeFocused();
  expect(await traceSize()).toBe(0);
});

test('the Executive Journal navigates without native View Transitions', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await observeJournalMotion(page, true);
  const issue = new URL('/executive-journal/issue-2026-11.html', baseURL).href;
  await page.goto(issue + '#pagina-1', {waitUntil:'domcontentloaded'});
  await page.getByRole('button', {name:'Volgende pagina'}).click();
  await expect(page).toHaveURL(issue + '#pagina-2');
  await expect(page.locator('.reader-position')).toHaveText('2–3 / 33');
  await expect(page.locator('.reader-turn')).toHaveCount(0);
  await expect(page.locator('article[id^="pagina-"]')).toHaveCount(33);
  if (await page.evaluate(() => typeof Element.prototype.animate === 'function')) {
    const [{duration, transform}] = await page.evaluate(() => window.journalMotionTrace);
    expect(duration).toBe(200);
    expect(transform).toBe('translateX(16px)');
    await page.evaluate(() => {
      const animation = window.journalFallbackAnimation;
      animation.pause();
      animation.currentTime = 20;
    });
    await page.emulateMedia({media:'print'});
    const spread = page.locator('#journal-spread');
    await expect(spread).toHaveCSS('opacity', '1');
    await expect(spread).toHaveCSS('transform', 'none');
  }
});

test('diagnosis links clear the header and intake confirms a stored request', async ({page}) => {
  for (const [prefix, service, label] of [
    ['', '/diensten/', 'Diagnose uitgelegd'],
    ['/fr', '/fr/services/', 'Le diagnostic'],
    ['/en', '/en/services/', 'Diagnosis guide'],
  ]) {
    await page.goto(baseURL + prefix + '/');
    await page.getByRole('link', {name:label, exact:true}).click();
    await expect(page).toHaveURL(baseURL + service + '#diagnose-start');
    await expect.poll(() => page.evaluate(() =>
      document.querySelector('#diagnose-start-title').getBoundingClientRect().top -
      document.querySelector('header').getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(0);
    await page.goto(baseURL + prefix + '/contact/');
    const endpoint = '**/rest/v1/rpc/submit_strategy_request';
    const requests = [];
    await page.route(endpoint, route => {
      requests.push(route.request().postDataJSON());
      return route.fulfill({json: requests.length > 1});
    });
    const form = page.locator('#strategy-request');
    await form.getByRole('textbox').first().fill('test@example.invalid');
    await form.getByRole('textbox').last().fill('Test strategic question');
    await form.getByRole('button').click();
    await expect(page.locator('#request-status')).toHaveText(await form.getAttribute('data-error'));
    await expect(form.getByRole('textbox').last()).toHaveValue('Test strategic question');
    await form.getByRole('button').click();
    await expect(page.locator('#request-status')).toHaveText(await form.getAttribute('data-success'));
    await expect(form).toBeHidden();
    expect(requests).toHaveLength(2);
    expect(requests[0]).toEqual(requests[1]);
    expect(requests[0].language).toBe(prefix.slice(1) || 'nl');
    await page.unroute(endpoint);
  }
});
