const {test}=require('node:test');
const assert=require('node:assert/strict');
const {summarize,routes,REQUESTS_PER_WORKER}=require('../scripts/load.cjs');
const sample=(latencyMs=20,status=200,expected=200)=>({route:'/about.html',latencyMs,status,expected});
test('load policy accepts valid responses, including an expected negative 404',()=>{
  const result=summarize([sample(),{...sample(25,404,404),route:'/missing.html'}],['/about.html','/missing.html']);
  assert.deepEqual(result.violations,[]);assert.equal(result.errors,0);
});
test('load policy fails wrong statuses, timeout samples and invalid measurements',()=>{
  for(const s of [sample(20,500),sample(5001,0),sample(NaN),sample(-1)])assert.ok(summarize([s],['/about.html']).violations.length);
});
test('load policy fails empty runs and missing required routes',()=>{
  assert.ok(summarize([],['/about.html']).violations.length);
  assert.deepEqual(summarize([sample()],['/about.html','/coherence.html']).missingRoutes,['/coherence.html']);
});
test('95th percentile uses the agreed nearest rank and blocks a slow run',()=>{
  const samples=Array.from({length:20},(_,i)=>sample(i+1));
  assert.equal(summarize(samples,['/about.html'],19).p95Ms,19);
  assert.deepEqual(summarize(samples,['/about.html'],19).violations,[]);
  assert.ok(summarize(samples,['/about.html'],18).violations.length);
  for(const limit of [0,-1,Infinity,NaN])assert.throws(()=>summarize(samples,['/about.html'],limit),RangeError);
});
test('load scenarios cover all public language routes and the retired routes',()=>{
  for(const route of ['/','/fr/','/en/','/contact/','/fr/contact/','/en/contact/','/assets/sei-homepage.css','/assets/fonts/hanken-grotesk-latin.woff2'])assert.ok(routes.some(r=>r.route===route&&r.status===200));
  for(const route of require('../scripts/sei-public-surface.cjs').retiredRoutes)assert.ok(routes.some(r=>r.route===route&&r.status===404));
  assert.equal(new Set(routes.map(r=>r.route)).size,routes.length);
});
test('load scenarios cover every primary locale destination',()=>{
  for(const [route] of Object.values(require('./navigation-cases.json').publicPrimary).flat()) {
    assert.ok(routes.some(entry=>entry.route===route&&entry.status===200), route);
  }
});
test('every worker reaches every load route at least once without lowering the original request minimum',()=>{
  assert.ok(REQUESTS_PER_WORKER>=36);assert.ok(REQUESTS_PER_WORKER>=routes.length);
});
