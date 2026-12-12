// Content editor for the homepage (Pages CMS, sponsor decision 12 Dec 2026).
// The sponsor edits content/home/<language>.json and uploads photos to content/media; the build converts the photos.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
const locales = ['nl', 'fr', 'en'];
const content = Object.fromEntries(locales.map(locale => [locale, JSON.parse(fs.readFileSync(path.join(root, 'content/home', locale + '.json'), 'utf8'))]));
const config = fs.readFileSync(path.join(root, '.pages.yml'), 'utf8');
const shape = {
  hero: ['kicker', 'title', 'lead', 'action', 'photoAlt'],
  pillars: ['title', 'text'],
  questions: ['kicker', 'title', 'text'],
  approach: ['kicker', 'title', 'text', 'photo', 'photoAlt'],
  case: ['kicker', 'title', 'text', 'photo', 'photoAlt'],
  about: ['kicker', 'title', 'text', 'points', 'photo', 'photoAlt'],
  techniques: ['kicker', 'title', 'methods'],
  contact: ['kicker', 'title', 'text', 'mailPrompt', 'audience', 'card', 'form'],
};

test('every homepage language has the same editable fields and every field is in the editor configuration', () => {
  for (const locale of locales) {
    const home = content[locale];
    assert.deepEqual(Object.keys(home), Object.keys(shape), locale);
    for (const [section, keys] of Object.entries(shape)) {
      const items = Array.isArray(home[section]) ? home[section] : [home[section]];
      for (const item of items) for (const key of Object.keys(item)) assert.ok(keys.includes(key), locale + ' ' + section + '.' + key);
      for (const key of keys) assert.match(config, new RegExp('- name: ' + key + '\\n'), 'editor field ' + key);
    }
    assert.equal(home.pillars.length, 3, locale);
    assert.equal(home.techniques.methods.length, 4, locale);
    for (const value of [home.hero.title, home.questions.text, home.approach.text, home.contact.form]) assert.ok(value.trim(), locale);
    assert.match(config, new RegExp('path: content/home/' + locale + '\\.json\\n'));
  }
  assert.match(config, /\nmedia:\n {2}input: content\/media\n {2}output: \/content\/media\n/);
});

test('photo paths point to an existing site photo or an upload in content/media', () => {
  const sitePhotos = new Set(require('../gemini/image-manifest.json').map(photo => photo.file));
  for (const locale of locales) {
    for (const section of ['approach', 'case', 'about']) {
      const photo = content[locale][section].photo;
      if (!photo) continue;
      const site = /^\/img\/gemini\/([\w.-]+\.webp)$/.exec(photo);
      if (site) assert.ok(sitePhotos.has(site[1]), photo);
      else {
        assert.match(photo, /^\/content\/media\/.+\.(?:jpe?g|png|webp)$/i);
        assert.ok(fs.existsSync(path.join(root, photo)), photo);
      }
      assert.ok(content[locale][section].photoAlt.trim().length > 10, locale + ' ' + section + ' needs a photo description');
    }
  }
});

test('the slug rule for uploads is the same in the build and in the page', () => {
  const rule = source => /function mediaSlug\([^)]*\)[^{]*\{\s*return ([^\n]+)\n/.exec(source)[1].trim();
  assert.equal(rule(fs.readFileSync(path.join(root, 'gemini/src/data/homepageLocales.ts'), 'utf8')),
    rule(fs.readFileSync(path.join(root, 'scripts/content-media.mjs'), 'utf8')));
});

test('uploaded photos become web-sized WebP files without camera metadata; missing or tiny photos stop the build', async () => {
  const sharp = require('sharp');
  const { prepareContentMedia, mediaSlug } = await import('../scripts/content-media.mjs');
  assert.equal(mediaSlug('Twee Mensen – Overleg Été'), 'twee-mensen-overleg-ete');
  const site = fs.mkdtempSync(path.join(os.tmpdir(), 'content-media-'));
  const output = path.join(site, '.content-images');
  fs.mkdirSync(path.join(site, 'content/home'), { recursive: true });
  fs.mkdirSync(path.join(site, 'content/media'), { recursive: true });
  const write = photo => fs.writeFileSync(path.join(site, 'content/home/nl.json'), JSON.stringify({ approach: { photo } }));
  await sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#355' } })
    .withExif({ IFD0: { Artist: 'Test camera' } }).jpeg().toFile(path.join(site, 'content/media/Groot Overleg.jpg'));
  write('/content/media/Groot Overleg.jpg');
  const [photo] = await prepareContentMedia(site, output);
  assert.equal(photo.file, 'content-groot-overleg.webp');
  assert.deepEqual([photo.width, photo.height], [1600, 1067]);
  const meta = await sharp(path.join(output, photo.file)).metadata();
  assert.equal(meta.format, 'webp');
  assert.equal(meta.exif, undefined);
  assert.ok(photo.bytes < 400 * 1024);

  write('/content/media/bestaat-niet.jpg');
  await assert.rejects(prepareContentMedia(site, output), /Foto ontbreekt/);
  await sharp({ create: { width: 300, height: 200, channels: 3, background: '#355' } }).png().toFile(path.join(site, 'content/media/klein.png'));
  write('/content/media/klein.png');
  await assert.rejects(prepareContentMedia(site, output), /te klein/);
  write('');
  assert.deepEqual(await prepareContentMedia(site, output), []);
  assert.equal(fs.existsSync(output), false);
  fs.rmSync(site, { recursive: true, force: true });
});
