'use strict';
const {test,before,after}=require('node:test'),assert=require('node:assert/strict'),http=require('node:http');
const {createServer}=require('../scripts/server.cjs');
const {vervallen}=require('./adressen.json');
let server,base;
before(async()=>{server=createServer({compress:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port});
after(()=>new Promise(r=>{server.closeAllConnections();server.close(r)}));
test('de voorvertoning geeft pagina\'s, stijl, beelden en lettertypes met het juiste type',async()=>{
  for(const [route,type] of [['/','text/html'],['/demo/','text/html'],['/assets/site.css','text/css'],['/assets/site.js','text/javascript'],['/img/hero-1600.avif','image/avif'],['/fonts/source-serif-4-600.woff2','font/woff2']]){
    const r=await fetch(base+route);assert.equal(r.status,200,route);assert.ok(r.headers.get('content-type').startsWith(type),route);assert.equal(r.headers.get('x-content-type-options'),'nosniff');await r.arrayBuffer();
  }
});
test('een map zonder schuine streep verwijst door, zoals GitHub Pages',async()=>{const r=await fetch(base+'/loodgieter',{redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),'/loodgieter/')});
test('de vroegere pagina\'s geven een 404 met uitleg',async()=>{for(const route of vervallen){const r=await fetch(base+route);assert.equal(r.status,404,route);assert.match(await r.text(),/Deze pagina bestaat niet meer/)}});
test('alleen lezen mag, en niemand komt buiten de map',async()=>{
  assert.equal((await fetch(base+'/',{method:'POST'})).status,405);
  const status=await new Promise((r,f)=>http.get({host:'127.0.0.1',port:server.address().port,path:'/..%2f..%2fpackage.json'},a=>{a.resume();r(a.statusCode)}).on('error',f));
  assert.ok([400,403,404].includes(status));
  assert.equal((await fetch(base+'/%00')).status,400);
});
