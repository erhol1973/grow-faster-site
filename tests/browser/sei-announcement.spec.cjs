const { test, expect } = require('playwright/test');

test('Archive notice follows the current language and exposes English by keyboard', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('avs-consent', JSON.stringify({ v: 4, ext: false, ana: false, ts: Date.now() })));
  await page.goto('/home-archief.html?lang=fr');
  const announcement = page.locator('.sei-announcement');
  await expect(announcement.locator('.sei-announcement-fr')).toBeVisible();
  await expect(announcement.locator('.sei-announcement-nl')).toBeHidden();
  const english = announcement.locator('summary');
  await english.focus();
  await page.keyboard.press('Enter');
  await expect(announcement.locator('details p')).toBeVisible();
  await page.goto('/home-archief.html?lang=nl');
  await expect(announcement.locator('.sei-announcement-nl')).toBeVisible();
  await expect(announcement.locator('.sei-announcement-fr')).toBeHidden();
  expect(await announcement.evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});
