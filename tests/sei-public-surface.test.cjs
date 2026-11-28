const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { createServer } = require('../scripts/server.cjs');
const { assertSeiPublicSurface, retiredRoutes } = require('../scripts/sei-public-surface.cjs');
const artifact = path.resolve('dist');

test('the publication artifact only carries SEI routes and assets', () => {
  assertSeiPublicSurface(artifact);
  const sitemap = fs.readFileSync(path.join(artifact, 'sitemap.xml'), 'utf8');
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]),
    ['https://grow-faster.be/', 'https://grow-faster.be/fr/', 'https://grow-faster.be/en/', 'https://grow-faster.be/framework/', 'https://grow-faster.be/fr/framework/', 'https://grow-faster.be/en/framework/', 'https://grow-faster.be/diagnose/', 'https://grow-faster.be/over-grow-faster/', 'https://grow-faster.be/faq/', 'https://grow-faster.be/contact/', 'https://grow-faster.be/process-mining/', 'https://grow-faster.be/fr/process-mining/', 'https://grow-faster.be/en/process-mining/', 'https://grow-faster.be/executive-journal/', 'https://grow-faster.be/fr/executive-journal/', 'https://grow-faster.be/en/executive-journal/', 'https://grow-faster.be/uitvoering-resultaat/', 'https://grow-faster.be/fr/uitvoering-resultaat/', 'https://grow-faster.be/en/uitvoering-resultaat/']);
  for (const file of ['index.html', 'fr/index.html', 'en/index.html']) {
    const page = fs.readFileSync(path.join(artifact, file), 'utf8');
    assert.doesNotMatch(page, /href="\/(?:about|privacy|orion|coherence|insights|afspraak|journal|training|automatisering)\.html/);
    assert.doesNotMatch(page, /<script[^>]+src="https?:/);
  }
});

test('the public server returns a neutral 404 for old addresses', async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = 'http://127.0.0.1:' + server.address().port;
    for (const route of retiredRoutes) {
      const response = await fetch(base + route, {redirect:'manual'});
      assert.equal(response.status, 404, route);
      const body = await response.text();
      assert.match(body, /href="\/">Naar de SEI-homepage/);
      assert.doesNotMatch(body, /<nav|<script|Orion|pilotgesprek|CMS/);
    }
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});
