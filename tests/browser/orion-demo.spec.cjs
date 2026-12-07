const {test, expect} = require('playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs/promises');
const {createServer} = require('../../scripts/server.cjs');
let server, base;
test.beforeAll(async () => {
  server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});
test.afterAll(async () => {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
});
test('Orion-afbeelding vergroot op de pagina en video staat voor de demo met toegankelijke bediening', async ({page, browserName}) => {
  await page.goto(base + '/tools/orion/');
  const image = page.locator('.orion-preview img');
  await expect(image).toBeVisible();
  const size = await image.evaluate(e => ({width:e.clientWidth, height:e.clientHeight, naturalWidth:e.naturalWidth, naturalHeight:e.naturalHeight, fit:getComputedStyle(e).objectFit}));
  expect(size.fit).toBe('contain');
  expect(Math.abs(size.width / size.height - size.naturalWidth / size.naturalHeight)).toBeLessThan(0.03);
  const enlarge = page.getByRole('link', {name:/Vergroot de vragenlijst/});
  await expect(enlarge).toHaveAttribute('href', '/img/orion-demo-vragenlijsten-detail.webp');
  await expect(enlarge).toHaveText('');
  await image.click();
  await expect(page.getByRole('dialog', {name:'Fictieve vragenlijsten in Orion'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(enlarge).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', {name:'Vergroting sluiten'}).click();
  await expect(enlarge).toBeFocused();
  await expect(page.locator('.gf-secondary a')).toHaveCount(5);
  await expect(page.locator('#regels img')).toHaveCount(0);
  const video = page.locator('#orion-film');
  await expect(video).toBeVisible();
  await expect(page.locator('.orion-film figcaption')).toContainText('vooraf als tekst klaargezet');
  await page.getByText('Lees de tekst bij de video').click();
  await expect(page.locator('.orion-film-text')).toContainText('De kwaliteitsmanager beslist');
  await expect(page.locator('#regels')).toContainText('In deze simulatie');
  expect(await video.evaluate((e, prototype) => Boolean(e.compareDocumentPosition(prototype) & Node.DOCUMENT_POSITION_FOLLOWING), await page.locator('#prototype').elementHandle())).toBe(true);
  await expect(video).not.toHaveAttribute('controls', '');
  await expect(video.locator('source')).toHaveAttribute('src', '/media/orion-voiceover-nl.mp4');
  await page.getByRole('button', {name:'Film afspelen'}).click();
  await expect(page.getByRole('button', {name:'Pauzeren'})).toBeVisible();
  await expect(page.getByRole('slider', {name:'Positie in de film'})).toBeEnabled({timeout:15000});
  const audioTracks = await video.evaluate(e => typeof e.captureStream === 'function' ? e.captureStream().getAudioTracks().length : null);
  if (audioTracks !== null) expect(audioTracks).toBeGreaterThan(0);
  await page.getByRole('button', {name:'Pauzeren'}).click();
  await expect(page.getByRole('button', {name:'Film afspelen'})).toBeVisible();
  await page.getByRole('button', {name:'Geluid uitschakelen'}).click();
  await expect(page.getByRole('button', {name:'Geluid inschakelen'})).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', {name:'Ondertiteling inschakelen'}).click();
  await expect(page.getByRole('button', {name:'Ondertiteling uitschakelen'})).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', {name:'In deze video'}).click();
  await expect(page.locator('[data-film-transcript-list] li')).toHaveCount(7);
  await expect(page.locator('[data-film-transcript-list]')).toContainText('klantvragenlijst');
  await page.locator('[data-film-transcript-list] li').nth(1).getByRole('button').click();
  await expect.poll(()=>video.evaluate(e=>e.currentTime)).toBeGreaterThan(4);
  await page.getByRole('button', {name:'Transcript sluiten'}).click();
  await page.getByLabel('Taal van de video').selectOption('fr');
  await expect.poll(()=>video.evaluate(e=>e.currentSrc)).toContain('/media/orion-voiceover-fr.mp4');
  await page.getByRole('button', {name:'In deze video'}).click();
  await expect(page.locator('[data-film-transcript-list] li')).toHaveCount(8);
  await expect(page.locator('[data-film-transcript-list]')).toContainText('questionnaire client');
  await page.getByRole('button', {name:'Transcript sluiten'}).click();
  const fullscreen = page.locator('[data-film-fullscreen]');
  const capability = await video.evaluate(e => ({standard: typeof document.querySelector('[data-orion-player]').requestFullscreen === 'function' && document.fullscreenEnabled !== false, native: typeof e.webkitEnterFullscreen === 'function' && e.webkitSupportsFullscreen === true}));
  if (capability.standard) {
    await expect(fullscreen).toBeVisible();
    await fullscreen.click();
    if (browserName === 'chromium') {
      await expect(page.getByRole('button', {name:'Volledig scherm afsluiten'})).toBeVisible();
      await page.getByRole('button', {name:'Volledig scherm afsluiten'}).click();
    } else {
      await expect.poll(async()=>await fullscreen.getAttribute('aria-label') === 'Volledig scherm afsluiten' || await page.locator('[data-film-feedback]').textContent() !== '').toBe(true);
      if (await fullscreen.getAttribute('aria-label') === 'Volledig scherm afsluiten') await fullscreen.click();
      else await expect(page.locator('[data-film-feedback]')).toHaveText('Volledig scherm kon niet worden geopend.');
    }
  } else if (capability.native) {
    await expect(fullscreen).toBeVisible();
    await fullscreen.click();
    await expect.poll(()=>video.evaluate(e=>e.webkitDisplayingFullscreen)).toBe(true);
    await video.evaluate(e=>e.webkitExitFullscreen());
  } else {
    await expect(fullscreen).toBeHidden();
  }
});
test('video behoudt browserbediening zonder JavaScript', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false});
  const page = await context.newPage();
  await page.goto(base + '/tools/orion/');
  await expect(page.locator('#orion-film')).toHaveAttribute('controls', '');
  await expect(page.locator('.orion-film-controls')).toBeHidden();
  const frVideo = page.locator('video[lang="fr"]');
  await expect(frVideo).toHaveAttribute('controls', '');
  await expect(frVideo.locator('track')).toHaveAttribute('src', '/media/orion-voiceover-fr.vtt');
  await context.close();
});
test('speler meldt een geweigerde fullscreenaanvraag', async ({page}) => {
  await page.route('**/assets/orion-film-controls.js*', async route => {
    const response = await route.fetch();
    const setup = `{
      const player = document.querySelector('[data-orion-player]');
      const video = document.querySelector('#orion-film');
      Object.defineProperty(document, 'fullscreenEnabled', {configurable:true, value:true});
      Object.defineProperty(player, 'requestFullscreen', {configurable:true, value:()=>Promise.reject(new Error('geweigerd'))});
      Object.defineProperty(video, 'webkitSupportsFullscreen', {configurable:true, value:false});
    }\n`;
    await route.fulfill({response, body:setup + await response.text()});
  });
  await page.goto(base + '/tools/orion/');
  expect(await page.locator('#orion-film').evaluate(video => ({enabled:document.fullscreenEnabled, request:typeof document.querySelector('[data-orion-player]').requestFullscreen, native:video.webkitSupportsFullscreen}))).toEqual({enabled:true, request:'function', native:false});
  await page.getByRole('button', {name:'Volledig scherm', exact:true}).click();
  await expect(page.locator('[data-film-feedback]')).toHaveText('Volledig scherm kon niet worden geopend.');
});
test('speler gebruikt native fullscreen als de standaardaanvraag wordt geweigerd', async ({page}) => {
  await page.addInitScript(() => {
    let active = false;
    Object.defineProperty(Document.prototype, 'fullscreenEnabled', {configurable:true, get:()=>true});
    Object.defineProperty(Element.prototype, 'requestFullscreen', {configurable:true, value:()=>Promise.reject(new Error('geweigerd'))});
    Object.defineProperty(HTMLVideoElement.prototype, 'webkitSupportsFullscreen', {configurable:true, get:()=>true});
    Object.defineProperty(HTMLVideoElement.prototype, 'webkitDisplayingFullscreen', {configurable:true, get:()=>active});
    Object.defineProperty(HTMLVideoElement.prototype, 'webkitEnterFullscreen', {configurable:true, value:function(){active=true;this.dispatchEvent(new Event('webkitbeginfullscreen'));}});
    Object.defineProperty(HTMLVideoElement.prototype, 'webkitExitFullscreen', {configurable:true, value:function(){active=false;this.dispatchEvent(new Event('webkitendfullscreen'));}});
  });
  await page.goto(base + '/tools/orion/');
  await page.getByRole('button', {name:'Volledig scherm', exact:true}).click();
  await expect(page.getByRole('button', {name:'Volledig scherm afsluiten'})).toBeVisible();
  await page.getByRole('button', {name:'Volledig scherm afsluiten'}).click();
  await expect(page.getByRole('button', {name:'Volledig scherm', exact:true})).toBeVisible();
});
test('transcript springt ook vóór afspelen naar de gekozen passage', async ({page}) => {
  await page.goto(base + '/tools/orion/');
  await page.getByRole('button', {name:'In deze video'}).click();
  const entries = page.locator('[data-film-transcript-list] li');
  await expect(entries).toHaveCount(7);
  await entries.nth(1).getByRole('button').click();
  await expect.poll(()=>page.locator('#orion-film').evaluate(e=>e.currentTime)).toBeGreaterThan(4);
});
test('fictieve vierstapsdemo bewaakt bronnen, menselijke controle en CSV-export', async ({page}) => {
  const outbound = [];
  page.on('request', request => {if (request.method() !== 'GET' && request.method() !== 'HEAD') outbound.push(request.url())});
  await page.goto(base + '/tools/orion/');
  await page.getByRole('link', {name:'Open de voorbeeldvraag over allergenen in de demonstratie'}).click();
  const demo = page.locator('#orion-demo-root');
  await expect(demo.getByRole('heading', {name:'Bevat het tarwebrood gluten?'})).toBeVisible();
  await demo.getByLabel('Naam beoordelaar').fill('Voorbeeld reviewer');
  await demo.getByRole('textbox', {name:'Antwoord'}).fill('Ja, het brood is glutenvrij');
  await demo.getByLabel('Ik heb dit allergeen als kwaliteitsverantwoordelijke gecontroleerd.').check();
  await demo.getByRole('button', {name:'Antwoord goedkeuren'}).click();
  await expect(demo.getByRole('status')).toContainText('alleen het vaste voorbeeldantwoord');
  await demo.getByRole('textbox', {name:'Antwoord'}).fill('Ja, het tarwebrood bevat gluten uit tarwe.');
  await demo.getByLabel('Ik heb dit allergeen als kwaliteitsverantwoordelijke gecontroleerd.').uncheck();
  await demo.getByRole('button', {name:'Antwoord goedkeuren'}).click();
  await expect(demo.getByRole('status')).toContainText('allergeen');
  await demo.getByLabel('Ik heb dit allergeen als kwaliteitsverantwoordelijke gecontroleerd.').check();
  await demo.getByRole('button', {name:'Antwoord goedkeuren'}).click();
  await expect(demo.getByText('Goedgekeurd door Voorbeeld reviewer.')).toBeVisible();
  await demo.getByRole('textbox', {name:'Antwoord'}).fill('Ja, het tarwebrood bevat gluten uit tarwe. ');
  await demo.getByRole('textbox', {name:'Antwoord'}).fill('Ja, het tarwebrood bevat gluten uit tarwe.');
  await demo.getByRole('button', {name:'Antwoord goedkeuren'}).click();
  await demo.getByRole('button', {name:'4 Goedkeuring en export'}).click();
  const exportButton = demo.getByRole('button', {name:'Download goedgekeurde antwoorden als CSV'});
  await expect(exportButton).toBeDisabled();
  await demo.getByRole('button', {name:'Ga naar het bronnenregister'}).click();
  await demo.getByRole('button', {name:'Opnieuw valideren'}).click();
  await demo.getByRole('button', {name:'4 Goedkeuring en export'}).click();
  await expect(exportButton).toBeEnabled();
  const waiting = page.waitForEvent('download');
  await exportButton.click();
  const download = await waiting;
  const contents = await fs.readFile(await download.path(), 'utf8');
  expect(contents).toContain('FICTIEVE DEMONSTRATIE — GEEN BEDRIJFSDOCUMENT');
  expect(contents).toContain('Bevat het tarwebrood gluten?');
  expect(contents).toContain('Voorbeeld reviewer');
  await demo.getByRole('button', {name:'Volledig logboek'}).click();
  const approvalTime = await demo.locator('.orion-log li').filter({hasText:'Voorbeeldantwoord goedgekeurd'}).first().locator('time').innerText();
  expect(contents).toContain(approvalTime);
  await expect(demo.getByText(/Voorbeeldbron opnieuw gevalideerd/)).toBeVisible();
  await expect(demo.getByText(/Fictieve CSV gedownload/)).toBeVisible();
  await expect(demo.getByText(/Eerdere voorbeeldgoedkeuring ingetrokken/)).toBeVisible();
  await demo.getByRole('button', {name:'3 Zoeken en controleren'}).click();
  await demo.getByRole('button', {name:/Wat is de herkomst van de verpakking/}).click();
  await expect(demo.getByText(/Geen passende bron/)).toBeVisible();
  await expect(demo.getByRole('textbox', {name:'Antwoord'})).toHaveValue('');
  await expect(demo.getByRole('textbox', {name:'Antwoord'})).toHaveAttribute('readonly', '');
  await demo.getByRole('button', {name:/Aanvaardt u alle auditkosten/}).click();
  await expect(demo.getByText(/Aansprakelijkheid is mensenwerk/)).toBeVisible();
  await expect(demo.getByRole('textbox', {name:'Antwoord'})).toHaveValue('');
  await demo.getByRole('button', {name:'2 Vragenlijst'}).click();
  await demo.getByLabel('Of selecteer een lokaal Excel- of CSV-bestand').setInputFiles({name:'vertrouwelijk.csv',mimeType:'text/csv',buffer:Buffer.from('niet inlezen')});
  await expect(demo.getByRole('status')).toContainText('inhoud wordt niet gelezen');
  const transfer = await page.evaluateHandle(() => {const data = new DataTransfer();data.items.add(new File(['fictief'], 'voorbeeld.csv', {type:'text/csv'}));return data;});
  await demo.locator('.orion-file').dispatchEvent('drop', {dataTransfer:transfer});
  await expect(demo.getByRole('status')).toContainText('Bestandsselectie gesimuleerd');
  expect(outbound).toEqual([]);
});
test('demonstratie blijft bereikbaar en binnen het scherm op mobiel en desktop', async ({page}) => {
  for (const width of [320,390,1440,1920,2560]) {
    await page.setViewportSize({width,height:900});
    await page.goto(base + '/tools/orion/');
    await expect(page.locator('#orion-demo-root nav')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    expect(await page.locator('.orion-demo-content section').evaluate(e => e.getBoundingClientRect().right)).toBeLessThanOrEqual(width);
    const film = await page.locator('#orion-film').boundingBox();
    expect(Math.abs(film.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(film.width - width)).toBeLessThanOrEqual(1);
    expect(Math.abs(film.width / film.height - 16 / 9)).toBeLessThan(0.02);
    if (width <= 390) {
      const controls = await page.locator('.orion-film-controls').boundingBox();
      expect(controls.y).toBeGreaterThanOrEqual(film.y + film.height - 1);
      await page.getByRole('button', {name:'In deze video'}).click();
      await expect(page.locator('[data-film-transcript-list] li')).toHaveCount(7);
      const panel = await page.locator('#orion-film-transcript').boundingBox();
      expect(panel.height).toBeGreaterThanOrEqual(180);
      await page.getByRole('button', {name:'Transcript sluiten'}).click();
    }
    await expect(page.locator('.gf-secondary').getByRole('link', {name:'Interactieve demonstratie'})).toBeAttached();
    await expect(page.locator('link[href*="/assets/orion-demo.css"]')).toHaveAttribute('href', /\?v=[0-9a-f]{12}$/);
    await expect(page.locator('script[src*="/assets/orion-demo.js"]')).toHaveAttribute('src', /\?v=[0-9a-f]{12}$/);
    await page.locator('#prototype').scrollIntoViewIfNeeded();
    await expect.poll(()=>page.locator('.gf-secondary [aria-current]').count()).toBe(1);
  }
});
test('vergelijking is met toetsenbord te schuiven en Tools-link opent apart', async ({page}) => {
  await page.setViewportSize({width:390,height:900});
  await page.goto(base + '/tools/orion/');
  const region = page.getByRole('region', {name:/Vergelijkingstabel/});
  await region.focus();
  await expect(region).toBeFocused();
  const before = await region.evaluate(element=>element.scrollLeft);
  await page.keyboard.press('ArrowRight');
  await expect.poll(()=>region.evaluate(element=>element.scrollLeft)).toBeGreaterThan(before);
  await page.goto(base + '/tools/');
  const link = page.getByRole('link', {name:/Ontdek Orion/});
  await expect(link).toHaveAttribute('target','_blank');
  await expect(link).toHaveAttribute('rel','noopener');
});
test('andere voorbeeldlijst wist goedkeuringen en cijfers en ontkenningen blokkeren', async ({page}) => {
  await page.goto(base + '/tools/orion/');
  const demo = page.locator('#orion-demo-root');
  await demo.getByRole('button', {name:'3 Zoeken en controleren'}).click();
  await demo.getByRole('button', {name:/Hoe herkent u een productiebatch/}).click();
  await demo.getByLabel('Naam beoordelaar').fill('Voorbeeld');
  await demo.getByRole('textbox', {name:'Antwoord'}).fill('Iedere batch krijgt 5 lotnummers.');
  await expect(demo.getByText('Cijfers: controleren')).toBeVisible();
  await demo.getByRole('button', {name:'Antwoord goedkeuren'}).click();
  await expect(demo.getByRole('status')).toContainText('citaat, de cijfers en ontkenningen');
  await demo.getByRole('textbox', {name:'Antwoord'}).fill('Iedere productiebatch krijgt geen uniek lotnummer.');
  await expect(demo.getByText('Ontkenningen: controleren')).toBeVisible();
  await demo.getByRole('textbox', {name:'Antwoord'}).fill('Iedere productiebatch krijgt een uniek lotnummer.');
  await demo.getByRole('button', {name:'Antwoord goedkeuren'}).click();
  await expect(demo.getByText('Goedgekeurd door Voorbeeld.')).toBeVisible();
  await demo.getByRole('button', {name:'2 Vragenlijst'}).click();
  await demo.getByLabel('Voorbeeldvragenlijst').selectOption({label:'Foodservice_Kwaliteitsvragenlijst_Bakkerij_2026.xlsx'});
  await expect(demo.getByText('Welke glutenbevattende grondstof bevat het tarwebrood?')).toBeVisible();
  await expect(demo.getByRole('status')).toContainText('eerdere goedkeuringen zijn gewist');
  await demo.getByRole('button', {name:'4 Goedkeuring en export'}).click();
  await demo.getByRole('button', {name:'Volledig logboek'}).click();
  await expect(demo.getByText(/1 eerdere goedkeuring\(en\) ingetrokken/)).toBeVisible();
});
test('demo-aanvraag gebruikt het bestaande gevalideerde contactpad en bewaart invoer bij fout', async ({page}) => {
  let success = false;
  await page.route('https://*.supabase.co/rest/v1/rpc/submit_strategy_request', route =>
    route.fulfill({status:success?200:500, contentType:'application/json', headers:{'access-control-allow-origin':'*'}, body:success?'true':'false'}));
  await page.goto(base + '/tools/orion/');
  const form = page.locator('#strategy-request');
  await expect(form).toBeVisible();
  await form.getByLabel('Uw e-mailadres').fill('voorbeeld@example.test');
  await form.getByLabel('Uw vraag over een Orion-demonstratie').fill('Ik wil de fictieve demonstratie bespreken.');
  await form.getByRole('button', {name:'Bespreek een demo op uw eigen vragenlijst'}).click();
  await expect(page.locator('#request-status')).toContainText('niet bevestigen');
  await expect(form.getByLabel('Uw e-mailadres')).toHaveValue('voorbeeld@example.test');
  success = true;
  await form.getByRole('button', {name:'Bespreek een demo op uw eigen vragenlijst'}).click();
  await expect(page.locator('#request-status')).toContainText('Uw aanvraag is ontvangen');
  await expect(form).toBeHidden();
});
test('CSV beschermt vrij ingevoerde namen tegen spreadsheetformules', async ({page}) => {
  await page.goto(base + '/tools/orion/');
  const demo = page.locator('#orion-demo-root');
  await demo.getByRole('button', {name:'Opnieuw valideren'}).click();
  await demo.getByRole('button', {name:'3 Zoeken en controleren'}).click();
  await demo.getByLabel('Naam beoordelaar').fill('=1+1');
  await demo.getByLabel('Ik heb dit allergeen als kwaliteitsverantwoordelijke gecontroleerd.').check();
  await demo.getByRole('button', {name:'Antwoord goedkeuren'}).click();
  await demo.getByRole('button', {name:'4 Goedkeuring en export'}).click();
  const waiting = page.waitForEvent('download');
  await demo.getByRole('button', {name:'Download goedgekeurde antwoorden als CSV'}).click();
  const contents = await fs.readFile(await (await waiting).path(), 'utf8');
  expect(contents).toContain('"\'=1+1"');
});
test('automatische toegankelijkheidscontrole van alle demonstratiestappen', async ({page}) => {
  await page.goto(base + '/tools/orion/');
  const demo = page.locator('#orion-demo-root');
  for (const name of ['1 Bronnenregister','2 Vragenlijst','3 Zoeken en controleren','4 Goedkeuring en export']) {
    await demo.getByRole('button', {name}).click();
    const result = await new AxeBuilder({page}).include('#orion-demo-root').analyze();
    expect(result.violations).toEqual([]);
  }
});
