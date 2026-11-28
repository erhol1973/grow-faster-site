const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');

test('the built homepage includes the SEI announcement in three languages', () => {
  const page = readFileSync('dist/index.html', 'utf8');
  const announcement = page.match(/<section class="sei-announcement"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(announcement);
  assert.match(announcement, /<p lang="nl"[^>]*><strong>Grow Faster kiest voor Strategy Execution Intelligence/);
  assert.match(announcement, /<p lang="fr"[^>]*><strong>Grow Faster se concentre sur la Strategy Execution Intelligence/);
  assert.match(announcement, /<details lang="en">\s*<summary>Read this update in English<\/summary>/);
  assert.match(page, /assets\/sei-announcement\.css/);
});
