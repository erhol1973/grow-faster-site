// Photos uploaded in the content editor (Pages CMS) land in content/media as JPG, PNG or WebP.
// The build converts every photo that the content files use into a web-sized WebP named content-<slug>.webp,
// strips camera metadata (EXIF, GPS) and returns manifest entries in the same shape as gemini/image-manifest.json.
// Sponsor decision 12 Dec 2026: the sponsor edits homepage texts and photos himself.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const MAX_WIDTH = 1600;
export const MAX_BYTES = 400 * 1024;

/** Same slug rule as photoFile() in gemini/src/data/homepageLocales.ts. */
export function mediaSlug(name) {
  return name.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'foto';
}

function collectPhotos(value, found) {
  if (typeof value === 'string') {
    const match = /^\/?content\/media\/(.+\.(?:jpe?g|png|webp))$/i.exec(value.trim());
    if (match) found.add(match[1]);
  } else if (Array.isArray(value)) value.forEach(item => collectPhotos(item, found));
  else if (value && typeof value === 'object') Object.values(value).forEach(item => collectPhotos(item, found));
  return found;
}

async function contentFiles(directory) {
  const entries = await fs.readdir(directory, { recursive: true, withFileTypes: true });
  return entries.filter(entry => entry.isFile() && entry.name.endsWith('.json')).map(entry => path.join(entry.parentPath, entry.name));
}

/** Converts the used uploads; returns [{file, bytes, width, height}]. */
export async function prepareContentMedia(root, output) {
  const content = path.join(root, 'content');
  const used = new Set();
  for (const file of await contentFiles(content)) collectPhotos(JSON.parse(await fs.readFile(file, 'utf8')), used);
  await fs.rm(output, { recursive: true, force: true });
  if (!used.size) return [];
  const sharp = require('sharp');
  await fs.mkdir(output, { recursive: true });
  const photos = [];
  const names = new Map();
  for (const relative of [...used].sort()) {
    const source = path.join(content, 'media', relative);
    if (path.relative(path.join(content, 'media'), source).startsWith('..')) throw Error('Fotopad buiten content/media: ' + relative);
    await fs.access(source).catch(() => { throw Error('Foto ontbreekt in content/media: ' + relative); });
    const file = 'content-' + mediaSlug(relative.replace(/\.[^.]+$/, '')) + '.webp';
    if (names.has(file) && names.get(file) !== relative) throw Error('Twee foto’s krijgen dezelfde naam: ' + relative + ' en ' + names.get(file));
    names.set(file, relative);
    const target = path.join(output, file);
    const info = await sharp(source).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 80 }).toFile(target);
    if (info.size > MAX_BYTES) {
      await sharp(source).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 62 }).toFile(target);
    }
    const { size } = await fs.stat(target);
    if (size > MAX_BYTES) throw Error('Foto blijft te groot na verkleinen (' + Math.round(size / 1024) + ' kB): ' + relative);
    if (info.width < 640) throw Error('Foto te klein voor de website (minimaal 640 pixels breed): ' + relative);
    photos.push({ file, bytes: size, width: info.width, height: info.height });
  }
  return photos;
}
