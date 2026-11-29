'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {chromium} = require('playwright');
const {readReleaseHeadings} = require('../scripts/verify-production.cjs');

test('production heading checks use the localized release source and reject ambiguous headings', async t => {
  const sourceRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'release-heading-'));
  t.after(() => fs.rmSync(sourceRoot, {recursive:true, force:true}));
  const homepages = {
    'index.html': '<h1 id="hero-title">Een nieuwe <span>strategische</span><br>vraag</h1>',
    'fr/index.html': '<h1 class="hero" id="hero-title">Une question&nbsp;&eacute;clair</h1>',
    'en/index.html': "<h1 id='hero-title'>Plan &amp; act</h1>",
  };
  for (const [file, html] of Object.entries(homepages)) {
    const absolute = path.join(sourceRoot, file);
    fs.mkdirSync(path.dirname(absolute), {recursive:true});
    fs.writeFileSync(absolute, html);
  }

  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  assert.deepEqual(await readReleaseHeadings(page, sourceRoot), {
    '/': 'Een nieuwe strategische vraag',
    '/fr/': 'Une question éclair',
    '/en/': 'Plan & act',
  });

  const english = path.join(sourceRoot, 'en/index.html');
  fs.appendFileSync(english, '<h1 id="hero-title">Another heading</h1>');
  await assert.rejects(readReleaseHeadings(page, sourceRoot), /Expected one release source heading at \/en\//);
  fs.writeFileSync(english, '<h1 id="hero-title">&nbsp;</h1>');
  await assert.rejects(readReleaseHeadings(page, sourceRoot), /Expected one release source heading at \/en\//);
});
