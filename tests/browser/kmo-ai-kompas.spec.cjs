'use strict';
const { test, expect } = require('playwright/test');
const fs = require('node:fs/promises');
test.use({ actionTimeout: 10000 });
expect.configure({ timeout: 10000 });

const route = '/tools/kmo-ai-kompas/';
const company = 'Voorbeeldbedrijf & <QA>';
const plan = new URLSearchParams({
  m: 'op-1', p: 'ovl', s: 'Maakindustrie & metaal/textiel',
  pr: 'Offertes', l: 'NL', g: 'Kortere doorlooptijd', c: company
}).toString();

test('Tools opens KMO AI-Kompas and keeps the Prioriteitenkompas link', async ({ page }) => {
  await page.goto('/tools/');
  const menu = page.getByRole('navigation', { name: 'Tools' });
  await expect(menu.getByRole('link', { name: 'Prioriteitenkompas' }))
    .toHaveAttribute('href', '/tools/prioriteitenkompas/');
  await menu.getByRole('link', { name: 'KMO AI-Kompas' }).press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page).toHaveURL(url => url.pathname === route);
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(page.viewportSize().width);
  await page.getByText('Grow Faster-menu', { exact: true }).press('Enter');
  await page.getByRole('navigation', { name: 'Hoofdmenu' })
    .getByRole('link', { name: 'Tools' }).press('Enter');
  await expect(page).toHaveURL(/\/tools\/$/);
});

test('sharing and refreshing a plan keeps entered data out of HTTP requests', async ({ page }) => {
  const requests = [];
  const errors = [];
  page.on('request', request => requests.push(request.url()));
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async value => { window.copiedPlanUrl = value; } }
    });
  });
  await page.goto(route + '#/traject-samenstellen?' + plan);
  await expect(page.getByRole('textbox').first()).toHaveValue(company);
  await page.getByRole('button', { name: 'Deel via link' }).click();
  await expect(page.getByRole('button', { name: 'Link gekopieerd' })).toBeVisible();
  const copied = new URL(await page.evaluate(() => window.copiedPlanUrl));
  expect(copied.search).toBe('');
  expect(new URLSearchParams(copied.hash.split('?')[1]).get('c')).toBe(company);
  await page.goto(copied.href);
  await page.reload();
  await expect(page.getByRole('textbox').first()).toHaveValue(company);
  await page.getByRole('button', { name: /Exporteer 1-A4 Charter/ }).press('Enter');
  const [charter] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('dialog').getByRole('button', { name: 'Download (NL)' }).press('Enter')
  ]);
  const html = await fs.readFile(await charter.path(), 'utf8');
  expect(html).toContain('Voorbeeldbedrijf &amp; &lt;QA&gt;');
  expect(html).not.toContain(company);
  expect(requests.every(url => {
    const request = new URL(url);
    return request.origin === copied.origin && request.search === '' && request.hash === '';
  })).toBe(true);
  expect(errors).toEqual([]);
});

test('an older share link is read and normalised before the next reload', async ({ page }) => {
  await page.goto(route + '?' + plan + '#/traject-samenstellen');
  await expect(page.getByRole('textbox').first()).toHaveValue(company);
  await expect(page).toHaveURL(url => url.search === '' && url.hash.startsWith('#/traject-samenstellen?'));
  await page.reload();
  await expect(page.getByRole('textbox').first()).toHaveValue(company);
});

test('the 90-day log saves notes locally and can remove them', async ({ page }) => {
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto(route + '#/procesbasis');
  await page.getByRole('button', { name: /Offerte- & orderverwerking/ }).click();
  await page.getByRole('button', { name: /Processtappen zijn uitgetekend/ }).click();
  await page.getByRole('link', { name: /Volgende stap/ }).click();
  await page.getByRole('button', { name: /aanbevolen standaardset/ }).click();
  await page.getByRole('link', { name: /Volgende stap/ }).click();
  await page.getByRole('slider').first().press('ArrowRight');
  await page.getByRole('combobox', { name: /Sectorfonds per paritair comité/ })
    .selectOption({ label: 'Geen sectorfonds meerekenen' });
  await expect(page.getByText('Geraamde investering').locator('..')).toContainText(/€\s*3[.\s]?100/);
  await expect(page.getByText(/sinds 15 oktober 2026 geen nieuwe aanvragen/)).toBeVisible();
  await page.getByRole('link', { name: /Volgende stap/ }).click();
  const openLog = page.getByRole('button', { name: /Open 90-dagen/ });
  await openLog.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Sluit opvolglog' })).toBeFocused();
  const note = '=1+1';
  const noteField = dialog.getByPlaceholder(/Onderwerp/);
  await noteField.fill(note);
  await noteField.press('Enter');
  await expect(dialog.getByText(note)).toBeVisible();
  const [exported] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: /Exporteer auditlog/ }).press('Enter')
  ]);
  expect(await fs.readFile(await exported.path(), 'utf8')).toContain('"\'=1+1"');
  await page.keyboard.press('Escape');
  await expect(openLog).toBeFocused();
  await openLog.click();
  await expect(dialog.getByText(note)).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('kmo_ai_kompas_90day_log_v1')))
    .toContain(note);
  const row = dialog.getByText(note).locator('xpath=../..');
  await row.getByRole('button', { name: /verwijder/i }).press('Enter');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('kmo_ai_kompas_90day_log_v1')))
    .not.toContain(note);
  const origin = new URL(page.url()).origin;
  expect(requests.every(url => new URL(url).origin === origin && new URL(url).search === '')).toBe(true);
});
