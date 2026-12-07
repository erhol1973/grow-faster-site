const {test, expect} = require('playwright/test');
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
for (const [width, columns] of [[1440,3], [1024,3], [768,2], [390,1], [320,1]]) {
  test(`tools blijven leesbaar met ${columns} kolommen op ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height:900});
    await page.goto(base + '/tools/');
    const cards = page.locator('.tool-hub-grid article');
    await expect(cards).toHaveCount(3);
    const positions = await cards.evaluateAll(elements => elements.map(element => {
      const rect = element.getBoundingClientRect();
      return {x:rect.x, y:rect.y, width:rect.width};
    }));
    expect(new Set(positions.map(rect => Math.round(rect.y))).size).toBe(Math.ceil(3 / columns));
    if (columns > 1) expect(positions[1].x).toBeGreaterThan(positions[0].x);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const link of await cards.locator('a').all()) await expect(link).toBeVisible();
  });
}
