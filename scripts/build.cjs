'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {readRegularFile}=require('./file-reader.cjs');
const {assertPublicArtifact}=require('./baies-dev-public-policy.cjs');
const {publicFiles,kmoAiKompasAssets,toolPages,blogPages,commercialPages,approachDetails,perspectivePages,assertSeiPublicSurface}=require('./sei-public-surface.cjs');
const {renderSiteMenu}=require('./sei-menu.cjs');
const navigation=require('./site-navigation.cjs');
const root = path.resolve(__dirname, '..');
const reference = process.argv.includes('--reference');
const geminiBase = process.argv.includes('--gemini-base');
if (reference && geminiBase) throw Error('Choose exactly one build variant');
const folder = reference ? 'dist-reference' : geminiBase ? '.gemini-base' : 'dist';
const destination = path.join(root, folder);
const out = path.join(root, '.'+folder+'-build-'+process.pid);
const files = [...toolPages, ...kmoAiKompasAssets, ...blogPages, ...commercialPages, ...approachDetails, ...perspectivePages, 'uitdagingen/index.html', 'fr/defis/index.html', 'en/challenges/index.html', 'uitvoering-resultaat/index.html', 'fr/uitvoering-resultaat/index.html', 'en/uitvoering-resultaat/index.html', 'executive-journal/index.html', 'fr/executive-journal/index.html', 'en/executive-journal/index.html', 'process-mining/index.html', 'fr/process-mining/index.html', 'en/process-mining/index.html', 'diagnose/index.html', 'over-grow-faster/index.html', 'faq/index.html', 'contact/index.html', 'framework/index.html', 'fr/framework/index.html', 'en/framework/index.html', 'executive-radar/index.html', 'boek/the-coherent-enterprise/index.html', 'boek/index.html', 'boek/page-flip-LICENSE.txt', '.nojekyll', 'CNAME', '404.html', 'admin.html', 'admin-afspraken.html', 'about.html', 'books.html', 'accessibility.html', 'approach.html', 'coherence-sim.html', 'coherence.html', 'eca.html', 'favicon.ico', 'index.html', 'home-archief.html', 'fr/index.html', 'en/index.html', 'sei-preview/index.html', 'fr/sei-preview/index.html', 'en/sei-preview/index.html', 'assets/fonts/hanken-grotesk-latin.woff2', 'assets/fonts/hanken-grotesk-OFL.txt', 'oplossingen.html', 'orion.html', 'automatisering.html', 'training.html', 'afspraak.html', 'insights-ai-pilot.html', 'insights.html', 'journal.html', 'operating-model.html', 'privacy.html', 'process.html', 'robots.txt', 'sitemap.xml', 'terms.html', 'value.html', 'transformation.html', 'workshop.html', ...require('../tests/legacy-redirects.json').map(r=>r.file)];
const extensions = { media: new Set(['.mp4', '.vtt']), boek: new Set(['.pdf']), assets: new Set(['.js', '.css']), img: new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.svg', '.ico']), books: new Set(['.pdf', '.jpg', '.jpeg', '.png', '.webp']) };
if (path.dirname(destination)!==root || path.dirname(out)!==root || path.basename(out)!=='.'+folder+'-build-'+process.pid) throw new Error('Unsafe output directory');
// No partially written or policy-rejected dist can become a deployable artifact.
try {
fs.rmSync(destination, { recursive: true, force: true });
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
let count = 0;
function copy(source, relative) {
  const data=readRegularFile(source);
  const target = path.join(out, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if(relative.replaceAll('\\','/')==='assets/i18n.js'){
    const match=data.toString('utf8').match(/^window\.I18N\s*=\s*(\{[\s\S]*\});\s*window\.I18N_HTML\s*=\s*(\{[\s\S]*\});?\s*$/);
    if(!match)throw Error('Unexpected translation data format');
    const dictionary=JSON.parse(match[1]),html=JSON.parse(match[2]);
    const active=data=>Object.fromEntries(Object.entries(data||{}).map(([key,value])=>[key,Array.isArray(value)?value.slice(0,2):value]));
    fs.writeFileSync(target,'window.I18N='+JSON.stringify(active(dictionary))+';\nwindow.I18N_HTML='+JSON.stringify(active(html))+';\n');
  }else fs.writeFileSync(target,data);count++;
}
for (const file of reference ? files : publicFiles) copy(path.join(root, file), file);
function walk(folder, relative, allowed) {
  for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
    const source = path.join(folder, item.name), rel = path.join(relative, item.name);
    if (item.isSymbolicLink()) throw new Error(`Symbolic link rejected: ${rel}`);
    if (item.isDirectory()) walk(source, rel, allowed);
    else if (allowed.has(path.extname(item.name).toLowerCase())) copy(source, rel);
  }
}
if (reference) {
  // Historical regressions use an isolated fixture that never goes into the production package.
  copy(path.join(root,'executive-radar/index.html'),'baies-dev/index.html');
  for (const [dir, allowed] of Object.entries(extensions)) walk(path.join(root, dir), dir, allowed);
  require('./orion-french.cjs').writeFrenchOrion(out);
} else {
  fs.writeFileSync(path.join(out,'404.html'),readRegularFile(path.join(root,'sei-not-found.html')));
  const navigationVersions = new Map(
    ['assets/sei-shell.css', 'assets/sei-route-actions.css', 'assets/sei-homepage.css', 'assets/sei-structure.css', 'assets/framework-decision-flow.css', 'assets/orion-demo.css', 'assets/orion-demo.js'].map(file => [
      file, createHash('sha256').update(readRegularFile(path.join(out, file))).digest('hex').slice(0, 12)
    ])
  );
  const sharedNavigation = navigation.assetTags(file => readRegularFile(path.join(out, file)));
  for (const file of publicFiles.filter(file => file.endsWith('.html'))) {
    const target = path.join(out, file);
    const html = readRegularFile(target).toString('utf8');
    const versioned = html.replace(/(<link\b[^>]*\bhref="\/)(assets\/[^"?]+\.css)(?:\?[^"]*)?(")/g,
      (link, prefix, asset, quote) => navigationVersions.has(asset)
        ? prefix + asset + '?v=' + navigationVersions.get(asset) + quote
        : link);
    const withDemoVersion = versioned.replace(/(<script\b[^>]*\bsrc="\/)(assets\/orion-demo\.js)(?:\?[^"]*)?(")/g,
      (script, prefix, asset, quote) => prefix + asset + '?v=' + navigationVersions.get(asset) + quote);
    fs.writeFileSync(target, navigation.replaceNavigation(withDemoVersion, file, sharedNavigation));
  }
}
for (const file of reference ? publicFiles.filter(file => file.endsWith('index.html') && files.includes(file)) : []) {
  const target = path.join(out, file);
  const html = readRegularFile(target).toString('utf8');
  const menu = renderSiteMenu(html, file);
  if (menu !== html) fs.writeFileSync(target, menu);
}
// Home uses the same shell rules, in their original cascade order, in one request.
const homeStyles = path.join(out, 'assets/sei-homepage.css');
const shellStyles = path.join(out, 'assets/sei-shell.css');
// Remove spacing around CSS delimiters while preserving strings, comments and descendant selectors.
const cssDelimiters = /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\/\*[\s\S]*?\*\/|\s*[{};,]\s*/g;
const bundled = Buffer.from([shellStyles, homeStyles]
  .map(file => readRegularFile(file).toString('utf8').replace(cssDelimiters, token => token.trim()))
  .join('\n'));
fs.writeFileSync(homeStyles, bundled);
const version = createHash('sha256').update(bundled).digest('hex').slice(0, 12);
const links = /  <link rel="stylesheet" href="\/assets\/sei-shell\.css\?[^"]+">\r?\n  <link rel="stylesheet" href="\/assets\/sei-homepage\.css\?[^"]+">/;
for (const file of ['index.html', 'fr/index.html', 'en/index.html']) {
  const target = path.join(out, file);
  const html = readRegularFile(target).toString('utf8');
  if (!links.test(html)) throw Error('Expected homepage styles on ' + file);
  fs.writeFileSync(target, html.replace(links, '  <link rel="stylesheet" href="/assets/sei-homepage.css?v=' + version + '">'));
}
if (!reference) assertSeiPublicSurface(out);
assertPublicArtifact(out);
fs.renameSync(out,destination);
console.log(`Built ${count} website files in ${folder}/ (public-content policy passed)`);
} catch(error) {
  fs.rmSync(out,{recursive:true,force:true});
  throw error;
}
