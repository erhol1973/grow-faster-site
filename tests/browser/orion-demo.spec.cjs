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
  expect(contents).toContain('Bevat het tarwebrood gluten?');
  expect(contents).toContain('Voorbeeld reviewer');
  await demo.getByRole('button', {name:'Volledig logboek'}).click();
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
  await expect(demo.getByText(/inhoud wordt niet gelezen/)).toBeVisible();
  expect(outbound).toEqual([]);
});
test('demonstratie blijft bereikbaar en binnen het scherm op mobiel en desktop', async ({page}) => {
  for (const width of [320,390,1440]) {
    await page.setViewportSize({width,height:900});
    await page.goto(base + '/tools/orion/');
    await expect(page.locator('#orion-demo-root nav')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    await expect(page.locator('.gf-secondary').getByRole('link', {name:'Interactieve demonstratie'})).toBeAttached();
  }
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
  await form.getByRole('button', {name:'Vraag een gesprek aan'}).click();
  await expect(page.locator('#request-status')).toContainText('niet bevestigen');
  await expect(form.getByLabel('Uw e-mailadres')).toHaveValue('voorbeeld@example.test');
  success = true;
  await form.getByRole('button', {name:'Vraag een gesprek aan'}).click();
  await expect(page.locator('#request-status')).toContainText('Uw aanvraag is ontvangen');
  await expect(form).toBeHidden();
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
