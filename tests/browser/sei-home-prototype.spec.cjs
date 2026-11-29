const { test, expect } = require('playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { createServer } = require('../../scripts/server.cjs');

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

test('SEI homepage reveals evidence by keyboard in all three languages', async ({page}) => {
  const locales = [
    ['NL Nederlands', 'nl-BE', '/', 'Bekijk wat we onderzoeken', 'Bronnen'],
    ['FR Français', 'fr-BE', '/fr/', 'Voir ce que nous examinons', 'Sources'],
    ['EN English', 'en-GB', '/en/', 'See what we examine', 'Evidence'],
  ];
  await page.goto(new URL(locales[0][2], baseURL).href);
  for (const [language, docLang, url, label, evidence] of locales) {
    if (language !== 'NL Nederlands') {
      await page.getByRole('combobox').selectOption(url);
    }
    await expect(page).toHaveURL(new URL(url, baseURL).href);
    await expect(page.locator('html')).toHaveAttribute('lang', docLang);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://grow-faster.be' + url);
    await expect(page.locator('meta[name=robots]')).toHaveCount(0);
    await expect(page.getByRole('heading', {level: 1})).toHaveCount(1);
    const disclosure = page.locator('summary').filter({hasText: label});
    const sources = page.locator('.layers strong').filter({hasText: evidence});
    await expect(sources).toBeHidden();
    await disclosure.focus();
    await page.keyboard.press('Enter');
    await expect(sources).toBeVisible();
    await disclosure.click();
    await expect(sources).toBeHidden();
    for (const link of await page.locator('main .action').all()) {
      await expect(link).toHaveAttribute('href', url === '/' ? '/contact/' : /^mailto:info@grow-faster\.be\?subject=/);
    }
    const font = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].some(face => face.family === 'Hanken Grotesk' && face.status === 'loaded');
    });
    expect(font).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth + 1));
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

test('every published page offers six working primary destinations', async ({page}) => {
  for (const route of ['/', '/framework/', '/diagnose/', '/over-grow-faster/', '/faq/', '/contact/', '/fr/', '/fr/framework/', '/en/', '/en/framework/', '/process-mining/', '/fr/process-mining/', '/en/process-mining/', '/executive-journal/', '/en/executive-journal/', '/fr/executive-journal/', '/uitvoering-resultaat/', '/fr/uitvoering-resultaat/', '/en/uitvoering-resultaat/']) {
    await page.goto(new URL(route, baseURL).href);
    const links = page.locator('.sections a');
    const labels = {
      nl: ['Home', 'SEI-framework', 'Strategische diagnose', 'Process mining', 'Uitvoering & resultaat', 'Executive Journal'],
      fr: ['Accueil', 'Cadre SEI', 'Diagnostic stratégique', 'Process mining', 'Exécution et résultats', 'Executive Journal'],
      en: ['Home', 'SEI framework', 'Strategic diagnosis', 'Process mining', 'Execution and results', 'Executive Journal'],
    };
    await expect(links).toHaveText(labels[route.split('/')[1]] || labels.nl);
    for (const href of await links.evaluateAll(nodes => nodes.map(node => node.href))) {
      const target = new URL(href);
      const response = await page.request.get(new URL(target.pathname, baseURL).href);
      expect(response.ok()).toBeTruthy();
      if (target.hash) expect(await response.text()).toContain('id="' + target.hash.slice(1) + '"');
    }
  }
});

test('compact menu returns keyboard focus on Escape and moves to the selected section', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto(new URL('/en/', baseURL).href);
  const toggle = page.locator('.menu-toggle');
  await toggle.click();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(page.locator('#site-menu')).toBeHidden();
  await toggle.click();
  await page.locator('.sections a[href="#approach"]').click();
  await expect(page.locator('#approach')).toBeFocused();
});

test('Dutch leadership journey reaches the diagnosis, questions and email contact', async ({page}) => {
  await page.goto(baseURL);
  await page.locator('.hero a[href="/framework/"]').click();
  await page.locator('.route-next a[href="/diagnose/"]').click();
  await expect(page.locator('h1')).toHaveText('Welke keuze kunt u na de diagnose maken?');
  await page.getByRole('link', {name:'Lees de veelgestelde vragen'}).click();
  const question = page.getByText('Wat kost een diagnose en hoe lang duurt ze?', {exact:true});
  await question.focus();
  await page.keyboard.press('Enter');
  await expect(question.locator('..')).toHaveAttribute('open', '');
  await page.getByRole('link', {name:'Stel uw vraag', exact:true}).click();
  await expect(page.locator('main a[href^="mailto:"]')).toHaveAttribute('href', /^mailto:info@grow-faster\.be\?subject=/);
});

test('the compact language selector sits to the left of the closed mobile menu', async ({page}) => {
  for (const width of [320,390]) {
    await page.setViewportSize({width,height:844});
    await page.goto(new URL('/framework/', baseURL).href);
    const toggle = page.locator('.menu-toggle');
    const choices = page.getByRole('combobox');
    await expect(toggle).toHaveAttribute('aria-expanded','false');
    const languages = await choices.boundingBox();
    const hamburger = await toggle.boundingBox();
    expect(languages.x + languages.width).toBeLessThanOrEqual(hamburger.x + 1);
    expect(Math.abs(languages.y + languages.height/2 - hamburger.y - hamburger.height/2)).toBeLessThan(2);
    expect(languages.width).toBeLessThan(64);
    await choices.selectOption('/fr/framework/');
    await expect(page).toHaveURL(new URL('/fr/framework/',baseURL).href);
  }
});

test('mobile menu shows six full-width rows and a close icon', async ({page}) => {
  for (const width of [320,390]) {
    await page.setViewportSize({width,height:844});
    await page.goto(baseURL);
    const toggle = page.locator('.menu-toggle');
    await toggle.click();
    await expect(toggle.locator('span')).toBeVisible();
    const rows = await page.locator('.sections a').evaluateAll(links =>
      links.map(link => link.getBoundingClientRect().toJSON()));
    expect(rows).toHaveLength(6);
    rows.forEach((row,i) => {
      expect(row.x).toBe(rows[0].x);
      expect(row.width).toBe(rows[0].width);
      expect(row.height).toBeGreaterThanOrEqual(44);
      if (i) expect(row.y).toBeGreaterThanOrEqual(rows[i-1].bottom);
    });
    await toggle.click();
    await expect(page.locator('#site-menu')).toBeHidden();
  }
});

test('language links reach the translated framework without JavaScript', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false, viewport:{width:320,height:720}});
  try {
    const page = await context.newPage();
    await page.goto(new URL('/framework/', baseURL).href);
    await expect(page.locator('select.locales')).toBeHidden();
    await page.locator('nav.locales a[hreflang="fr-BE"]').click();
    await expect(page).toHaveURL(new URL('/fr/framework/',baseURL).href);
  } finally {
    await context.close();
  }
});

test('process mining keeps its context across languages and displays distinct photographs', async ({page}) => {
  await page.goto(new URL('/process-mining/',baseURL).href);
  const sources = new Set();
  for (const route of ['/process-mining/','/fr/process-mining/','/en/process-mining/']) {
    if (new URL(page.url()).pathname !== route) await page.getByRole('combobox').selectOption(route);
    await expect(page).toHaveURL(new URL(route,baseURL).href);
    await expect(page.locator('.sections [aria-current="page"]')).toHaveText('Process mining');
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

test('process mining is reachable from techniques and the framework in each language', async ({page}) => {
  for (const [home, language] of [['/', 'nl-BE'], ['/fr/', 'fr-BE'], ['/en/', 'en-GB']]) {
    const destination = home + 'process-mining/';
    await page.goto(new URL(home, baseURL).href);
    const diagramsUrl = destination + '#procesbeeld';
    const technique = page.locator('#techniques details').filter({has: page.locator('a[href="' + diagramsUrl + '"]')});
    await technique.locator('summary').click();
    await technique.getByRole('link').click();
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
    await expect(main.locator('a.action').last()).toHaveAttribute('href',
      home === '/' ? '/contact/' : /^mailto:info@grow-faster\.be\?subject=.+/);
    await main.locator('a[href="' + home + 'framework/"]').click();
    await page.locator('article a[href="' + destination + '"]').click();
    await expect(page).toHaveURL(new URL(destination, baseURL).href);
  }
});

test('Home is the first destination and the hero photo covers the header', async ({page}) => {
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:844});
    for (const prefix of ['/','/fr/','/en/']) {
      await page.goto(new URL(prefix+'framework/',baseURL).href);
      const menu = page.locator('.menu-toggle');
      if (await menu.isVisible()) await menu.click();
      const home = page.locator('.sections a').first();
      await expect(home).toHaveText(prefix === '/fr/' ? 'Accueil' : 'Home');
      await home.click();
      await expect(page).toHaveURL(new URL(prefix,baseURL).href);
      await expect(home).toHaveAttribute('aria-current','page');
      const layers = await page.evaluate(() => {
        const header = document.querySelector('.top');
        const hero = document.querySelector('.hero');
        return [header.offsetTop, hero.offsetTop, getComputedStyle(header).backgroundColor, getComputedStyle(hero).backgroundImage];
      });
      expect(layers.slice(0,3)).toEqual([0,0,'rgba(0, 0, 0, 0)']);
      expect(layers[3]).toContain('boardroom.webp');
    }
  }
});

test('the navigation stays at the top while the page scrolls', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:800});
    for (const path of ['/','/framework/','/process-mining/']) {
      await page.goto(new URL(path,baseURL).href);
      const header = page.locator('.top');
      await expect(header).toBeInViewport();
      await page.evaluate(() => window.scrollTo(0,innerHeight));
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
      await expect(header).toBeInViewport();
      expect(Math.abs((await header.boundingBox()).y)).toBeLessThan(1);
      if (width === 390) {
        await page.locator('.menu-toggle').click();
        await expect(page.locator('.sections a').last()).toBeInViewport();
        await page.locator('.menu-toggle').click();
      }
      await page.evaluate(() => window.scrollTo(0,0));
      await expect(header).toBeInViewport();
    }
  }
});


test('execution and results opens from the menu and has three distinct photographs per language', async ({page}) => {
  for (const home of ['/', '/fr/', '/en/']) {
    await page.goto(new URL(home, baseURL).href);
    const toggle = page.locator('.menu-toggle');
    if (await toggle.isVisible()) await toggle.click();
    const route = home + 'uitvoering-resultaat/';
    await page.locator('.sections a[href="' + route + '"]').click();
    await expect(page).toHaveURL(new URL(route, baseURL).href);
    await expect(page.locator('.sections [aria-current="page"]')).toHaveAttribute('href', route);
    const photos = page.locator('main img');
    await expect(photos).toHaveCount(3);
    const sources = new Set();
    for (const photo of await photos.all()) {
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      sources.add(await photo.getAttribute('src'));
    }
    expect(sources.size).toBe(3);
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

test('the Executive Journal identifies the issue and its monthly publication', async ({page}) => {
  for (const prefix of ['/','/fr/','/en/']) {
    await page.goto(new URL(prefix + 'executive-journal/',baseURL).href);
    await expect(page.locator('main')).toContainText(/novemb(?:er|re) 2026/i);
    const sources = await page.locator('main img').evaluateAll(images =>
      images.map(image => image.getAttribute('src')).filter(Boolean));
    expect(new Set(sources).size).toBeGreaterThanOrEqual(3);
    await expect(page.locator('main [data-journal-open]').first()).toBeVisible();
    await expect(page.locator('[data-journal-reader] [data-journal-page]')).toHaveCount(7);
    await expect(page.locator('#editorial .ej-editorial-title')).toBeVisible();
    const contents = page.locator('#inhoud .ej-toc');
    expect(await contents.locator('[data-ej-chapter-start]').evaluateAll(items =>
      items.map(item => Number(item.dataset.ejChapterStart)))).toEqual([4, 11, 17, 24, 31]);
    const ranges = await contents.locator('.ej-range').allTextContents();
    expect(ranges.map(range => range.match(/\d+/g)?.map(Number))).toEqual(
      [[4, 10], [11, 16], [17, 23], [24, 30], [31, 33]]);
    const graph = await page.locator('script[type="application/ld+json"]').evaluate(el => JSON.parse(el.textContent)['@graph']);
    const issue = graph.find(node => node['@type'] === 'PublicationIssue');
    const magazine = graph.find(node => node['@type'] === 'Periodical');
    expect(magazine.name).toBe('Executive Journal');
    expect(issue.isPartOf['@id']).toBe(magazine['@id']);
    expect(graph.find(node => node['@type'] === 'Article').isPartOf['@id']).toBe(issue['@id']);
  }
});

test('a cover opens the access dialog and dismissal displays the reading options', async ({page}) => {
  for (const prefix of ['/', '/fr/', '/en/']) {
    await page.goto(new URL(prefix + 'executive-journal/', baseURL).href);
    const cover = page.locator('[data-journal-open]').first();
    const dialog = page.locator('dialog[data-journal-dialog]');
    const options = page.locator('[data-journal-access]');
    await expect(dialog).toBeHidden();
    await cover.focus();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName(/\S/);
    if (prefix === '/fr/') {
      await dialog.locator('[data-journal-close]').click();
    } else {
      await page.keyboard.press('Escape');
    }
    await expect(dialog).toBeHidden();
    await expect(options).toBeVisible();
    await expect(options.locator('[data-journal-sample]')).toBeVisible();
  }
});

test('the Journal topic row links to the cover and contents in every language', async ({page}) => {
  for (const prefix of ['/', '/fr/', '/en/']) {
    await page.goto(new URL(prefix + 'executive-journal/', baseURL).href);
    const topics = page.locator('nav.sei-topics');
    await expect(topics).toBeVisible();
    await expect(topics).toHaveAccessibleName(/\S/);
    for (const section of ['inhoud', 'cover']) {
      const link = topics.locator('a[href$="#' + section + '"]');
      await link.click();
      await expect(page.locator('#' + section)).toBeInViewport();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      await page.evaluate(() => innerWidth + 1));
  }
});

test('sample pages turn in both directions on mobile and in desktop spreads', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const [width, stride] of [[390, 1], [1440, 2]]) {
    await page.setViewportSize({width, height:860});
    await page.goto(new URL('/executive-journal/', baseURL).href);
    await page.locator('[data-journal-open]').first().click();
    await page.keyboard.press('Escape');
    await page.locator('[data-journal-access] [data-journal-sample]').click();
    const reader = page.locator('[data-journal-reader]:visible');
    const pages = reader.locator('[data-journal-page]');
    const total = await pages.count();
    expect(total).toBe(7);
    await expect(reader.locator('[data-journal-chapter]')).toBeHidden();
    const previous = reader.locator('.ej-previous');
    const next = reader.locator('.ej-next');
    await expect(previous).toBeVisible();
    await expect(next).toBeVisible();
    await expect(previous).toBeDisabled();
    await expect(pages.nth(0)).toHaveAttribute('data-kind','cover');
    await expect(pages.nth(1)).toHaveAttribute('data-kind','intro');
    await expect(pages.nth(2)).toHaveAttribute('data-kind','contents');
    let reference = null;
    for (let start = 0; start < total; start += stride) {
      await expect(pages.nth(start)).toBeVisible();
      await expect(reader.locator('[data-journal-page]:visible')).toHaveCount(Math.min(stride, total - start));
      const sizes = await reader.locator('[data-journal-page]:visible').evaluateAll(sheets => sheets.map(sheet => {
        const {width, height} = sheet.getBoundingClientRect();
        const folioTop = sheet.querySelector('.ej-folio').getBoundingClientRect().top;
        const inkBottom = Math.max(...Array.from(sheet.children)
          .filter(child => !child.classList.contains('ej-folio'))
          .map(child => child.getBoundingClientRect().bottom));
        return {width, height, footerClearance:folioTop - inkBottom};
      }));
      for (const size of sizes) {
        expect(Math.abs(size.height - size.width * 297 / 210)).toBeLessThan(2);
        expect(size.footerClearance).toBeGreaterThanOrEqual(-1);
        reference ||= size;
        expect(Math.abs(size.height - reference.height)).toBeLessThan(2);
        expect(Math.abs(size.width - reference.width)).toBeLessThan(2);
      }
      if (start + stride < total) await next.click();
    }
    await expect(next).toBeDisabled();
    for (let start = Math.floor((total - 1) / stride) * stride; start > 0; start -= stride) {
      await previous.focus();
      await page.keyboard.press('ArrowLeft');
      await expect(pages.nth(start - stride)).toBeVisible();
    }
    await expect(previous).toBeDisabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
  }
});

test('printed contents jumps inside the sample and requests access to a members chapter', async ({page}) => {
  await page.setViewportSize({width:390, height:844});
  await page.goto(new URL('/executive-journal/', baseURL).href);
  await page.locator('[data-journal-sample]:visible').first().click();
  const reader = page.locator('[data-journal-reader]:visible');
  const next = reader.locator('.ej-next');
  await next.click();
  await next.click();
  const contents = reader.locator('[data-kind="contents"]');
  await expect(contents).toBeVisible();
  await contents.locator('[data-ej-jump="4"]').click();
  await expect(reader.locator('[data-journal-page]').nth(3)).toBeVisible();
  await reader.locator('.ej-previous').click();
  await contents.locator('[data-ej-jump="31"]').click();
  await expect(page.locator('[data-journal-dialog]')).toBeVisible();
  await expect(page.locator('[data-journal-reader] [data-journal-page]')).toHaveCount(7);
});

async function journalAuthForm(page, mode = 'login') {
  await page.goto(new URL('/en/executive-journal/', baseURL).href);
  await page.locator('[data-journal-open]').first().click();
  await page.locator('dialog [data-journal-' + mode + ']').click();
  return page.locator('[data-journal-form]');
}

function journalToken(aal) {
  const claim = Buffer.from(JSON.stringify({aal, exp: Math.floor(Date.now() / 1000) + 3600})).toString('base64url');
  return 'eyJhbGciOiJIUzI1NiJ9.' + claim + '.test-signature';
}

const journalProviders = {external:{google:true, linkedin_oidc:true}};

test.beforeEach(async ({page}) => {
  await page.route('https://*.supabase.co/auth/v1/settings', route =>
    route.fulfill({headers:{'Access-Control-Allow-Origin':'*', 'Access-Control-Allow-Headers':'*'},
      json:journalProviders}));
});

async function interceptJournalApi(page, reply, {handleSettings = false} = {}) {
  await page.route('https://*.supabase.co/**', async route => {
    const request = route.request();
    const headers = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS'};
    if (request.method() === 'OPTIONS') return route.fulfill({status:204, headers});
    const url = new URL(request.url());
    if (url.pathname === '/auth/v1/settings' && !handleSettings) return route.fallback();
    const result = await reply(url, request);
    return route.fulfill({status:200, headers, ...result});
  });
}

test('readers must complete a second factor before the full edition is requested', async ({page}) => {
  const firstFactor = journalToken('aal1');
  const secondFactor = journalToken('aal2');
  const factorId = '37d463b2-ba89-4f9e-8bef-71e9c60c7efd';
  let privateReads = 0;
  let rejectedCodes = 0;
  await interceptJournalApi(page, (url, request) => {
    const path = url.pathname;
    if (path === '/auth/v1/token') {
      if (request.postDataJSON().password === 'incorrect-test-password')
        return {status:400, json:{error:'invalid_grant'}};
      return {json:{access_token:firstFactor, expires_in:3600}};
    }
    if (path === '/auth/v1/user') {
      return {json:{id:'test-reader', email_confirmed_at:'2026-11-01', is_anonymous:false,
        factors:[{id:factorId, factor_type:'totp', status:'verified'}]}};
    }
    if (path === '/auth/v1/factors/' + factorId + '/challenge') {
      expect(request.headers().authorization).toBe('Bearer ' + firstFactor);
      return {json:{id:'challenge-id'}};
    }
    if (path === '/auth/v1/factors/' + factorId + '/verify') {
      if (request.postDataJSON().code !== '123456') {
        rejectedCodes++;
        return {status:422, json:{error:'invalid code'}};
      }
      return {json:{access_token:secondFactor, expires_in:3600}};
    }
    expect(path).toBe('/rest/v1/journal_editions');
    expect(request.headers().authorization).toBe('Bearer ' + secondFactor);
    expect(url.searchParams.get('locale')).toBe('eq.en');
    expect(url.searchParams.get('issue')).toBe('eq.2026-11');
    privateReads++;
    const pages = Array.from({length:33}, (_, i) => ({title:'Private test page ' + (i + 1),
      paragraphs:['Test content for page ' + (i + 1) + '.']}));
    return {json:[{pages}]};
  });

  const form = await journalAuthForm(page);
  await form.locator('[name=email]').fill('reader@example.invalid');
  await form.locator('[name=password]').fill('incorrect-test-password');
  await form.locator('[type=submit]').click();
  await expect(page.locator('[data-journal-feedback]')).toContainText(/sign.in failed/i);
  await form.locator('[name=password]').fill('test-password-valid');
  await form.locator('[type=submit]').click();
  const code = page.locator('input[name=code]');
  await expect(code).toBeVisible();
  await code.fill('000000');
  await code.press('Enter');
  await expect.poll(() => rejectedCodes).toBe(1);
  await expect(page.locator('[data-journal-reader]')).toBeHidden();
  expect(privateReads).toBe(0);
  await code.fill('123456');
  await code.press('Enter');
  await expect(page.locator('[data-journal-reader]:visible [data-journal-page]')).toHaveCount(33);
  await expect(page.getByRole('heading', {name:'Private test page 1', exact:true})).toBeVisible();
  const chapters = page.locator('[data-journal-reader]:visible select[data-journal-chapter]');
  await expect(chapters).toBeVisible();
  await expect(chapters.locator('option')).toHaveCount(5);
  await chapters.selectOption({index:4});
  await expect(page.getByRole('heading', {name:'Private test page 31', exact:true})).toBeVisible();
  expect(privateReads).toBe(1);
});

test('login and registration expose a reversible password toggle and both social providers', async ({page}) => {
  for (const mode of ['login', 'register']) {
    const form = await journalAuthForm(page, mode);
    const input = form.locator('[name=password]');
    const toggle = page.locator('[data-journal-toggle-password]:visible');
    await input.fill('test-only-private-value');
    await expect(input).toHaveAttribute('type','password');
    await toggle.click();
    await expect(input).toHaveAttribute('type','text');
    await toggle.click();
    await expect(input).toHaveAttribute('type','password');
    await expect(input).toHaveValue('test-only-private-value');
    for (const provider of ['google', 'linkedin_oidc'])
      await expect(page.locator('[data-journal-provider="' + provider + '"]:visible')).toHaveCount(1);
    await expect(page.locator('[data-journal-forgot]:visible')).toHaveCount(1);
  }
});

test('password recovery requests a scoped email without opening the private edition', async ({page}) => {
  let recovery;
  await interceptJournalApi(page, (url, request) => {
    expect(url.pathname).toBe('/auth/v1/recover');
    recovery = request.postDataJSON();
    expect(url.searchParams.get('redirect_to')).toContain('/en/executive-journal/');
    return {json:{}};
  });
  await journalAuthForm(page);
  await page.locator('[data-journal-forgot]:visible').click();
  const email = page.locator('input[type=email]:visible');
  await email.fill('reader@example.invalid');
  await email.press('Enter');
  await expect.poll(() => recovery?.email).toBe('reader@example.invalid');
  expect(recovery.code_challenge).toBeTruthy();
  await expect(page.locator('[data-journal-reader]')).toBeHidden();
});

test('registration awaiting confirmation keeps the full edition closed', async ({page}) => {
  const calls = [];
  await interceptJournalApi(page, endpoint => {
    calls.push(endpoint.pathname);
    expect(endpoint.pathname).toBe('/auth/v1/signup');
    expect(endpoint.searchParams.get('redirect_to')).toBe(new URL('/en/executive-journal/', baseURL).href);
    return {json:{id:'reader-awaiting-confirmation'}};
  });
  await page.goto(new URL('/en/executive-journal/', baseURL).href);
  await page.locator('[data-journal-open]').first().click();
  await page.locator('dialog [data-journal-register]').click();
  const form = page.locator('[data-journal-form]');
  await form.locator('[name=email]').fill('reader@example.invalid');
  await form.locator('[name=password]').fill('long-test-password');
  await form.locator('[type=submit]').click();
  await expect(page.locator('[data-journal-feedback]')).toContainText(/check your inbox/i);
  await expect(page.locator('[data-journal-reader]')).toBeHidden();
  expect(calls).toEqual(['/auth/v1/signup']);
});

test('the issue contains a readable excerpt with JavaScript disabled', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false, viewport:{width:390, height:844}});
  try {
    const page = await context.newPage();
    for (const prefix of ['/', '/fr/', '/en/']) {
      await page.goto(new URL(prefix + 'executive-journal/', baseURL).href);
      const excerpt = page.locator('#journal-excerpt');
      await expect(excerpt.getByRole('heading', {level:2})).toBeVisible();
      await expect(excerpt.locator('article')).toHaveCount(7);
      await expect(excerpt.locator('article').last()).toBeVisible();
      const headings = await excerpt.locator('article h3').allTextContents();
      expect(headings).toEqual(await page.locator('[data-journal-reader] [data-journal-page] h2').allTextContents());
    }
  } finally {
    await context.close();
  }
});

test('social sign-in uses the selected provider with a verifier-bound return to the journal', async ({page}) => {
  let authorize;
  await page.route('https://*.supabase.co/auth/v1/settings', route =>
    route.fulfill({headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'},
      json:{external:{google:true, linkedin_oidc:true}}}));
  await page.route('https://*.supabase.co/auth/v1/authorize**', async route => {
    authorize = new URL(route.request().url());
    await route.fulfill({contentType:'text/html', body:'<title>Identity provider test</title>'});
  });
  for (const provider of ['google','linkedin_oidc']) {
    authorize = null;
    await journalAuthForm(page);
    await page.locator('[data-journal-provider="' + provider + '"]:visible').click();
    await expect.poll(() => authorize?.searchParams.get('provider')).toBe(provider);
    expect(authorize.searchParams.get('code_challenge_method')?.toLowerCase()).toBe('s256');
    expect(authorize.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const callback = new URL(authorize.searchParams.get('redirect_to'));
    expect(callback.origin + callback.pathname).toBe(new URL('/en/executive-journal/', baseURL).href);
  }
});

test('a new reader enrolls an authenticator before reading and an incomplete issue stays closed', async ({page}) => {
  const calls = [];
  await interceptJournalApi(page, (url, request) => {
    const path = url.pathname;
    calls.push(path);
    if (path === '/auth/v1/token') return {json:{access_token:journalToken('aal1'), expires_in:3600}};
    if (path === '/auth/v1/user') return {json:{id:'new-reader', email_confirmed_at:'2026-11-02', factors:[]}};
    if (path === '/auth/v1/factors') {
      expect(request.postDataJSON().factor_type).toBe('totp');
      return {json:{id:'new-factor',totp:{secret:'SAMPLESETUPKEY234'}}};
    }
    if (path.endsWith('/challenge')) return {json:{id:'new-challenge'}};
    if (path.endsWith('/verify')) return {json:{access_token:journalToken('aal2'),expires_in:3600}};
    expect(path).toBe('/rest/v1/journal_editions');
    return {json:[{pages:Array.from({length:29},()=>({title:'Incomplete issue', paragraphs:['Fixture.']}))}]};
  });
  const form = await journalAuthForm(page);
  await form.locator('[name=email]').fill('new@example.invalid');
  await form.locator('[name=password]').fill('some-test-password');
  await form.locator('[type=submit]').click();
  await expect(page.locator('[data-journal-secret]')).toContainText('SAMPLESETUPKEY234');
  expect(calls).not.toContain('/rest/v1/journal_editions');
  await form.locator('[name=code]').fill('123456');
  await form.locator('[type=submit]').click();
  await expect(page.locator('[data-journal-feedback]')).toContainText(/full issue is currently unavailable/i);
  await expect(page.locator('[data-journal-reader]')).toBeHidden();
});

test('a recovery link changes the password and requires the reader to sign in again', async ({page}) => {
  const url = new URL('/en/executive-journal/', baseURL);
  let savedPassword;
  await interceptJournalApi(page, (endpoint, req) => {
    if (endpoint.pathname === '/auth/v1/recover') return {json:{}};
    if (endpoint.pathname === '/auth/v1/token') {
      expect(endpoint.searchParams.get('grant_type')).toBe('pkce');
      expect(req.postDataJSON().code_verifier).toMatch(/^[\w-]{64}$/);
      return {json:{access_token:journalToken('aal1'), expires_in:3600}};
    }
    if (endpoint.pathname === '/auth/v1/user' && req.method() === 'GET')
      return {json:{id:'reader',email_confirmed_at:'2026-11-01',factors:[]}};
    if (endpoint.pathname === '/auth/v1/user' && req.method() === 'PUT') {
      savedPassword = req.postDataJSON().password;
      return {json:{id:'reader'}};
    }
    expect(endpoint.pathname).toBe('/auth/v1/logout');
    return {json:{}};
  });
  await journalAuthForm(page);
  await page.locator('[data-journal-forgot]').click();
  await page.locator('input[type=email]:visible').fill('reader@example.invalid');
  await page.locator('[data-journal-form] [type=submit]').click();
  await expect(page.locator('[data-journal-feedback]')).toContainText(/reset link/i);
  url.searchParams.set('code','test-email-code');
  await page.goto(url.href);
  const change = page.locator('[data-journal-form]');
  await expect(change.getByRole('heading')).toContainText(/set a new password/i);
  const input = change.locator('[name=password]');
  await input.fill('new-test-password!');
  await change.locator('[data-journal-toggle-password]').click();
  await expect(input).toHaveAttribute('type','text');
  await change.locator('[type=submit]').click();
  await expect(page.locator('[data-journal-feedback]')).toContainText(/sign in again/i);
  expect(savedPassword).toBe('new-test-password!');
  await expect(page.locator('[data-journal-reader]')).toBeHidden();
});

test('Journal recovery opens directly and both sign-in marks load in the cover dialog', async ({page}) => {
  await page.goto(new URL('/executive-journal/?account=recover', baseURL).href);
  await expect(page.locator('[data-journal-form] input[type=email]')).toBeVisible();
  await expect(page.getByRole('button', {name:'Herstellink aanvragen'})).toBeVisible();
  await page.goto(new URL('/executive-journal/', baseURL).href);
  await page.locator('[data-journal-open]').first().click();
  for (const name of ['Google','LinkedIn']) {
    const button = page.getByRole('button', {name:'Aanmelden met ' + name, exact:true});
    await expect(button).toBeVisible();
    await expect.poll(() => button.locator('img[alt=""]').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test('unavailable social providers are labelled before click and email sign-in can proceed to MFA', async ({page}) => {
  const calls = [];
  await interceptJournalApi(page, (url, request) => {
    calls.push(url.pathname);
    if (url.pathname === '/auth/v1/settings') return {json:{external:{google:false, linkedin_oidc:false}}};
    if (url.pathname === '/auth/v1/token') {
      if (request.postDataJSON().password === 'mistyped-password') {
        return {status:400, json:{code:'invalid_credentials', error_code:'invalid_credentials'}};
      }
      return {json:{access_token:journalToken('aal1'), expires_in:3600}};
    }
    expect(url.pathname).toBe('/auth/v1/user');
    return {json:{id:'fixture-reader', email_confirmed_at:'2026-11-01',
      factors:[{id:'fixture-factor', factor_type:'totp', status:'verified'}]}};
  }, {handleSettings:true});
  await page.goto(new URL('/en/executive-journal/', baseURL).href);
  await page.locator('[data-journal-open]').first().click();
  const dialog = page.locator('dialog');
  for (const name of ['Google', 'LinkedIn']) {
    const provider = dialog.getByRole('button', {name:new RegExp(name)});
    await expect(provider).toBeDisabled();
    await expect(provider).toHaveAccessibleName(/unavailable/i);
  }
  await expect(dialog).toBeVisible();
  await dialog.locator('[data-journal-login]').click();

  const form = page.locator('[data-journal-form]');
  await expect(form.getByRole('button', {name:/LinkedIn/})).toBeDisabled();
  expect(calls.filter(path => path === '/auth/v1/settings')).toHaveLength(1);
  const providerStatus = form.locator('[data-journal-provider-feedback]');
  const emailStatus = page.locator('[data-journal-feedback]');
  await expect(providerStatus).toBeEmpty();
  await expect(emailStatus).toBeEmpty();
  await form.locator('[name=email]').fill('reader@example.invalid');
  await expect(providerStatus).toBeEmpty();
  const password = form.locator('[name=password]');
  await password.fill('mistyped-password');
  const toggle = form.locator('[data-journal-toggle-password]');
  await expect(toggle).toHaveAttribute('aria-controls', await password.getAttribute('id'));
  await toggle.press('Space');
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(password).toHaveAttribute('type','text');
  await toggle.press('Space');
  await expect(password).toHaveAttribute('type','password');
  await password.press('Enter');
  await expect(emailStatus).toContainText(/sign.in failed/i);
  await expect(providerStatus).toBeEmpty();
  await password.fill('valid-test-password');
  await password.press('Enter');
  await expect(form.locator('[name=code]')).toBeVisible();
  await expect(page.locator('[data-journal-reader]')).toBeHidden();
  expect(calls.filter(path => path === '/auth/v1/token')).toHaveLength(2);
});

test('late provider settings cannot override email sign-in after the reader starts typing', async ({page}) => {
  let respond;
  const pendingSettings = new Promise(resolve => { respond = resolve; });
  let requested = false;
  await interceptJournalApi(page, (url) => {
    if (url.pathname === '/auth/v1/settings') {
      requested = true;
      return pendingSettings;
    }
    expect(url.pathname).toBe('/auth/v1/token');
    return {status:400, json:{code:'invalid_credentials', error_code:'invalid_credentials'}};
  }, {handleSettings:true});
  const form = await journalAuthForm(page);
  await form.getByRole('button', {name:/Google/}).click();
  await expect.poll(() => requested).toBe(true);
  await form.locator('[name=email]').fill('reader@example.invalid');
  respond({json:{external:{google:false}}});
  // A cancelled fetch can emit its terminal event before the settings route resumes.
  await form.locator('[name=password]').fill('mistyped-password');
  await form.locator('[type=submit]').click();
  await expect(page.locator('[data-journal-feedback]')).toContainText(/sign.in failed/i);
  await expect(form.locator('[data-journal-provider-feedback]')).toBeEmpty();
});

test('email login distinguishes rate limits, confirmation and a second-factor service failure', async ({page}) => {
  const failures = [
    {status:429, code:'over_request_rate_limit', message:/too many requests/i},
    {status:400, code:'email_not_confirmed', message:/confirm your email/i},
    {status:503, code:'temporary_service_error', message:/sign.in service is unavailable/i}
  ];
  let scenario;
  await interceptJournalApi(page, url => {
    if (url.pathname === '/auth/v1/token') return scenario
      ? {status:scenario.status, json:{error_code:scenario.code}}
      : {json:{access_token:journalToken('aal1'), expires_in:3600}};
    if (url.pathname === '/auth/v1/user') return {json:{id:'test-reader', email_confirmed_at:'2026-11-01', factors:[]}};
    expect(url.pathname).toBe('/auth/v1/factors');
    return {status:403, json:{error_code:'mfa_totp_enroll_not_enabled'}};
  });
  const form = await journalAuthForm(page);
  await form.locator('[name=email]').fill('reader@example.invalid');
  const password = form.locator('[name=password]');
  const feedback = page.locator('[data-journal-feedback]');
  for (scenario of failures) {
    await password.fill('test-password');
    await password.press('Enter');
    await expect(feedback).toContainText(scenario.message);
  }
  scenario = null;
  await password.fill('test-password');
  await password.press('Enter');
  await expect(feedback).toContainText(/two.step verification could not start/i);
  await expect(page.locator('[data-journal-reader]')).toBeHidden();
});

test('readers can switch account tasks without retyping their email or carrying a password', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  for (const prefix of ['/', '/en/', '/fr/']) {
    await page.goto(new URL(prefix + 'executive-journal/', baseURL).href);
    await page.locator('[data-journal-open]').first().click();
    await page.locator('dialog [data-journal-login]').click();
    const form = page.locator('[data-journal-form]');
    const email = form.locator('[name=email]');
    const password = form.locator('[name=password]');
    const switchTask = form.locator('[data-journal-switch]');
    await expect(email).toHaveAttribute('autocomplete', 'username');
    await email.fill('reader@example.invalid');
    await password.fill('fixture-password-for-test');
    await form.locator('[data-journal-toggle-password]').click();
    await switchTask.press('Enter');
    await expect(email).toHaveValue('reader@example.invalid');
    await expect(password).toHaveAttribute('autocomplete', 'new-password');
    await expect(password).toHaveValue('');
    await expect(password).toHaveAttribute('type', 'password');
    await switchTask.click();
    await expect(password).toHaveAttribute('autocomplete', 'current-password');
    await form.locator('[data-journal-forgot]').click();
    await expect(email).toHaveAttribute('autocomplete', 'email');
    await expect(email).toHaveValue('reader@example.invalid');
    await expect(password).toHaveCount(0);
    await switchTask.click();
    await expect(email).toHaveValue('reader@example.invalid');
    await expect(password).toHaveValue('');
    await expect(page.locator('[data-journal-reader]')).toBeHidden();
  }
});

test('a failed provider preflight can be retried without leaving the cover dialog', async ({page}) => {
  let settingsCalls = 0;
  await page.route('https://*.supabase.co/auth/v1/settings', route => {
    const headers = {'Access-Control-Allow-Origin':'*', 'Access-Control-Allow-Headers':'*'};
    if (route.request().method() === 'OPTIONS') return route.fulfill({status:204, headers});
    settingsCalls++;
    return route.fulfill({status:settingsCalls === 1 ? 503 : 200, headers,
      json:settingsCalls === 1 ? {error:'temporary_service_error'} : journalProviders});
  });
  await page.route('https://*.supabase.co/auth/v1/authorize**', route =>
    route.fulfill({contentType:'text/html', body:'<title>Identity provider fixture</title>'}));
  await page.goto(new URL('/en/executive-journal/', baseURL).href);
  const firstResponse = page.waitForResponse(response =>
    response.url().endsWith('/auth/v1/settings') && response.status() === 503);
  await page.locator('[data-journal-open]').first().click();
  await firstResponse;
  const provider = page.locator('dialog').getByRole('button', {name:/Google/});
  await expect(provider).toBeEnabled();
  await provider.click();
  await expect(page).toHaveTitle('Identity provider fixture');
  expect(settingsCalls).toBe(2);
});
