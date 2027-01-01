'use strict';
// Controleert het gebouwde pakket in dist/: precies de afgesproken pagina's, werkende links, geen oude inhoud en geen beloftes die we niet waarmaken.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {paginas,gaszin,HOST}=require('../site/paginas.cjs');
const vakken=require('../site/vakken.cjs');
const {build,doorverwijzingen}=require('../scripts/build.cjs');
const {scanPublicArtifact}=require('../scripts/baies-dev-public-policy.cjs');
const {vervallen}=require('./adressen.json');
const dist=path.resolve(__dirname,'../dist');
const lees=f=>fs.readFileSync(path.join(dist,f),'utf8');
const bestand=pad=>pad.slice(1)+(pad.endsWith('/')?'index.html':'');
const alle=paginas.map(p=>({...p,html:lees(bestand(p.pad))}));
const tekst=html=>html.replace(/<\/?(?:span|a|b)\b[^>]*>/g,'').replace(/<[^>]+>/g,' ').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\s+/g,' ');
const lijst=(map,basis='')=>fs.readdirSync(map,{withFileTypes:true}).flatMap(e=>e.isDirectory()?lijst(path.join(map,e.name),basis+e.name+'/'):[basis+e.name]);

test('het pakket bevat precies de pagina\'s van WerQ en niets van de vroegere site',()=>{
  const html=lijst(dist).filter(f=>f.endsWith('.html')).sort();
  assert.deepEqual(html,[...paginas.map(p=>bestand(p.pad)),'404.html',...Object.keys(doorverwijzingen)].sort());
  assert.equal(paginas.length,11);
  for(const pad of vervallen)assert.ok(!fs.existsSync(path.join(dist,bestand(pad))),pad);
  assert.equal(lees('CNAME').trim(),'werq.be');
});
test('elke pagina heeft een eigen titel, beschrijving, canoniek adres, taal en één h1',()=>{
  for(const p of alle){
    assert.match(p.html,/<html lang="nl-BE">/);assert.equal((p.html.match(/<h1\b/g)||[]).length,1,p.pad);
    assert.ok(p.html.includes(`<link rel="canonical" href="${HOST}${p.pad}">`),p.pad);
    assert.ok(p.titel.length<=65,`${p.pad}: titel is ${p.titel.length} tekens`);assert.ok(p.beschrijving.length>=70&&p.beschrijving.length<=220,`${p.pad}: beschrijving is ${p.beschrijving.length} tekens`);
  }
  assert.equal(new Set(alle.map(p=>p.titel)).size,alle.length);assert.equal(new Set(alle.map(p=>p.beschrijving)).size,alle.length);
  const kaart=[...lees('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);assert.deepEqual(kaart,paginas.map(p=>HOST+p.pad));
  assert.match(lees('404.html'),/noindex/);
});
test('de site noemt alleen werq.be; grow-faster.be blijft enkel als mailadres',()=>{
  for(const [naam,inhoud] of [...alle.map(p=>[p.pad,p.html]),...['404.html','sitemap.xml','robots.txt'].map(f=>[f,lees(f)])])assert.doesNotMatch(inhoud,/(?<!@)grow-faster\.be/,naam);
  assert.match(lees('robots.txt'),/^Sitemap: https:\/\/werq\.be\/sitemap\.xml$/m);
});
test('alle interne links, ankers en bestanden bestaan',()=>{
  for(const [naam,html] of [...alle.map(p=>[p.pad,p.html]),['404',lees('404.html')]]){
    const doelen=[...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map(m=>m[1]);
    for(const m of html.matchAll(/srcset="([^"]+)"/g))doelen.push(...m[1].split(',').map(d=>d.trim().split(' ')[0]));
    for(const doel of doelen){
      const [adres,anker]=doel.split('#'),bron=adres.split('?')[0],f=path.join(dist,bestand(bron));
      assert.ok(fs.existsSync(f),`${naam} verwijst naar ${doel}`);
      if(anker)assert.ok(fs.readFileSync(f,'utf8').includes(`id="${anker}"`),`${naam}: anker ${doel}`);
    }
    for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes(`id="${m[1]}"`),`${naam}: #${m[1]}`);
  }
});
test('de site laadt niets van buitenaf en gebruikt geen inline scripts of stijlen',()=>{
  for(const p of alle){
    assert.match(p.html,/Content-Security-Policy/);assert.doesNotMatch(p.html,/<(?:script|img|link|source)\b[^>]*(?:src|srcset|href)="https?:\/\/(?!werq\.be)/);
    assert.doesNotMatch(p.html,/\sstyle="|\son[a-z]+="|<style\b/);assert.doesNotMatch(p.html,/<script(?![^>]*\bsrc=)/);
  }
  assert.doesNotMatch(lees('assets/site.css'),/https?:|@import/);
});
test('geen lege invulplekken, prijzen, garanties of vroegere teksten',()=>{
  for(const p of alle){const t=tekst(p.html);
    assert.doesNotMatch(t,/\[[A-ZÀ-Ü][A-ZÀ-Ü -]{2,}\]|lorem ipsum|undefined|\bNaN\b/,p.pad);
    assert.doesNotMatch(t,/€|\beuro\b|garantie|gegarandeerd|100 ?%|nooit meer een oproep/i,p.pad);
    assert.doesNotMatch(t,/VakBij|Assisto|WORQ|directieteam|Enterprise Coherence|Strategy Execution|HubSpot/i,p.pad);
    assert.ok(!t.includes('\u2014'),p.pad);
  }
});
test('de site zegt eerlijk dat WerQ nog in opbouw is en geen noodlijn is',()=>{
  const t=tekst(alle.find(p=>p.pad==='/').html);
  for(const zin of ['WerQ is in opbouw.','Nog niet voor je echte oproepen.','WerQ is geen noodlijn en kan zich vergissen.','De prijs ligt nog niet vast.','Dat testen we nu nog.'])assert.ok(t.includes(zin),zin);
});
test('de goedgekeurde veiligheidszin bij gas staat er letterlijk',()=>{
  assert.equal(gaszin,'Verlaat meteen het huis. Doe geen licht aan en gebruik geen schakelaars. Bel buiten Fluvius op 0800 65 0 65, of 112 bij brand. Is iemand onwel? Bel 112.');
  assert.equal(tekst(alle.find(p=>p.pad==='/').html).split(gaszin).length-1,2);
});
test('op de demopagina begint het vak leeg, is het verplicht en staat het formulier vóór de uitleg',()=>{
  const html=alle.find(p=>p.pad==='/demo/').html;
  const keuze=html.match(/<select id="vak" name="vak"([^>]*)>(.*?)<\/select>/s);assert.ok(keuze,'vakkeuze ontbreekt');
  assert.match(keuze[1],/\brequired\b/);
  // Een leeg eerste vak: wie niets kiest, mag nooit als loodgieter (of een ander vak) binnenkomen.
  const opties=[...keuze[2].matchAll(/<option([^>]*)>([^<]*)<\/option>/g)].map(m=>[m[1].trim(),m[2]]);
  assert.deepEqual(opties,[['value=""','Kies je vak'],...vakken.map(v=>['',v.naam]),['','Ander vak']]);
  assert.ok(!/\bselected\b/.test(keuze[2]),'geen vak vooraf gekozen');
  // Volgorde in de bron: kop, formulier, uitleg. Zo staat het eerste veld op een gsm op het eerste scherm.
  const plek=['class="diep demo-intro"','<form id="demo-formulier"','class="diep demo-meer"'].map(x=>html.indexOf(x));
  assert.ok(plek.every(i=>i>0)&&plek[0]<plek[1]&&plek[1]<plek[2],plek.join(','));
  // De uitleg is verplaatst, niet weggelaten: de eerlijke zin over de eerste demo's blijft op de pagina.
  const t=tekst(html);for(const zin of ['Je probeert een gewone vraag en een dringende.','We plannen nu de eerste demo\'s met vakmensen in Vlaanderen.'])assert.ok(t.includes(zin),zin);
});
test('elk vak heeft zijn eigen vragen en alleen labels die de app kent',()=>{
  assert.deepEqual(vakken.map(v=>v.slug),['loodgieter','elektricien','verwarming','dakwerker','schrijnwerker','schilder','tuinier']);
  const telwoord={3:'drie',5:'vijf'};
  for(const v of vakken){
    assert.ok(v.oproepen.every(([,l])=>['Gevaar','Dringend','Terugbellen','Offertes'].includes(l)),v.slug);
    assert.ok(v.klus.endsWith(`, ${telwoord[v.vragen.length]} vragen`),v.slug);
    const html=lees(v.slug+'/index.html');for(const q of v.vragen)assert.ok(html.includes(q),q);
  }
});
test('de build weigert onverwachte bestanden en laat dan geen pakket achter',()=>{
  const tijdelijk=fs.mkdtempSync(path.join(os.tmpdir(),'assisto-')),bron=path.join(tijdelijk,'site'),doel=path.join(tijdelijk,'dist');
  try{fs.cpSync(path.resolve(__dirname,'../site'),bron,{recursive:true});build(doel,bron);assert.deepEqual(scanPublicArtifact(doel),[]);
    fs.writeFileSync(path.join(bron,'assets','geheim.env'),'x');assert.throws(()=>build(doel,bron),/Onverwacht bestand/);assert.ok(!fs.existsSync(doel));
  }finally{fs.rmSync(tijdelijk,{recursive:true,force:true})}
});
test('bestanden blijven klein genoeg voor een gsm op 4G',()=>{
  const max={'assets/site.css':30,'assets/site.js':8,'img/hero-gsm-800.avif':40,'img/hero-1600.avif':60,'img/hero-3840.avif':160,...Object.fromEntries(vakken.flatMap(v=>[[`img/${v.slug}-breed-1600.avif`,130],[`img/${v.slug}-breed-3840.avif`,450]])),'img/app-dringend-1170.webp':90,'fonts/source-serif-4-600.woff2':30,'fonts/hanken-grotesk-latin.woff2':40};
  for(const [f,kb] of Object.entries(max))assert.ok(fs.statSync(path.join(dist,f)).size<=kb*1024,f);
  for(const p of alle)assert.ok(Buffer.byteLength(p.html)<=40*1024,p.pad);
});
