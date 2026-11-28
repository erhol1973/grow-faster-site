'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {readRegularFile}=require('./file-reader.cjs');
const {assertPublicArtifact}=require('./baies-dev-public-policy.cjs');
const root = path.resolve(__dirname, '..');
const destination = path.join(root, 'dist');
const out = path.join(root, '.dist-build-'+process.pid);
const files = ['executive-radar/index.html', 'boek/the-coherent-enterprise/index.html', 'boek/index.html', 'boek/page-flip-LICENSE.txt', '.nojekyll', 'CNAME', '404.html', 'admin.html', 'admin-afspraken.html', 'about.html', 'books.html', 'accessibility.html', 'approach.html', 'coherence-sim.html', 'coherence.html', 'eca.html', 'favicon.ico', 'index.html', 'oplossingen.html', 'orion.html', 'automatisering.html', 'training.html', 'afspraak.html', 'insights-ai-pilot.html', 'insights.html', 'journal.html', 'operating-model.html', 'privacy.html', 'process.html', 'robots.txt', 'sitemap.xml', 'terms.html', 'value.html', 'transformation.html', 'workshop.html', ...require('../tests/legacy-redirects.json').map(r=>r.file)];
const extensions = { media: new Set(['.mp4', '.vtt']), boek: new Set(['.pdf']), assets: new Set(['.js', '.css']), img: new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.svg', '.ico']), books: new Set(['.pdf', '.jpg', '.jpeg', '.png', '.webp']) };
if (destination !== path.join(root,'dist') || path.dirname(out)!==root || path.basename(out)!=='.dist-build-'+process.pid) throw new Error('Unsafe output directory');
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
for (const file of files) copy(path.join(root, file), file);
for (const file of ['sei-aanpak.html', 'voor-wie.html', 'assets/fonts/hanken-grotesk-latin.woff2', 'assets/fonts/hanken-grotesk-OFL.txt']) {
  copy(path.join(root, file), file);
}
// One maintained product document; preserve existing NL/FR and hash links on the old route.
copy(path.join(root,'executive-radar/index.html'),'baies-dev/index.html');
function walk(folder, relative, allowed) {
  for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
    const source = path.join(folder, item.name), rel = path.join(relative, item.name);
    if (item.isSymbolicLink()) throw new Error(`Symbolic link rejected: ${rel}`);
    if (item.isDirectory()) walk(source, rel, allowed);
    else if (allowed.has(path.extname(item.name).toLowerCase())) copy(source, rel);
  }
}
for (const [dir, allowed] of Object.entries(extensions)) walk(path.join(root, dir), dir, allowed);
require('./orion-french.cjs').writeFrenchOrion(out);
require('./sei-languages.cjs').writeSeiLanguages(out);
assertPublicArtifact(out);
fs.renameSync(out,destination);
console.log(`Built ${count} website files in dist/ (public-content policy passed)`);
} catch(error) {
  fs.rmSync(out,{recursive:true,force:true});
  throw error;
}
