'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');

const dist = path.join(__dirname, '../dist');
const chapterStarts = [4, 11, 17, 24, 31];

function readPage(route) {
  return fs.readFileSync(path.join(dist, route, 'index.html'), 'utf8');
}

function pageLinks(html) {
  return Array.from(html.matchAll(/<a\b[^>]*\bhref="([^"]*#ej-page-(\d+))"/g),
    ([, href, number]) => ({href, number:Number(number)}));
}

for (const [locale, prefix] of [['nl-BE', '/'], ['en-GB', '/en/'], ['fr-BE', '/fr/']]) {
  test(locale + ' opens the complete November issue from the portal without an account', () => {
    const route = prefix + 'executive-journal/';
    const home = readPage(prefix);
    assert.ok(home.includes('href="' + route + '"'), 'homepage link to the local portal');
    const portal = readPage(route);
    const cover = portal.match(/<article\b[^>]*\bid="cover"[^>]*>[\s\S]*?<\/article>/);
    assert.ok(cover, 'issue cover in portal');
    assert.match(cover[0], /<time\b[^>]*datetime="2026-11"/);
    const read = pageLinks(cover[0]).find(link => link.number === 1);
    assert.ok(read, 'cover links directly to the first printed page');
    const readerUrl = new URL(read.href, 'https://grow-faster.be' + route);
    assert.equal(readerUrl.origin, 'https://grow-faster.be');
    const issue = readPage(readerUrl.pathname);
    assert.match(issue, new RegExp('<html\\b[^>]*lang="' + locale + '"'));
    const reader = issue.match(/<section\b[^>]*\bdata-journal-reader\b[^>]*>[\s\S]*?<\/section>/);
    assert.ok(reader, 'full edition served in HTML');
    assert.doesNotMatch(reader[0].split('>')[0], /\bhidden\b/);
    assert.doesNotMatch(reader[0], /<(?:dialog|form)\b|data-journal-(?:login|register)\b/);

    const pages = [...reader[0].matchAll(/<article\b([^>]*\bdata-journal-page\b[^>]*)>([\s\S]*?)<\/article>/g)];
    const ids = pages.map(([, attrs]) => /\bid="([^"]+)"/.exec(attrs)?.[1]);
    assert.deepEqual(ids, Array.from({length:33}, (_, i) => 'ej-page-' + (i + 1)));
    for (const [index, [, attrs, body]] of pages.entries()) {
      assert.match(body, /<h2\b[^>]*>[^<\s][\s\S]*?<\/h2>/, ids[index] + ' has a headline');
      assert.match(body, /<p\b[^>]*>\s*\S/, ids[index] + ' contains editorial text');
      if (index < 3) {
        assert.ok(attrs.includes('data-kind="' + ['cover', 'intro', 'contents'][index] + '"'), ids[index]);
      }
    }
    const targets = pageLinks(pages[2][2]).map(link => link.number);
    assert.deepEqual(targets, chapterStarts, 'printed contents links all five chapters');
    for (const target of targets) assert.match(pages[target - 1][1], /data-kind="chapter"/);
    for (const [html, location] of [[portal, route], [issue, readerUrl.pathname]]) {
      for (const link of pageLinks(html)) {
        const target = new URL(link.href, 'https://grow-faster.be' + location);
        assert.equal(target.pathname, readerUrl.pathname, link.href);
        assert.ok(ids.includes(target.hash.slice(1)), link.href + ' resolves to a printed page');
      }
    }
  });
}
