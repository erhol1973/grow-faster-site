const { test, expect } = require('playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { createServer } = require('../../scripts/server.cjs');
const { verifySeiHomepage } = require('../../scripts/verify-production.cjs');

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

async function chooseLanguage(page, route) {
  const picker = page.locator('.language-picker');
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
  for (const route of ['/', '/framework/', '/diagnose/', '/over-grow-faster/', '/faq/', '/contact/', '/fr/', '/fr/framework/', '/en/', '/en/framework/', '/process-mining/', '/fr/process-mining/', '/en/process-mining/', '/executive-journal/', '/en/executive-journal/', '/fr/executive-journal/', '/uitvoering-resultaat/', '/fr/uitvoering-resultaat/', '/en/uitvoering-resultaat/', '/uitdagingen/', '/fr/defis/', '/en/challenges/', '/blog/', '/fr/blog/', '/en/blog/']) {
    await page.goto(new URL(route, baseURL).href);
    const links = page.locator('.sections a');
    const labels = {
      nl: ['Home', 'Aanpak', 'Uitdagingen', 'Uitvoering & resultaat', 'Executive Journal', 'Blog'],
      fr: ['Accueil', 'Approche', 'Défis', 'Exécution et résultats', 'Executive Journal', 'Blog'],
      en: ['Home', 'Approach', 'Challenges', 'Execution and results', 'Executive Journal', 'Blog'],
    };
    await expect(links).toHaveText(labels[route.split('/')[1]] || labels.nl);
    const choices = page.locator('.language-picker summary');
    await expect(page.locator('.language-options a')).toHaveText(['België - NL','Belgique - FR','Belgium - EN']);
    const languageColors = await choices.evaluate(choice => ({
      ink: getComputedStyle(choice).color,
      background: getComputedStyle(choice.closest('header')).backgroundColor,
    }));
    const darkHeader = ['rgb(11, 37, 69)', 'rgb(16, 46, 80)'].includes(languageColors.background);
    expect(languageColors.ink).toBe(darkHeader ? 'rgb(255, 255, 255)' : 'rgb(11, 37, 69)');
    for (const href of await links.evaluateAll(nodes => nodes.map(node => node.href))) {
      const target = new URL(href);
      const response = await page.request.get(new URL(target.pathname, baseURL).href);
      expect(response.ok()).toBeTruthy();
      if (target.hash) expect(await response.text()).toContain('id="' + target.hash.slice(1) + '"');
    }
  }
});

test('Blog opens three separate localized articles and keeps Journal anchors usable', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const prefix of ['/', '/fr/', '/en/']) {
    const journal = await page.request.get(new URL(prefix + 'executive-journal/', baseURL).href);
    expect(journal.ok()).toBeTruthy();
    const journalArticles = [...(await journal.text()).matchAll(/<div class="ej-article-text">([\s\S]*?)<\/div>/g)]
      .map(match => match[1].replace(/\s+/g, ' ').trim());
    expect(journalArticles).toHaveLength(3);
    await page.goto(new URL(prefix, baseURL).href);
    const toggle = page.locator('.menu-toggle');
    if (await toggle.isVisible()) await toggle.click();
    await page.locator('.sections').getByRole('link', {name:'Blog', exact:true}).click();
    const overview = new URL(prefix + 'blog/', baseURL);
    await expect(page).toHaveURL(overview.href);
    const cards = page.locator('.blog-card');
    await expect(cards).toHaveCount(3);
    for (let index = 0; index < 3; index++) {
      const card = cards.nth(index);
      const title = await card.locator('h2').innerText();
      const readingTime = await card.locator('.blog-time').innerText();
      const destination = new URL(await card.getAttribute('href'), baseURL);
      await card.click();
      await expect(page).toHaveURL(destination.href);
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page.locator('.blog-article .blog-time')).toHaveText(readingTime);
      const body = await page.locator('.blog-body').innerHTML();
      expect(body.replace(/\s+/g, ' ').trim()).toBe(journalArticles[index]);
      await expect(page.locator('.blog-related a')).toHaveCount(2);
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

test('the approach guides leaders from a target to a tested decision in all three languages', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  const locales = [
    ['/', 'Aanpak', 'Onze werkwijze', 'Wat u krijgt', 'Praktijkvoorbeeld'],
    ['/fr/', 'Approche', 'Notre démarche', 'Ce que vous obtenez', 'Exemple pratique'],
    ['/en/', 'Approach', 'How we work', 'What you get', 'Worked example'],
  ];
  for (const [prefix, label, steps, output, example] of locales) {
    await page.goto(new URL(prefix,baseURL).href);
    const toggle = page.locator('.menu-toggle');
    if (await toggle.isVisible()) await toggle.click();
    await page.locator('.sections').getByRole('link',{name:label,exact:true}).click();
    const route = new URL(prefix + 'framework/',baseURL).href;
    await expect(page).toHaveURL(route);
    await expect(page.locator('.sections [aria-current="page"]')).toHaveText(label);
    await expect(page.locator('main h1')).toHaveCount(1);
    for (const [anchor, name] of [['dimensions',steps],['evidence',output],['voorbeeldanalyse',example]]) {
      const topic = page.locator('.sei-topics').getByRole('link',{name,exact:true});
      await topic.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      const section = page.locator('#' + anchor);
      await expect(section).toBeFocused();
      await expect(section.getByRole('heading',{level:2})).toBeInViewport();
    }
    const methods = page.locator('.sei-topics');
    const diagnosis = prefix === '/' ? '/diagnose/' : prefix + '#approach';
    await expect(methods.locator('a[href="' + diagnosis + '"]')).toHaveCount(1);
    await expect(methods.getByRole('link',{name:'Process mining',exact:true})).toHaveAttribute('href',prefix + 'process-mining/');
    await expect(page.locator('.approach-steps > li')).toHaveCount(3);
    const suffix = prefix === '/' ? '' : '-' + prefix.split('/')[1];
    const image = '/img/grow-faster-operating-model' + suffix + '.webp';
    const model = page.locator('#dimensions .approach-model');
    await expect(model.locator('img')).toHaveAttribute('src', image);
    await expect(model.locator('img')).toHaveAttribute('alt', /Grow Faster/);
    await expect(model.locator('a')).toHaveAttribute('href', image);
    expect((await page.request.get(new URL(image, baseURL).href)).ok()).toBeTruthy();
    await expect(page.locator('#contact a.action')).toHaveAttribute('href',/^mailto:info@grow-faster\.be\?subject=/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  }
});

test('the language selector sits alongside the logo above the mobile menu', async ({page}) => {
  for (const width of [320,390]) {
    await page.setViewportSize({width,height:844});
    await page.goto(new URL('/framework/', baseURL).href);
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

test('mobile menu shows six inset rows, the active page and a close icon', async ({page}) => {
  for (const width of [320,390]) {
    await page.setViewportSize({width,height:844});
    for (const route of ['/','/fr/framework/','/en/executive-journal/']) {
      await page.goto(new URL(route, baseURL).href);
      const toggle = page.locator('.menu-toggle');
      await toggle.click();
      await expect(toggle.locator('span')).toBeVisible();
      const panel = page.locator('#site-menu .sections');
      const active = panel.locator('[aria-current="page"]');
      await expect(active).toHaveCount(1);
      await expect(active).toHaveCSS('box-shadow', /inset/);
      const bounds = await panel.boundingBox();
      const rows = await panel.locator('a').evaluateAll(links =>
        links.map(link => link.getBoundingClientRect().toJSON()));
      expect(rows).toHaveLength(6);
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

test('portfolio challenges open from the main menu in all three languages', async ({page}) => {
  await page.setViewportSize({width:320,height:740});
  for (const [home, route] of [['/', '/uitdagingen/'], ['/fr/', '/fr/defis/'], ['/en/', '/en/challenges/']]) {
    await page.goto(new URL(home,baseURL).href);
    await page.locator('.menu-toggle').click();
    await page.locator('.sections a[href="' + route + '"]').click();
    await expect(page).toHaveURL(new URL(route,baseURL).href);
    await expect(page.locator('main > .challenge')).toHaveCount(9);
    const sections = page.locator('main > .challenge:not(#silent-killers, #dynamic-capabilities)');
    for (const section of await sections.all()) await expect(section.locator('dl dt')).toHaveCount(3);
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
  for (const route of ['/process-mining/','/fr/process-mining/','/en/process-mining/']) {
    if (new URL(page.url()).pathname !== route) await chooseLanguage(page, route);
    await expect(page).toHaveURL(new URL(route,baseURL).href);
    const parent = route.replace('process-mining/','framework/');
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

test('Home is the first destination and shows an untinted hero photo', async ({page}) => {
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

test('the Executive Journal links to three short articles in each language', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  const locales = [
    {prefix:'/', lang:'nl-BE', label:'Artikelen', back:'Naar het artikeloverzicht'},
    {prefix:'/fr/', lang:'fr-BE', label:'Articles', back:'Retour au sommaire des articles'},
    {prefix:'/en/', lang:'en-GB', label:'Articles', back:'Back to the article list'},
  ];
  for (const {prefix, lang, label, back} of locales) {
    await page.goto(new URL(prefix, baseURL).href);
    const toggle = page.locator('.menu-toggle');
    if (await toggle.isVisible()) await toggle.click();
    await page.locator('#site-menu').getByRole('link', {name:'Executive Journal', exact:true}).click();
    const journal = new URL(prefix + 'executive-journal/', baseURL);
    await expect(page).toHaveURL(journal.href);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    const topic = page.locator('.sei-topics').getByRole('link', {name:label, exact:true});
    await topic.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(journal.href + '#articles');
    const articles = page.locator('#articles');
    await expect(articles.getByRole('heading', {name:label, level:2})).toBeInViewport();
    const index = articles.locator('.ej-article-index a');
    await expect(index).toHaveCount(3);
    await expect(articles.getByRole('article')).toHaveCount(3);
    for (const link of await index.all()) {
      const href = await link.getAttribute('href');
      const title = await link.innerText();
      await link.click();
      await expect(page).toHaveURL(journal.href + href);
      const article = articles.locator(href);
      await expect(article.getByRole('heading', {name:title, level:3})).toBeInViewport();
      const words = (await article.locator('.ej-article-text').innerText()).match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu);
      const titleWords = title.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu);
      const seconds = Math.ceil((words.length + titleWords.length) / 12.5) * 5;
      expect(seconds).toBeLessThanOrEqual(100);
      await expect(article.locator('.ej-read-time')).toContainText(String(seconds));
      await article.getByRole('link', {name:back, exact:true}).click();
      await expect(page).toHaveURL(journal.href + '#articles');
    }
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  }
});

test('the Executive Journal opens all 33 pages without a reader account', async ({page, browser}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  for (const prefix of ['/', '/fr/', '/en/']) {
    await page.goto(new URL(prefix + 'executive-journal/', baseURL).href);
    await expect(page.locator('main')).toContainText(/novemb(?:er|re) 2026/i);
    await expect(page.locator('[data-journal-access], [data-journal-dialog], [data-journal-reader]')).toHaveCount(0);
    const coverPhoto = page.locator('.ej-cover-photo img');
    await expect(coverPhoto).toHaveAttribute('src', '/img/executive-journal-2026-11-01.webp');
    await expect.poll(() => coverPhoto.evaluate(photo => photo.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator('.ej-cover-foot a')).toHaveCount(1);
    const issueLink = page.locator('.ej-cover-foot a[href="/executive-journal/issue-2026-11.html#pagina-1"]');
    await expect(issueLink).toBeVisible();
    await issueLink.click();
    const exit = page.getByRole('link', {name:'Terug naar Grow Faster'});
    await expect(exit).toHaveAttribute('href', prefix);
    await exit.click();
    await expect(page).toHaveURL(new URL(prefix, baseURL).href);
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
  const returnLink = page.getByRole('link', {name:'Terug naar Grow Faster'});
  await expect(returnLink).toBeVisible();
  await expect(returnLink).toHaveAttribute('href', '/');
  if (page.viewportSize().width >= 940) {
    const [left, front, right] = await Promise.all([previous.boundingBox(), cover.boundingBox(), next.boundingBox()]);
    expect(left.x + left.width).toBeLessThanOrEqual(front.x + 1);
    expect(right.x).toBeGreaterThanOrEqual(front.x + front.width - 1);
  }
  const turn = await next.evaluate(button => {
    const animate = Element.prototype.animate;
    let leafAnimation;
    // WebKit can leave a new animation pending until the next rendering frame.
    Element.prototype.animate = function (...args) {
      const animation = animate.apply(this, args);
      if (this.matches('.reader-turn-leaf')) leafAnimation = animation;
      return animation;
    };
    try {
      button.click();
    } finally {
      Element.prototype.animate = animate;
    }
    return {
      faces: document.querySelectorAll('.reader-turn-leaf .reader-turn-face').length,
      transforms: leafAnimation?.effect.getKeyframes().map(frame => frame.transform),
      duration: leafAnimation?.effect.getTiming().duration,
    };
  });
  expect(turn.faces).toBe(2);
  expect(turn.transforms).toHaveLength(2);
  expect(turn.transforms[1]).toContain('rotateY(-180deg)');
  expect(turn.duration).toBeGreaterThan(0);
  await expect(page.locator('.reader-turn')).toHaveCount(0);
  await page.emulateMedia({reducedMotion:'reduce'});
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
    const image = page.locator('#' + id + ' img');
    await expect(image).toBeVisible();
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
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
  await returnLink.click();
  await expect(page).toHaveURL(new URL('/', baseURL).href);

  const fallback = await browser.newContext({javaScriptEnabled: false, viewport: {width: 320, height: 720}});
  try {
    const reader = await fallback.newPage();
    await reader.goto(new URL('/executive-journal/issue-2026-11.html#pagina-33', baseURL).href);
    await expect(reader.getByRole('button', {name:'Volgende pagina'})).toHaveCount(0);
    await expect(reader.getByRole('link', {name:'Terug naar Grow Faster'})).toHaveAttribute('href', '/');
    await expect(reader.locator('#pagina-1')).toBeVisible();
    await expect(reader.locator('#pagina-33')).toBeVisible();
    await expect(reader.locator('#pagina-33 .copy p').first()).toHaveCSS('font-size', '16px');
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await fallback.close();
  }
});

