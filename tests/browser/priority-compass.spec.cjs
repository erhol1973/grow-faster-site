'use strict';
const {test, expect} = require('playwright/test');

const cases = [
  {home:'/', hub:'/tools/', page:'/tools/prioriteitenkompas/', label:'Prioriteitenkompas'},
  {home:'/fr/', hub:'/fr/outils/', page:'/fr/outils/boussole-des-priorites/', label:'Boussole des priorités'},
  {home:'/en/', hub:'/en/tools/', page:'/en/tools/priority-compass/', label:'Priority compass'}
];

for (const {home, hub, page: route, label} of cases) {
  test('Tools navigation and goal comparison via ' + home, async ({page}) => {
    // Tools is no longer a main-menu item: the homepage menu must not link the hub,
    // and the hub page itself still leads to the compass.
    await page.goto(home);
    await expect(page.locator('.sections a[href="' + hub + '"]')).toHaveCount(0);
    await page.goto(hub);
    await page.locator('.sei-topics').getByRole('link', {name:label}).press('Enter');
    await expect(page).toHaveURL(new RegExp(route + '$'));
    await expect(page.getByRole('heading', {name:label, exact:true})).toBeVisible();
    await expect(page.locator('.sections [aria-current]')).toHaveCount(0);
    await expect(page.locator('.brand img')).toHaveAttribute('src', '/img/grow-faster-officieel.webp');
    await page.locator('#goals input').fill('Goal A');
    await page.locator('#add-goal').click();
    await page.locator('#goals input').nth(1).fill('Goal B');
    await page.locator('.impact').nth(1).selectOption('3');
    await page.locator('#add-goal').click();
    await expect(page.locator('#add-goal')).toBeHidden();
    await page.locator('#goals fieldset').last().getByRole('button').click();
    await expect(page.locator('#add-goal')).toBeVisible();
    await page.locator('#compare button:not([type])').click();
    await expect(page.locator('#winner span')).toHaveText('Goal B');
    await expect(page.locator('#scores')).toContainText('Goal B (6/9)');
    await page.locator('#block').selectOption('1');
    await expect(page.locator('#steps li')).toHaveCount(3);
    await expect(page.locator('#email')).toHaveJSProperty('required', true);
    await page.locator('#goals input').first().fill('New goal');
    await expect(page.locator('#result')).toBeHidden();
  });
}
