const { test, expect } = require('playwright/test');

const copy = {
  nl: ['/', 'Waarom loopt uw strategische doel achter?', 'Bespreek uw doelstelling', 'Plan een verkennend gesprek'],
  fr: ['/fr/', 'Pourquoi votre objectif stratégique a-t-il pris du retard ?', 'Échangeons sur votre objectif', 'Planifier un premier échange'],
  en: ['/en/', 'Why is your strategic objective behind schedule?', 'Discuss your objective', 'Book an introductory conversation'],
};

for (const [language, [home, title, action, booking]] of Object.entries(copy)) {
  test('SEI homepage leads to the localised appointment in ' + language, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('avs-consent', JSON.stringify({ v: 4, ext: false, ana: false, ts: Date.now() })));
    await page.route('**/functions/v1/booking', route => route.fulfill({
      headers: { 'access-control-allow-origin': '*' }, json: { slots: [] },
    }));
    await page.goto(home, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator('main h1')).toHaveText(title);
    await expect(page.locator('main .sei-action').first()).toHaveAccessibleName(action);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth + 1));
    await page.locator('main .sei-action').first().click();
    await expect(page).toHaveURL(/\/afspraak\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator('main h1')).toHaveText(booking);
    await expect(page.locator('input[name="onderwerp"]:checked')).toHaveValue('algemeen');
  });
}
