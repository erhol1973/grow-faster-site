const {test,before,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {randomUUID}=require('node:crypto');
const {PGlite}=require('@electric-sql/pglite');
const map=path.resolve(__dirname,'..','supabase');
const laad=f=>import(path.join(map,'functions','demo-melding',f));
const vraag=(naam='Jan Peeters',gsm='0470 12 34 56')=>['Demo Assisto AI','Naam: '+naam,'Gsm: '+gsm,'Vak: Loodgieter','Gemeente: Oudenaarde'].join('\n');
const URL_='https://abc123.supabase.co/functions/v1/demo-melding';
let db;
const rij=async(q,...a)=>(await db.query(q,a)).rows;
const rpc=(naam,args={})=>rij(`select * from public.${naam}(${Object.keys(args).map((k,i)=>`${k} => $${i+1}`).join(',')})`,...Object.values(args));
const vraagAan=async(q=vraag(),mail='jan'+randomUUID()+'@example.invalid')=>{const id=randomUUID();await db.exec('set role anon');try{await db.query('select public.submit_strategy_request($1,$2,$3,$4)',[id,mail,q,'nl'])}finally{await db.exec('reset role')}return id};

before(async()=>{
  db=new PGlite();
  // pg_net en pg_cron bestaan niet in PGlite. Deze nepversies onthouden enkel wat er gevraagd wordt.
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema private; create schema net; create schema cron;
   create table net.oproepen(url text); create table cron.taken(naam text primary key, schema text, opdracht text);
   create function net.http_post(url text, body jsonb, headers jsonb, timeout_milliseconds int) returns bigint language sql as 'insert into net.oproepen values (url) returning 1::bigint';
   create function cron.schedule(n text, s text, o text) returns bigint language sql as 'insert into cron.taken values (n,s,o) on conflict (naam) do update set schema=excluded.schema, opdracht=excluded.opdracht returning 1::bigint';
   create function cron.unschedule(n text) returns boolean language sql as 'delete from cron.taken where naam=n returning true';`);
  await db.exec(fs.readFileSync(path.join(map,'migrations/20261202_strategy_request.sql'),'utf8'));
  await vraagAan('Een oude strategievraag');await vraagAan();
  const sql=fs.readFileSync(path.join(map,'migrations/20261224_demo_melding.sql'),'utf8'),kaal=sql.replace(/ create extension if not exists pg_(net|cron);\n/g,'');
  assert.equal(sql.length-kaal.length,81,'alleen de twee extensieregels worden weggelaten');await db.exec(kaal);
});
after(()=>db.close());

test('zonder aanzetten gebeurt er niets, daarna wordt elke demoaanvraag meteen doorgegeven',async()=>{
  await vraagAan();assert.equal((await rij('select * from net.oproepen')).length,0);
  await assert.rejects(rij("select private.demo_melding_aanzetten('https://kwaad.example/functions/v1/demo-melding')"));
  await rij('select private.demo_melding_aanzetten($1)',URL_);await rij('select private.demo_melding_aanzetten($1)',URL_);
  assert.equal((await rij('select * from cron.taken')).length,1);
  await vraagAan();await vraagAan('Een andere vraag');
  assert.deepEqual(await rij('select url from net.oproepen'),[{url:URL_}]);
  await rij((await rij('select opdracht from cron.taken'))[0].opdracht);assert.equal((await rij('select * from net.oproepen')).length,2);
});

test('een fout bij het verwittigen houdt een aanvraag nooit tegen',async()=>{
  await db.exec('alter function net.http_post(text,jsonb,jsonb,int) rename to weg');
  const id=await vraagAan();assert.equal((await rij('select 1 from private.strategy_requests where request_id=$1',id)).length,1);
  await db.exec('alter function net.weg(text,jsonb,jsonb,int) rename to http_post');
});

test('elke aanvraag wordt één keer gemeld, ook als er twee controles tegelijk lopen, en ook die van vóór de migratie',async()=>{
  const {verwerk}=await laad('verwerk.js'),mails=[];
  const gereserveerd=await rpc('demo_melding_ophalen');assert.equal(gereserveerd.length,4);
  assert.equal((await rpc('demo_melding_ophalen')).length,0);
  await db.exec("update private.strategy_requests set gereserveerd_tot=now()-interval '1 second' where gereserveerd_tot is not null");
  const uit=await verwerk({rpc,verstuur:async m=>mails.push(m)});
  assert.deepEqual(uit,{gelukt:4,mislukt:0});
  await verwerk({rpc,verstuur:async m=>mails.push(m)});
  const meldingen=mails.filter(m=>m.subject.startsWith('Demo gevraagd'));assert.equal(meldingen.length,4);
  assert.equal((await rij("select count(*)::int n from private.strategy_requests where question not like 'Demo%' and gemeld_op is not null"))[0].n,0);
});

test('mislukt de mail, dan volgt een nieuwe poging en stopt de rest niet',async()=>{
  const {verwerk}=await laad('verwerk.js');const a=await vraagAan(vraag('Kapot')),b=await vraagAan(vraag('Goed'));const log=[];
  const uit=await verwerk({rpc,verstuur:async m=>{if(m.subject.includes('Kapot'))throw Object.assign(new Error('geheim@adres in fout'),{code:'EAUTH'})},log:(...x)=>log.push(x.join(' '))});
  assert.equal(uit.gelukt,1);assert.equal(uit.mislukt,1);assert.deepEqual(log,['mail EAUTH']);
  const stand=async id=>(await rij('select gemeld_op is not null klaar, gereserveerd_tot>now() wacht, extract(epoch from gereserveerd_tot-now())::int sec from private.strategy_requests where request_id=$1',id))[0];
  assert.equal((await stand(b)).klaar,true);const s=await stand(a);assert.equal(s.klaar,false);assert.ok(s.sec>1100&&s.sec<=1200,String(s.sec));
  await rij('update private.strategy_requests set pogingen=30, gereserveerd_tot=null where request_id=$1',a);await rpc('demo_melding_afronden',{aanvraag:a,gelukt:false});assert.equal((await stand(a)).sec,86400);
  await rpc('demo_melding_afronden',{aanvraag:a,gelukt:true});
});

test('het weekbericht komt één keer per maandag, en opnieuw als het mislukt',async()=>{
  const functie=(await rij("select pg_get_functiondef('public.demo_melding_weekbericht'::regproc) d"))[0].d;
  const op=async t=>{await db.exec(functie.replaceAll('now()',`timestamptz '${t}'`));return rpc('demo_melding_weekbericht')};
  await db.exec('update private.demo_melding set laatste_weekbericht=null');
  assert.equal((await op('2026-12-27 12:00+01')).length,0,'zondag');
  assert.equal((await op('2026-12-28 07:30+01')).length,0,'te vroeg');
  assert.equal((await op('2026-12-28 08:07+01')).length,1);assert.equal((await op('2026-12-28 09:07+01')).length,0);
  await rpc('demo_melding_weekbericht_terug',{vorig:null});assert.equal((await op('2026-12-28 10:07+01')).length,1);
  assert.equal((await op('2027-01-04 08:07+01')).length,1,'volgende week');
  await db.exec(functie);
});

test('bezoekers kunnen niets lezen, reserveren of aanzetten',async()=>{
  for(const rol of ['anon','authenticated']){await db.exec('set role '+rol);
    for(const q of ['select * from public.demo_melding_ophalen()',`select public.demo_melding_afronden('${randomUUID()}',true)`,'select * from public.demo_melding_weekbericht()','select public.demo_melding_weekbericht_terug(null)','select * from private.demo_melding',`select private.demo_melding_aanzetten('${URL_}')`])await assert.rejects(db.query(q),{code:'42501'},rol+' '+q);
    await db.exec('reset role')}
  await db.exec('set role service_role');await db.query('select * from public.demo_melding_ophalen()');await db.exec('reset role');
});

test('uitzetten stopt de oproepen, aanvragen blijven bewaard',async()=>{
  await rij('select private.demo_melding_uitzetten()');const voor=(await rij('select count(*)::int n from net.oproepen'))[0].n;
  await vraagAan();assert.equal((await rij('select count(*)::int n from net.oproepen'))[0].n,voor);assert.equal((await rij('select * from cron.taken')).length,0);
});

test('de mail toont alle gegevens, met een belknop en een antwoordadres',async()=>{
  const {meldingMail,belnummer}=await laad('bericht.js');
  const m=meldingMail({question:vraag(),reply_email:'jan@example.invalid',received_at:'2026-12-24T11:05:00Z'});
  assert.equal(m.subject,'Demo gevraagd: Jan Peeters, loodgieter');assert.equal(m.replyTo.address,'jan@example.invalid');
  for(const t of ['Jan Peeters','0470 12 34 56','jan@example.invalid','Loodgieter','Oudenaarde','donderdag 24 december','12:05']){assert.ok(m.text.includes(t),t);assert.ok(m.html.includes(t),t)}
  assert.match(m.html,/href="tel:0470123456"/);
  assert.equal(belnummer('+32 (0)470/12.34.56'),'+32470123456');assert.equal(belnummer('javascript:alert(1)'),'');
});

test('ingevoerde tekst kan de mail niet vervalsen',async()=>{
  const {meldingMail}=await laad('bericht.js');
  const m=meldingMail({question:vraag('<img src=x onerror=1>\r\nBcc: kwaad@example.invalid','"><script>')+'\nNaam: Vals',reply_email:'a@example.invalid',received_at:new Date()});
  assert.doesNotMatch(m.subject,/[\r\n]/);assert.doesNotMatch(m.html,/<img|<script|tel:/);assert.doesNotMatch(m.text,/^Bcc:/m);assert.ok(!m.text.includes('Vals'));assert.doesNotMatch(m.replyTo.name,/[<>"\r\n]/);
});

test('het weekbericht zegt duidelijk of er iets mis is',async()=>{
  const {weekMail}=await laad('bericht.js');
  assert.match(weekMail({aanvragen:'0',niet_gemeld:'0'}).subject,/^Demoformulier werkt: 0 aanvragen/);assert.match(weekMail({aanvragen:1,niet_gemeld:0}).text,/1 demoaanvraag/);assert.match(weekMail({aanvragen:2,niet_gemeld:1}).subject,/^Let op/);
});

test('het demoformulier stuurt precies de regels die de mail leest',()=>{
  const js=fs.readFileSync('site/assets/site.js','utf8');for(const t of ["'Demo Assisto AI'","'Naam: '","'Gsm: '","'Vak: '","'Gemeente: '"])assert.ok(js.includes(t),t);
});
