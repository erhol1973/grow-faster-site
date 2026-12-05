'use strict';
const { test, expect } = require('playwright/test');
test.use({ actionTimeout: 10000 });
expect.configure({ timeout: 10000 });

const route = '/tools/kmo-ai-kompas/';
const company = 'Voorbeeldbedrijf QA';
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
  await page.getByRole('button', { name: /Kleine onderneming/ }).click();
  await page.getByRole('slider').first().press('ArrowRight');
  await page.getByRole('combobox', { name: /Sectorfonds per paritair comité/ })
    .selectOption({ label: 'Geen sectorfonds meerekenen' });
  await page.getByRole('link', { name: /Volgende stap/ }).click();
  const openLog = page.getByRole('button', { name: /Open 90-dagen/ });
  await openLog.click();
  const dialog = page.getByRole('dialog');
  const note = 'Fictieve sessie QA';
  const noteField = dialog.getByPlaceholder(/Onderwerp/);
  await noteField.fill(note);
  await noteField.press('Enter');
  await expect(dialog.getByText(note)).toBeVisible();
  await dialog.getByRole('button', { name: 'Sluit opvolglog' }).click();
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
