const test = require('node:test');
const assert = require('node:assert/strict');

const origin = 'https://review.grow-faster-site.pages.dev';
const handler = import('../supabase/functions/contact-request/logic.mjs').then(({previewContactHandler}) =>
  previewContactHandler(value => value === origin, request => request.headers.get('apikey') === 'test-only'),
);

const input = {
  email: 'directie@example.com',
  result: 'Offertes duren langer dan vijf dagen.',
  decision: 'Mag verkoop de uitzondering zelf goedkeuren?',
  lang: 'nl',
  source: 'erp',
  device: 'mobile',
  requestId: '4a819681-8898-4cfd-8628-c6db6eaaed23',
  website: '',
};
function request({data = input, headers = {}, method = 'POST', raw} = {}) {
  const requestHeaders = {origin, apikey: 'test-only', 'content-type': 'application/json', ...headers};
  return new Request('https://test.example.com/contact-request', {
    method,
    headers: requestHeaders,
    ...(method === 'POST' && {body: raw ?? JSON.stringify(data)}),
  });
}

test('the preview prepares a localized confirmation for a synthetic intake', async () => {
  const receive = await handler;
  for (const [lang, opening] of [['nl', 'Bedankt'], ['fr', 'Merci'], ['en', 'Thank you']]) {
    const response = await receive(request({data: {...input, lang}}));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('access-control-allow-origin'), origin);
    const reply = await response.json();
    assert.equal(reply.ok, true);
    assert.equal(reply.preview, true);
    assert.ok(reply.confirmation.text.startsWith(opening));
    for (const answer of [input.result, input.decision, 'Erlend Hollebosch']) {
      assert.ok(reply.confirmation.text.includes(answer), answer);
    }
    assert.ok(!JSON.stringify(reply).includes(input.email));
  }
});

test('preview rejects real addresses, unbounded payloads and non-allowlisted groups', async () => {
  const receive = await handler;
  for (const patch of [
    {email:'visitor@company.com'}, {email:'a@example.com,b@example.com'}, {website:'bot'},
    {result:' '}, {decision:'a'.repeat(1001)}, {lang:'de'}, {source:'free text'}, {device:'unknown'},
    {requestId:'anonymous'}, {result:'Hello\u0000world'},
  ]) {
    const response = await receive(request({data: {...input, ...patch}}));
    assert.equal(response.status, 400, JSON.stringify(patch).slice(0, 100));
    assert.deepEqual(await response.json(), {error:'input'});
  }
  assert.equal((await receive(request({raw:' '.repeat(14001)}))).status, 400);
});

test('test credentials and CORS are independent of method and validation', async () => {
  const receive = await handler;
  const denied = await receive(request({headers:{origin:'https://grow-faster.be'}}));
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get('access-control-allow-origin'), null);
  assert.equal((await receive(request({headers:{apikey:''}}))).status, 401);
  assert.equal((await receive(request({method:'GET'}))).status, 405);
  assert.equal((await receive(request({headers:{'content-type':'text/plain'}}))).status, 415);
  const preflight = await receive(request({method:'OPTIONS',headers:{apikey:''}}));
  assert.equal(preflight.status, 204);
  assert.match(preflight.headers.get('access-control-allow-headers'), /apikey/);
});