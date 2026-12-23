'use strict';
// Nacontrole van de publieke site: alleen gewone leesverzoeken, er wordt geen demoaanvraag verstuurd.
const fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
const { paginas, gaszin } = require('../site/paginas.cjs');
const { vervallen } = require('../tests/adressen.json');

async function verifyPublicSite(page, basis = 'https://grow-faster.be') {
  const resultaten = [], schrijfacties = [], fouten = [];
  page.on('request', r => { if (!['GET', 'HEAD'].includes(r.method())) schrijfacties.push(r.method() + ' ' + r.url()); });
  page.on('pageerror', e => fouten.push(e.message));
  for (const p of paginas) {
    const antwoord = await page.goto(basis + p.pad, { waitUntil: 'load' });
    const gezien = await page.evaluate(() => ({ titel: document.title, taal: document.documentElement.lang, canoniek: document.querySelector('link[rel=canonical]')?.href, h1: document.querySelectorAll('h1').length, overloop: document.documentElement.scrollWidth > document.documentElement.clientWidth }));
    const goed = antwoord?.status() === 200 && new URL(page.url()).pathname === p.pad && gezien.titel === p.titel && gezien.taal === 'nl-BE' && gezien.canoniek === 'https://grow-faster.be' + p.pad && gezien.h1 === 1 && !gezien.overloop;
    resultaten.push({ pad: p.pad, status: antwoord?.status(), ...gezien });
    if (!goed) throw Error('Onverwachte publieke pagina ' + JSON.stringify(resultaten.at(-1)));
  }
  await page.goto(basis + '/');
  await page.getByRole('tab', { name: 'Gevaar' }).press('Enter');
  if (!(await page.getByRole('tabpanel').innerText()).includes(gaszin)) throw Error('Veiligheidszin ontbreekt op de startpagina');
  await page.locator('.hero-tekst').getByRole('link', { name: 'Vraag een demo' }).click();
  await page.locator('#demo-formulier button[type=submit]').waitFor({ state: 'visible' });
  for (const pad of vervallen) {
    const antwoord = await page.request.get(basis + pad, { maxRedirects: 0 });
    if (antwoord.status() !== 404) throw Error(`Vroegere pagina staat nog online: ${pad} (${antwoord.status()})`);
  }
  if (fouten.length) throw Error('Scriptfouten: ' + fouten.join('; '));
  if (schrijfacties.length) throw Error('Onverwacht schrijfverzoek: ' + schrijfacties.join('; '));
  return { basis, revisie: process.env.GITHUB_SHA ?? 'lokaal', paginas: resultaten, vervallen: vervallen.length, schrijfacties: 0 };
}
module.exports = { verifyPublicSite };
if (require.main === module) (async () => {
  const browser = await chromium.launch(process.env.TEST_BROWSER_EXECUTABLE ? { executablePath: process.env.TEST_BROWSER_EXECUTABLE } : {});
  try {
    const verslag = await verifyPublicSite(await browser.newPage(), process.env.VERIFY_ORIGIN || undefined);
    fs.mkdirSync('reports', { recursive: true }); fs.writeFileSync(path.join('reports', 'production-verification.json'), JSON.stringify(verslag, null, 2));
    console.log(`Publieke site in orde: ${verslag.paginas.length} pagina's, ${verslag.vervallen} vroegere adressen geven 404.`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exitCode = 1; });
