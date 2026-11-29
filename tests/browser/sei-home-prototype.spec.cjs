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
  for (const [width, stride] of [[390, 1], [1440, 2]]) {
    await page.setViewportSize({width, height:860});
    await page.goto(new URL('/executive-journal/', baseURL).href);
    await page.locator('[data-journal-open]').first().click();
    await page.keyboard.press('Escape');
    await page.locator('[data-journal-access] [data-journal-sample]').click();
    const reader = page.locator('[data-journal-reader]:visible');
    const pages = reader.locator('[data-journal-page]');
    const total = await pages.count();
    expect(total).toBeGreaterThanOrEqual(2);
    const previous = reader.locator('.ej-previous');
    const next = reader.locator('.ej-next');
    await expect(previous).toBeVisible();
    await expect(next).toBeVisible();
    await expect(previous).toBeDisabled();
    for (let start = 0; start < total; start += stride) {
      await expect(pages.nth(start)).toBeVisible();
      await expect(reader.locator('[data-journal-page]:visible')).toHaveCount(Math.min(stride, total - start));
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

test('signed-in readers receive the private edition only after verification', async ({page}) => {
  let validPassword = false;
  const calls = [];
  await page.route('https://*.supabase.co/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const headers = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'};
    if (request.method() === 'OPTIONS') return route.fulfill({status: 204, headers});
    calls.push(path);
    let status = 200;
    let json;
    if (path === '/auth/v1/token') {
      status = validPassword ? 200 : 400;
      json = validPassword ? {access_token: 'test-session', expires_in: 3600} : {error: 'invalid_grant'};
    } else if (path === '/auth/v1/user') {
      expect(request.headers().authorization).toBe('Bearer test-session');
      json = {id: 'journal-reader', email_confirmed_at: '2026-11-01', is_anonymous: false};
    } else if (path === '/storage/v1/object/authenticated/member-content/journal/2026-11/en.json') {
      expect(request.headers().authorization).toBe('Bearer test-session');
      json = [{title: 'Private test edition', paragraphs: ['Only served with a verified test session.']}];
    } else {
      throw Error('Unexpected access request ' + path);
    }
    return route.fulfill({status, headers, json});
  });

  await page.goto(new URL('/en/executive-journal/', baseURL).href);
  await page.locator('[data-journal-open]').first().click();
  await page.locator('dialog [data-journal-login]').click();
  const form = page.locator('[data-journal-form]');
  await form.locator('[name=email]').fill('reader@example.invalid');
  await form.locator('[name=password]').fill('incorrect-test-password');
  await form.locator('[type=submit]').click();
  await expect(page.locator('[data-journal-feedback]')).toContainText(/sign-in failed/i);
  expect(calls).toEqual(['/auth/v1/token']);
  await expect(page.locator('[data-journal-reader]')).toBeHidden();
  validPassword = true;
  await form.locator('[name=password]').fill('test-password-valid');
  await form.locator('[type=submit]').click();
  await expect(page.locator('[data-journal-reader]')).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Private test edition'})).toBeVisible();
  expect(calls.slice(1)).toEqual(['/auth/v1/token', '/auth/v1/user',
    '/storage/v1/object/authenticated/member-content/journal/2026-11/en.json']);
});

test('registration awaiting confirmation keeps the full edition closed', async ({page}) => {
  const calls = [];
  await page.route('https://*.supabase.co/**', async route => {
    const request = route.request();
    const headers = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS'};
    if (request.method() === 'OPTIONS') return route.fulfill({status:204, headers});
    const endpoint = new URL(request.url());
    calls.push(endpoint.pathname);
    expect(endpoint.pathname).toBe('/auth/v1/signup');
    expect(endpoint.searchParams.get('redirect_to')).toBe(new URL('/en/executive-journal/', baseURL).href);
    return route.fulfill({status:200, headers, json:{id:'reader-awaiting-confirmation'}});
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
    await page.goto(new URL('/executive-journal/', baseURL).href);
    const excerpt = page.locator('#journal-excerpt');
    await expect(excerpt.getByRole('heading')).toBeVisible();
    await expect(excerpt.locator('p').first()).toContainText(/\S/);
  } finally {
    await context.close();
  }
});
