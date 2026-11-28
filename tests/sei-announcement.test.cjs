const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');

test('the historical homepage clearly identifies itself in three languages', () => {
  const page = readFileSync('dist-reference/home-archief.html', 'utf8');
  const announcement = page.match(/<section class="sei-announcement"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(announcement);
  assert.match(announcement, /<p lang="nl"[^>]*><strong>Archief van het vorige aanbod/);
  assert.match(announcement, /<p lang="fr"[^>]*><strong>Archives de l’ancienne offre/);
  assert.match(announcement, /<details lang="en">\s*<summary>Read this notice in English<\/summary>/);
  assert.match(page, /assets\/sei-announcement\.css/);
});
