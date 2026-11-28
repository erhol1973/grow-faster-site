const { test, expect } = require('playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test('SEI homepage reveals evidence by keyboard in all three languages', async ({page, baseURL}) => {
  const locales = [
    ['Nederlands', 'nl-BE', '/', 'Bekijk wat we onderzoeken', 'Bronnen'],
    ['Français', 'fr-BE', '/fr/', 'Voir ce que nous examinons', 'Sources'],
    ['English', 'en-GB', '/en/', 'See what we examine', 'Evidence'],
  ];
  await page.goto(locales[0][2]);
  for (const [language, docLang, url, label, evidence] of locales) {
    if (language !== 'Nederlands') await page.getByRole('link', {name: language, exact: true}).click();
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
      await expect(link).toHaveAttribute('href', /^mailto:info@grow-faster\.be\?subject=/);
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

test('old homepage language and review links reach the canonical locale', async ({page, baseURL}) => {
  const aliases = [['/index.html?lang=fr', '/fr/'], ['/index.html?lang=en', '/en/'],
    ['/sei-preview/', '/'], ['/fr/sei-preview/', '/fr/'], ['/en/sei-preview/', '/en/']];
  for (const [legacy, locale] of aliases) {
    await page.goto(legacy);
    await expect(page).toHaveURL(new URL(locale, baseURL).href);
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  }
});
