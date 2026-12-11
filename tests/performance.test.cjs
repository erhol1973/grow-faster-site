const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const root=path.resolve(__dirname,'..','dist-reference');
test('shared calculation and consent modules remain small standalone assets',()=>{
  for(const [file,limit]of Object.entries({'assets/models.js':18000,'assets/consent.js':2500}))assert.ok(fs.statSync(path.join(root,file)).size<=limit,`${file}: budget ${limit} exceeded`);
});
test('every menu destination stays within its 85KB HTML transfer budget',()=>{
  const navigation=require('./navigation-cases.json');
  const publicMenu = Object.values(navigation.publicPrimary).flat().map(([route]) => route.slice(1) || navigation.home);
  for(const file of [...new Set([...publicMenu,...require('../scripts/sei-public-surface.cjs').toolPages,...navigation.pages,...navigation.primary,...navigation.retained,...navigation.homeLocales,navigation.homeArchive,'workshop.html'])].map(p=>p.endsWith('/')?p+'index.html':p))assert.ok(fs.statSync(path.join(root,file)).size<=85000,`${file} exceeds 85KB HTML budget`);
});
test('the SEI homepage has small authored styles and a local font',()=>{
  const authored = fs.statSync(path.join(__dirname,'../assets/sei-homepage.css')).size;
  assert.ok(authored <= 7500, 'authored homepage styles exceed their 7500-byte budget');
  const budgets={'assets/sei-home-language.js':750,'assets/fonts/hanken-grotesk-latin.woff2':40000};
  for(const [file,limit] of Object.entries(budgets))assert.ok(fs.statSync(path.join(root,file)).size<=limit,`${file} exceeds its ${limit}-byte budget`);
});
// 25 Nov 2026: assets/home.css and assets/i18n-home.js (homepage redesign) join the measured set with 16 KB budgets each; existing budgets unchanged.
// 25 Nov 2026: assets/kleur.css (colour layer for the customer pages) joins the measured set with a 16 KB budget; existing budgets unchanged.
test('shared JS/CSS and raster images stay within measured release budgets',()=>{const budgets={'assets/site.css':125000,'assets/kleur.css':16000,'assets/site.js':55000,'assets/i18n.js':260000,'assets/content.js':23000,'assets/ux.js':15000,'assets/books.css':8000,'assets/navigation.css':8000,'assets/journal.css':6000,'assets/workshop.css':18000,'assets/workshop.js':8500,'assets/home.css':10000,'assets/i18n-home.js':16000};for(const [file,max]of Object.entries(budgets))assert.ok(fs.statSync(path.join(root,file)).size<=max,`${file} exceeds ${max} byte budget`);function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(/\.(jpe?g|png|webp|avif)$/i.test(p))assert.ok(fs.statSync(p).size<=700000,`${path.relative(root,p)} exceeds 700KB image budget`)}}walk(path.join(root,'img'))});

// Release 1: on pages without a large hero (about.html) the mobile LCP element is the consent introduction, which can only
// paint after the deferred translation payload has loaded. 296 orphaned translations were removed (83.6 KB -> 61.2 KB gzip);
// this transfer budget keeps that render-critical payload from silently growing back. It adds to the unchanged 260 KB raw budget.
test('translation payload stays within its gzip transfer budget',()=>{const size=require('node:zlib').gzipSync(fs.readFileSync(path.join(root,'assets/i18n.js'))).length;assert.ok(size<=65000,`assets/i18n.js gzip ${size} exceeds 65000 bytes`)});

test('each SEI homepage stays below its combined CSS and JS gzip budget', () => {
  const {gzipSync} = require('node:zlib');
  // Pre-split transfer: 3,783 bytes of CSS and 677 bytes of JS, compressed separately.
  // Raised from 4,400 to 4,850 by sponsor decision (11 Dec 2026) for the moving homepage hero.
  const budget = 4850;
  const published = path.resolve(__dirname, '..', 'dist');
  for (const file of ['index.html', 'fr/index.html', 'en/index.html']) {
    const artifact = path.join(published, file);
    const rendered = fs.existsSync(artifact) ? fs.readFileSync(artifact, 'utf8') : '';
    const gemini = rendered.includes('/assets/gemini/');
    const html = gemini ? rendered : fs.readFileSync(path.join(root, file), 'utf8');
    const urls = [...html.matchAll(/(?:src|href)="(\/assets\/[^"?]+\.(?:css|js))(?:\?[^"]*)?"/g)];
    const assets = new Set(urls.map(match => match[1]));
    const styles = [...assets].filter(asset => asset.endsWith('.css'));
    if (gemini) assert.equal(styles.length, 1, file + ' requests one Gemini stylesheet');
    else assert.deepEqual(styles, ['/assets/sei-homepage.css'], file + ' requests one stylesheet for the original shell and homepage rules');
    let bytes = 0;
    for (const asset of assets) bytes += gzipSync(fs.readFileSync(path.join(gemini ? published : root, asset))).length;
    assert.ok(bytes <= budget, file + ' requests ' + bytes + ' compressed CSS/JS bytes');
  }
});
