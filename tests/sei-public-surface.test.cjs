const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { test } = require('node:test');
const { createServer } = require('../scripts/server.cjs');
const { assertSeiPublicSurface, publicFiles, retiredRoutes, hasRetiredPositioning } = require('../scripts/sei-public-surface.cjs');
const artifact = path.resolve('dist');

test('the publication artifact only carries SEI routes and assets', () => {
  const homepage = fs.readFileSync(path.join(artifact, 'index.html'), 'utf8');
  const geminiEntries = [...homepage.matchAll(/\b(?:src|href)="\/(assets\/gemini\/[\w.-]+\.(?:css|js))"/g)].map(match => match[1]);
  const extras = [];
  if (geminiEntries.length) {
    assert.equal(geminiEntries.length, 2);
    assert.equal(geminiEntries.filter(file => file.endsWith('.js')).length, 1);
    const services = fs.readFileSync(path.join(artifact, 'diensten/index.html'), 'utf8');
    const shared = [...services.matchAll(/\b(?:src|href)="\/(assets\/gemini\/[\w.-]+\.(?:css|js))"/g)].map(match => match[1]);
    assert.equal(shared.length, 2);
    assert.equal(shared.filter(file => file.endsWith('.js')).length, 1);
    assert.equal(new Set([...geminiEntries,...shared]).size, 4);
    const images = require('../gemini/image-manifest.json').map(photo => 'img/gemini/' + photo.file);
    assert.equal(new Set(images).size, 27); // 12 Dec 2026: own photo for the homepage approach
    // Photos uploaded in the content editor are published as img/gemini/content-<name>.webp.
    const uploads = fs.readdirSync(path.join(artifact, 'img/gemini')).filter(file => /^content-[a-z0-9-]+\.webp$/.test(file)).map(file => 'img/gemini/' + file);
    extras.push(...geminiEntries, ...shared, ...images, ...uploads);
  }
  assertSeiPublicSurface(artifact, extras);
  const sitemap = fs.readFileSync(path.join(artifact, 'sitemap.xml'), 'utf8');
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]),
    ['https://grow-faster.be/', 'https://grow-faster.be/fr/', 'https://grow-faster.be/en/', 'https://grow-faster.be/framework/', 'https://grow-faster.be/fr/framework/', 'https://grow-faster.be/en/framework/', 'https://grow-faster.be/inzichten/', 'https://grow-faster.be/fr/perspectives/', 'https://grow-faster.be/en/perspectives/', 'https://grow-faster.be/framework/volledige-aanpak/', 'https://grow-faster.be/fr/framework/demarche-complete/', 'https://grow-faster.be/en/framework/full-approach/', 'https://grow-faster.be/diagnose/', 'https://grow-faster.be/over-grow-faster/', 'https://grow-faster.be/faq/', 'https://grow-faster.be/contact/', 'https://grow-faster.be/fr/contact/', 'https://grow-faster.be/en/contact/', 'https://grow-faster.be/process-mining/', 'https://grow-faster.be/fr/process-mining/', 'https://grow-faster.be/en/process-mining/', 'https://grow-faster.be/executive-journal/', 'https://grow-faster.be/fr/executive-journal/', 'https://grow-faster.be/en/executive-journal/', 'https://grow-faster.be/uitvoering-resultaat/', 'https://grow-faster.be/fr/uitvoering-resultaat/', 'https://grow-faster.be/en/uitvoering-resultaat/', 'https://grow-faster.be/uitdagingen/', 'https://grow-faster.be/fr/defis/', 'https://grow-faster.be/en/challenges/',
      'https://grow-faster.be/blog/', 'https://grow-faster.be/blog/welk-project-zet-u-stil/', 'https://grow-faster.be/blog/wie-mag-beslissen/', 'https://grow-faster.be/blog/wat-uw-procedure-niet-laat-zien/', 'https://grow-faster.be/fr/blog/', 'https://grow-faster.be/fr/blog/quel-projet-mettre-en-pause/', 'https://grow-faster.be/fr/blog/qui-peut-repondre-au-client/', 'https://grow-faster.be/fr/blog/ce-que-votre-procedure-ne-montre-pas/', 'https://grow-faster.be/en/blog/', 'https://grow-faster.be/en/blog/which-project-should-you-pause/', 'https://grow-faster.be/en/blog/who-can-give-the-customer-an-answer/', 'https://grow-faster.be/en/blog/what-your-procedure-leaves-out/',
      'https://grow-faster.be/blog/marge-herstellen/', 'https://grow-faster.be/blog/ai-naar-operationeel-resultaat/', 'https://grow-faster.be/blog/opschalen-zonder-terugval/', 'https://grow-faster.be/fr/blog/retablir-la-marge/', 'https://grow-faster.be/fr/blog/ia-vers-resultats-operationnels/', 'https://grow-faster.be/fr/blog/deployer-sans-perdre-les-gains/', 'https://grow-faster.be/en/blog/recover-operating-margin/', 'https://grow-faster.be/en/blog/turn-ai-investment-into-results/', 'https://grow-faster.be/en/blog/scale-without-losing-gains/',
      'https://grow-faster.be/diensten/', 'https://grow-faster.be/expertise/', 'https://grow-faster.be/visie/', 'https://grow-faster.be/fr/services/', 'https://grow-faster.be/fr/expertise/', 'https://grow-faster.be/fr/vision/', 'https://grow-faster.be/en/services/', 'https://grow-faster.be/en/expertise/', 'https://grow-faster.be/en/vision/',
      'https://grow-faster.be/tools/', 'https://grow-faster.be/tools/prioriteitenkompas/', 'https://grow-faster.be/tools/kmo-ai-kompas/', 'https://grow-faster.be/tools/orion/', 'https://grow-faster.be/fr/outils/', 'https://grow-faster.be/fr/outils/boussole-des-priorites/', 'https://grow-faster.be/en/tools/', 'https://grow-faster.be/en/tools/priority-compass/']);
  for (const file of ['index.html', 'fr/index.html', 'en/index.html']) {
    const page = fs.readFileSync(path.join(artifact, file), 'utf8');
    assert.doesNotMatch(page, /href="\/(?:about|privacy|orion|coherence|insights|afspraak|journal|training|automatisering)\.html/);
    assert.doesNotMatch(page, /<script[^>]+src="https?:/);
  }
});

test('external citation URLs do not hide retired copy or own-site routes', () => {
  const external = '<a href="https://kpmg.com/be/en/insights/audit-survey">Audit Survey</a>';
  assert.equal(hasRetiredPositioning('uitdagingen/index.html', external), false);
  assert.equal(hasRetiredPositioning('uitdagingen/index.html', external.replace('Audit Survey', 'Insights')), true);
  assert.equal(hasRetiredPositioning('uitdagingen/index.html', '<a href="/insights.html">Read more</a>'), true);
  assert.equal(hasRetiredPositioning('uitdagingen/index.html', '<a href="https://www.grow-faster.be/insights.html">Read more</a>'), true);
});

test('every public page uses the supplied Grow Faster logo', () => {
  const toolPage = 'tools/kmo-ai-kompas/index.html';
  const toolLogo = 'tools/kmo-ai-kompas/assets/grow-faster-logo-CLPcey_D.png';
  const toolBundle = fs.readdirSync(path.join(artifact, 'tools/kmo-ai-kompas/assets'))
    .find(file => /^index-.*\.js$/.test(file));
  assert.ok(toolBundle);
  assert.ok(fs.readFileSync(path.join(artifact, 'tools/kmo-ai-kompas/assets', toolBundle), 'utf8')
    .includes(path.basename(toolLogo)));
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(artifact, toolLogo))).digest('hex'),
    'e5b425e131a7dee1f4535e97756ac524c32971c074cd13f73824487d8d9f507e');
  for (const file of publicFiles.filter(file => file.endsWith('.html') && file !== toolPage)) {
    const html = fs.readFileSync(path.join(artifact, file), 'utf8');
    assert.match(html, /<img\b[^>]*\bsrc="\/img\/grow-faster-officieel\.webp"/, file);
    assert.doesNotMatch(html, /grow-faster-logo-(?:dark|light)\.(?:png|svg)|grow-faster-kompas\.webp/, file);
  }
  const bytes = fs.statSync(path.join(artifact, 'img/grow-faster-officieel.webp')).size;
  assert.ok(bytes > 0 && bytes <= 15000, 'The shared web logo stays within its 15 KB budget');
});

test('each Blog photograph has one placement across the published site', () => {
  const photographs = publicFiles.filter(file => file.startsWith('img/blog-executive-'));
  assert.equal(photographs.length, 18);
  const counts = new Map(photographs.map(file => [file, 0]));
  const publishedHtml = publicFiles.filter(file => file.endsWith('.html'));
  for (const file of publishedHtml) {
    const html = fs.readFileSync(path.join(artifact, file), 'utf8');
    for (const match of html.matchAll(/\b(img\/blog-executive-[a-z-]+\.webp)\b/g)) {
      assert.ok(counts.has(match[1]), match[1]);
      counts.set(match[1], counts.get(match[1]) + 1);
    }
  }
  for (const [file, count] of counts) assert.equal(count, 1, file);
});

test('published navigation styles use a cache key for their shipped bytes', () => {
  const seen = new Set();
  for (const file of publicFiles.filter(file => file.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(artifact, file), 'utf8');
    for (const [, asset, query] of html.matchAll(/href="\/(assets\/sei-(?:shell|route-actions|homepage|structure)\.css)([^"]*)"/g)) {
      const bytes = fs.readFileSync(path.join(artifact, asset));
      const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
      assert.equal(query, '?v=' + version, file + ' links to ' + asset);
      seen.add(asset);
    }
  }
  // Since 11 Dec 2026 the FR and EN homepages use the Gemini homepage bundle, so no published page links sei-homepage.css any more.
  assert.deepEqual([...seen].sort(), ['assets/sei-route-actions.css', 'assets/sei-shell.css', 'assets/sei-structure.css']);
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
      assert.match(body, /<header class="gf-header">[\s\S]*?<\/header>/);
      const errorContent = body
        .replace(/<header class="gf-header">[\s\S]*?<\/header>/, '')
        .replace(/<script defer src="\/assets\/gf-navigation\.js\?v=[a-f0-9]{12}"><\/script>/, '');
      assert.doesNotMatch(errorContent, /<nav|<script|Orion|pilotgesprek|CMS/);
    }
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});
