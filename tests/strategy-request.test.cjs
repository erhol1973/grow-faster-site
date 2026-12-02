const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {randomUUID} = require('node:crypto');
const {PGlite} = require('@electric-sql/pglite');

test('strategy intake stores private, valid requests once and limits repeated submissions', async () => {
  const db = new PGlite();
  try {
    await db.exec('create role anon; create role authenticated; create schema private');
    await db.exec(fs.readFileSync('supabase/migrations/20261202_strategy_request.sql', 'utf8'));
    await db.exec('set role anon');
    const submit = async (id, question) => (await db.query(
      'select public.submit_strategy_request($1,$2,$3,$4) as accepted',
      [id,'leader@example.invalid',question,'nl'])).rows[0].accepted;
    const id = randomUUID();
    assert.equal(await submit(id,'Planning?'),true);
    assert.equal(await submit(id,'Planning?'),true);
    assert.equal(await submit(id,'Other?'),false);
    await assert.rejects(submit(randomUUID(),' '),{code:'22023'});
    await assert.rejects(db.query('select * from private.strategy_requests'),{code:'42501'});
    for (let i = 0; i < 3; i++) assert.equal(await submit(randomUUID(),'Other?'),true);
    await assert.rejects(submit(randomUUID(),'Other?'),/Too many requests/);
    await db.exec('reset role');
    assert.equal((await db.query('select count(*)::int as n from private.strategy_requests')).rows[0].n,4);
  } finally {
    await db.close();
  }
});
