const { test } = require('node:test');
const assert = require('node:assert/strict');
const { verifyDestination } = require('../scripts/verify-production.cjs');

test('public navigation reports the actual response and expected page identity', async () => {
  const page = {
    evaluate: async () => ({language:'nl-BE', canonical:'https://grow-faster.be/'}),
    url: () => 'https://grow-faster.be/',
  };
  const expectedRoute = '/en/services/#diagnose-start';
  const evidence = {
    route: expectedRoute,
    status: 503,
    finalUrl: 'https://grow-faster.be/',
    language: 'nl-BE',
    expectedLanguage: 'en-GB',
    canonical: 'https://grow-faster.be/',
    expectedCanonical: 'https://grow-faster.be/en/services/',
    release: process.env.GITHUB_SHA ?? 'local',
  };
  await assert.rejects(
    verifyDestination(page, {status: () => 503}, 'https://grow-faster.be', expectedRoute, 'en-GB'),
    {message: 'Unexpected published page ' + JSON.stringify(evidence)},
  );
});
