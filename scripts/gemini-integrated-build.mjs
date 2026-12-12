import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { setTimeout as delay } from 'node:timers/promises';

const require = createRequire(import.meta.url);
const { assertSeiPublicSurface, publicFiles } = require('./sei-public-surface.cjs');
const { assertPublicArtifact } = require('./baies-dev-public-policy.cjs');
const { scan } = require('./security.cjs');
const { integratedHeader } = require('./site-navigation.cjs');
import { prepareContentMedia } from './content-media.mjs';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const design = path.join(root, 'gemini');
const { transformSync } = createRequire(path.join(design, 'package.json'))('esbuild');
const base = path.join(root, 'dist');
const baseline = path.join(root, '.gemini-base');
const candidate = path.join(root, `.gemini-dist-${process.pid}`);
if ([base, baseline, candidate].some(directory => path.dirname(directory) !== root)) {
  throw new Error('Publicatiepaden vallen buiten het project');
}
const routes = new Map([
  ['index.html', 'home'],
  ['fr/index.html', 'home@fr'],
  ['en/index.html', 'home@en'],
  ['uitdagingen/index.html', 'uitdagingen'],
  ['fr/defis/index.html', 'uitdagingen@fr'],
  ['en/challenges/index.html', 'uitdagingen@en'],
  ['diensten/index.html', 'diensten'],
  ['framework/index.html', 'framework'],
  ['uitvoering-resultaat/index.html', 'resultaten'],
  ['inzichten/index.html', 'inzichten'],
  ['executive-journal/index.html', 'journal'],
  ['tools/prioriteitenkompas/index.html', 'tools'],
]);

const vite = path.join(design, 'node_modules', 'vite', 'bin', 'vite.js');
const read = file => fs.readFile(file, 'utf8');
const fileAt = (directory, file) => path.join(directory, file);
const addFiles = async (directory, target, pattern, expected) => {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  if (!entries.length || entries.some(entry => !entry.isFile() || !pattern.test(entry.name))) {
    throw new Error('Onverwachte bestanden voor ' + target);
  }
  const names = entries.map(entry => entry.name).sort();
  if (expected && JSON.stringify(names) !== JSON.stringify([...expected].sort())) throw Error('Onverwachte fotolijst');
  await fs.mkdir(fileAt(candidate, target), { recursive: true });
  await Promise.all(names.map(name => fs.copyFile(fileAt(directory, name), fileAt(candidate, path.join(target, name)))));
  return names.map(name => target + '/' + name);
};

try {
  execFileSync(process.execPath, [fileAt(root, 'scripts/build-orion-demo.cjs'), '--check'], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [fileAt(root, 'scripts/build.cjs'), '--gemini-base'], { cwd: root, stdio: 'inherit' });
  const evidence = {};
  for (const [file,id] of [['framework/index.html','digitalisering-in-cijfers'],['uitvoering-resultaat/index.html','productiviteit-in-cijfers']]) {
    const source = await read(fileAt(baseline,file));
    const section = source.match(new RegExp('<section\\b[^>]*\\bid="'+id+'"[^>]*>([\\s\\S]*?)</section>'));
    if (!section?.[1].includes('<meter ')) throw Error('Gevalideerde bewijssectie ontbreekt: '+id);
    evidence[id] = section[1];
  }
  await fs.writeFile(fileAt(design,'src/data/verified-evidence.generated.json'),JSON.stringify(evidence));
  // Photos uploaded in the content editor (content/media) become web-sized WebP files.
  const contentImages = fileAt(root, '.content-images');
  const contentPhotos = await prepareContentMedia(root, contentImages);
  execFileSync(process.execPath, [vite, 'build'], { cwd: design, stdio: 'inherit' });
  execFileSync(process.execPath, [vite, 'build', '--ssr', 'src/entry-server.tsx'], { cwd: design, stdio: 'inherit' });
  await fs.cp(baseline, candidate, { recursive: true, errorOnExist: true, force: false });
  const { render } = await import(pathToFileURL(fileAt(design, '.ssr/entry-server.js')));
  const shell = await read(fileAt(design, 'dist/index.html'));
  const assetTags = shell.match(/<(?:script\b[^>]*\bsrc="\/assets\/gemini\/[^"]+"[^>]*><\/script>|link\b[^>]*\bhref="\/assets\/gemini\/[^"]+"[^>]*>)/g);
  if (!assetTags?.some(tag => tag.startsWith('<script')) || !assetTags.some(tag => tag.startsWith('<link'))) {
    throw new Error('Gemini heeft geen complete clientbundel');
  }
  const sitePhotos = JSON.parse(await read(fileAt(design,'image-manifest.json')));
  if (sitePhotos.some(photo => photo.file.startsWith('content-'))) throw Error('Naam content-… is voorbehouden aan geüploade foto’s');
  const photos = [...sitePhotos, ...contentPhotos];
  const extra = [
    ...await addFiles(fileAt(design,'dist/assets/gemini'), 'assets/gemini', /^[\w.-]+\.(?:css|js)$/),
    ...await addFiles(fileAt(design,'web-images'), 'img/gemini', /^[\w.-]+\.webp$/, sitePhotos.map(photo => photo.file)),
    ...(contentPhotos.length ? await addFiles(contentImages, 'img/gemini', /^content-[a-z0-9-]+\.webp$/, contentPhotos.map(photo => photo.file)) : []),
  ];
  const knownPhotos = new Set(photos.map(photo => photo.file));
  const homepageAssets = [];
  let homepageGzip = 0;
  for (const extension of ['css','js']) {
    const shared = await read(fileAt(candidate, 'assets/gf-navigation.'+extension));
    const home = await read(fileAt(design, 'home/home.'+extension));
    const bytes = Buffer.from(transformSync(home+'\n'+shared, {loader:extension,minify:true}).code);
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0,12);
    const file = 'assets/gemini/home-'+hash+'.'+extension;
    await fs.writeFile(fileAt(candidate,file),bytes);
    extra.push(file);
    homepageGzip += gzipSync(bytes).length;
    homepageAssets.push(extension === 'css' ? '<link rel="stylesheet" href="/'+file+'">' : '<script defer src="/'+file+'"></script>');
  }
  // Budget 4.850 (was 4.400): sponsorbesluit 11-12-2026 voor de bewegende hero; zie docs/testplan/2026-12-11-homepage-hero-beweging.md.
  if (homepageGzip > 4850) throw Error('Homepage CSS en JS: '+homepageGzip+' gzip-bytes overschrijden het budget van 4850');
  for (const [file, route] of routes) {
    const target = fileAt(candidate, file);
    const original = await read(target);
    const head = original.match(/<head>\s*([\s\S]*?)<\/head>/)?.[1];
    if (!head) throw new Error('Ontbrekende metadata: ' + file);
    const evidenceCss = head.match(/<link rel="stylesheet" href="\/assets\/sei-evidence\.css[^"]*">/)?.[0] ?? '';
    const metadata = head.split(/\r?\n/).map(line => line.trim()).flatMap(line => {
      if (/^<title>[^<>]*<\/title>$/.test(line) ||
          /^<meta (?:charset|name|property|content)="[^"<>]*"(?: (?:content)="[^"<>]*")?>$/.test(line) ||
          /^<link rel="(?:canonical|alternate|icon)"(?: (?:hreflang|href|type)="[^"<>]*")*>$/.test(line)) return [line];
      const structured = /^<script type="application\/ld\+json">([^<]*)<\/script>$/.exec(line);
      if (!structured) return [];
      const json = JSON.stringify(JSON.parse(structured[1])).replaceAll("<", "\\u003c");
      return ['<script type="application/ld+json">' + json + '</script>'];
    }).join('\n');
    const [page, locale = 'nl'] = route.split('@');
    let markup = render(page, locale);
    for (const [, used] of markup.matchAll(/<img\b[^>]*\bsrc="\/img\/gemini\/([^"]+)"/g)) {
      if (!knownPhotos.has(used)) throw Error('Foto bestaat niet op de website: /img/gemini/' + used + ' (' + file + ')');
    }
    const navigation = integratedHeader(file, original, markup);
    for (const {file: imageFile,width,height} of photos) {
      markup = markup.replace(new RegExp('<img\\b([^>]*?)\\bsrc="/img/gemini/'+imageFile.replaceAll('.','\\.')+'"([^>]*?)\\/>','g'), (tag, before, after) => {
        const attrs = (before+after).replace(/\s+(?:width|height)="[^"]*"/g,'');
        return '<img '+attrs.trim()+' src="/img/gemini/'+imageFile+'" width="'+width+'" height="'+height+'"/>';
      });
    }
    const isHome = page === 'home';
    const lang = file.startsWith('fr/') ? 'fr-BE' : file.startsWith('en/') ? 'en-GB' : 'nl-BE';
    const resources = isHome ? homepageAssets : assetTags;
    await fs.writeFile(target, '<!doctype html>\n<html lang="'+lang+'"><head>\n'+metadata+'\n'+resources.join('\n')+'\n'+evidenceCss+
      '\n'+(isHome ? '' : navigation.tags)+'\n</head><body>'+navigation.header+'\n<div id="root">'+markup+'</div></body></html>\n');
  }
  // Keep the existing endpoint and fallback. Explain the two fields alongside the existing contact route.
  const contactFile = fileAt(candidate,'contact/index.html');
  const contact = await read(contactFile);
  const footer = '</main>';
  if (!contact.includes(footer)) throw new Error('Contactstructuur gewijzigd');
  await fs.writeFile(contactFile, contact.replace(footer,`<section class="shell editorial route-row" id="gegevens"><div><h2>Uw gegevens bij deze aanvraag</h2><p>We gebruiken uw e-mailadres en strategische vraag om uw aanvraag te behandelen en te beantwoorden. Deel geen vertrouwelijke of gevoelige gegevens in het formulier. Voor vragen over uw gegevens kunt u mailen naar <a href="mailto:info@grow-faster.be">info@grow-faster.be</a>.</p></div></section>\n${footer}`));
  assertSeiPublicSurface(candidate, extra);
  assertPublicArtifact(candidate);
  const findings = scan(candidate);
  if (findings.length) throw Error(findings.join('\n'));
  await fs.rm(base, { recursive:true, force:true });
  for (let attempt = 0;; attempt++) {
    try {
      await fs.rename(candidate, base);
      break;
    } catch (error) {
      if (attempt === 5 || !['EPERM','EBUSY'].includes(error.code)) throw error;
      await delay(150 * (attempt + 1));
    }
  }
  console.log(`Gemini-kandidaat: ${routes.size} pagina's, ${publicFiles.length + extra.length} bestanden, publicatie- en veiligheidscontrole geslaagd`);
  console.log(`Homepage: ${homepageGzip}/4850 gzip-bytes voor CSS en JavaScript`);
} catch (error) {
  await fs.rm(candidate, { recursive:true, force:true });
  throw error;
} finally {
  await fs.rm(baseline, { recursive:true, force:true });
}
