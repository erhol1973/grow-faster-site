const { test, expect } = require('playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test('SEI prototype reveals evidence by keyboard in all three languages', async ({page}) => {
  const locales = [
    ['Nederlands', 'nl-BE', '/sei-preview/', 'Bekijk wat we onderzoeken', 'Bronnen'],
    ['Français', 'fr-BE', '/fr/sei-preview/', 'Voir ce que nous examinons', 'Sources'],
    ['English', 'en-GB', '/en/sei-preview/', 'See what we examine', 'Evidence'],
  ];
  await page.goto(locales[0][2]);
  for (const [language, docLang, url, label, evidence] of locales) {
    if (language !== 'Nederlands') await page.getByRole('link', {name: language, exact: true}).click();
    await expect(page).toHaveURL(new RegExp(url + '$'));
    await expect(page.locator('html')).toHaveAttribute('lang', docLang);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('heading', {level: 1})).toHaveCount(1);
    const disclosure = page.locator('summary').filter({hasText: label});
    const sources = page.locator('.layers strong').filter({hasText: evidence});
    await expect(sources).toBeHidden();
    await disclosure.focus();
    await page.keyboard.press('Enter');
    await expect(sources).toBeVisible();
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
