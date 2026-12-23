'use strict';
// Bouwt de website van Assisto AI in dist/. Alles wat gepubliceerd wordt, komt uit site/ en uit de vaste lijst hieronder.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { readRegularFile } = require('./file-reader.cjs');
const { assertPublicArtifact } = require('./baies-dev-public-policy.cjs');
const root = path.resolve(__dirname, '..');
const mappen = { assets: /^[a-z0-9-]+\.(css|js)$/, fonts: /^[a-z0-9-]+\.(woff2)$|^[a-z0-9-]+-OFL\.txt$/i, img: /^[a-z0-9-]+\.(avif|webp|png|jpg)$/ };
// Oude adressen waarnaar nog verwezen wordt en die een duidelijke opvolger hebben. De rest van de vroegere site geeft een 404.
const doorverwijzingen = { 'privacy.html': '/privacy/', 'contact/index.html': '/demo/' };

function build(doel = path.join(root, 'dist'), bron = path.join(root, 'site')) {
  const { paginas, nietGevonden, pagina, HOST } = require('../site/paginas.cjs');
  const uit = path.join(path.dirname(doel), '.' + path.basename(doel) + '-build-' + process.pid);
  let aantal = 0;
  const schrijf = (naam, data) => { const f = path.join(uit, naam); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); aantal++; };
  fs.rmSync(doel, { recursive: true, force: true });
  fs.rmSync(uit, { recursive: true, force: true });
  try {
    const versie = {};
    for (const [map, patroon] of Object.entries(mappen)) {
      for (const item of fs.readdirSync(path.join(bron, map), { withFileTypes: true })) {
        if (!item.isFile() || !patroon.test(item.name)) throw Error(`Onverwacht bestand in site/${map}: ${item.name}`);
        const data = readRegularFile(path.join(bron, map, item.name));
        if (map === 'assets') versie[path.extname(item.name).slice(1)] = createHash('sha256').update(data).digest('hex').slice(0, 12);
        schrijf(`${map}/${item.name}`, data);
      }
    }
    for (const p of paginas) schrijf(p.pad.slice(1) + 'index.html', pagina(p, versie));
    schrijf('404.html', pagina(nietGevonden, versie));
    for (const [oud, nieuw] of Object.entries(doorverwijzingen)) schrijf(oud, `<!doctype html>\n<html lang="nl-BE"><head><meta charset="utf-8"><title>Deze pagina is verhuisd</title><meta name="robots" content="noindex"><link rel="canonical" href="${HOST}${nieuw}"><meta http-equiv="refresh" content="0; url=${nieuw}"></head><body><p>Deze pagina is verhuisd naar <a href="${nieuw}">${HOST}${nieuw}</a>.</p></body></html>\n`);
    schrijf('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas.map(p => `  <url><loc>${HOST}${p.pad}</loc></url>`).join('\n')}\n</urlset>\n`);
    schrijf('robots.txt', readRegularFile(path.join(root, 'robots.txt')));
    schrijf('CNAME', readRegularFile(path.join(root, 'CNAME')));
    schrijf('.nojekyll', '');
    schrijf('favicon.ico', readRegularFile(path.join(bron, 'favicon.ico')));
    assertPublicArtifact(uit);
    fs.renameSync(uit, doel);
    return aantal;
  } catch (fout) { fs.rmSync(uit, { recursive: true, force: true }); throw fout; }
}
module.exports = { build, doorverwijzingen };
if (require.main === module) console.log(`Assisto AI: ${build()} bestanden in dist/`);
