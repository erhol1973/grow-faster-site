const {test,before,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {randomUUID}=require('node:crypto');
const {PGlite}=require('@electric-sql/pglite');
const map=path.resolve(__dirname,'..','supabase');
const laad=f=>import(path.join(map,'functions','demo-melding',f));
const vraag=(naam='Jan Peeters',gsm='0470 12 34 56')=>['Demo Assisto AI','Naam: '+naam,'Gsm: '+gsm,'Vak: Loodgieter','Gemeente: Oudenaarde'].join('\n');
const URL_='https://abc123.supabase.co/functions/v1/demo-melding';
let db;
const rij=async(q,...a)=>(await db.query(q,a)).rows;
const rpc=async(naam,args={})=>{const r=await rij(`select * from public.${naam}(${Object.keys(args).map((k,i)=>`${k} => $${i+1}`).join(',')})`,...Object.values(args));return /begin|einde/.test(naam)?r[0][naam]:r};
const vraagAan=async(q=vraag(),mail='jan'+randomUUID()+'@example.invalid')=>{const id=randomUUID();await db.exec('set role anon');try{await db.query('select public.submit_strategy_request($1,$2,$3,$4)',[id,mail,q,'nl'])}finally{await db.exec('reset role')}return id};

before(async()=>{
  db=new PGlite();
  // pg_net en pg_cron bestaan niet in PGlite. Deze nepversies onthouden enkel wat er gevraagd wordt.
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema private; create schema net; create schema cron;
   create table net.oproepen(url text); create table cron.job(jobid bigserial, jobname text primary key, schedule text, command text);
   create function net.http_post(url text, body jsonb, headers jsonb, timeout_milliseconds int) returns bigint language sql as 'insert into net.oproepen values (url) returning 1::bigint';
   create function cron.schedule(n text, s text, o text) returns bigint language sql as 'insert into cron.job(jobname,schedule,command) values (n,s,o) on conflict (jobname) do update set command=excluded.command returning jobid';
   create function cron.unschedule(j bigint) returns boolean language sql as 'delete from cron.job where jobid=j returning true';`);
  await db.exec(fs.readFileSync(path.join(map,'migrations/20261202_strategy_request.sql'),'utf8'));
  await vraagAan('Een oude strategievraag');await vraagAan();
  const sql=fs.readFileSync(path.join(map,'migrations/20261224_demo_melding.sql'),'utf8'),kaal=sql.replace(/^(create extension|notify pgrst).*\n/gm,'');
  assert.equal(sql.split('\n').length-kaal.split('\n').length,3,'alleen de twee extensies en de notify vallen weg');await db.exec(kaal);
});
after(()=>db.close());

test('elke update heeft een where, want Supabase weigert ze anders via de API',()=>{
  const sql=fs.readFileSync(path.join(map,'migrations/20261224_demo_melding.sql'),'utf8').replace(/--.*$/gm,'');
  const updates=sql.match(/\bupdate private\.[\s\S]*?(?=;|\$\$|returning)/g);assert.equal(updates.length,8);for(const u of updates)assert.match(u,/\bwhere\b/,u);
});

test('zonder aanzetten gebeurt er niets, daarna wordt elke demoaanvraag meteen doorgegeven',async()=>{
  await vraagAan();assert.equal((await rij('select * from net.oproepen')).length,0);
  await assert.rejects(rij("select private.demo_melding_aanzetten('https://kwaad.example/functions/v1/demo-melding')"));
  await rij('select private.demo_melding_aanzetten($1)',URL_);await rij('select private.demo_melding_aanzetten($1)',URL_);
  assert.equal((await rij('select * from cron.job')).length,1);
  await vraagAan();await vraagAan('Een andere vraag');
  assert.deepEqual(await rij('select url from net.oproepen'),[{url:URL_}]);
  await rij((await rij('select command from cron.job'))[0].command);assert.equal((await rij('select * from net.oproepen')).length,2);
});

test('een fout bij het verwittigen houdt een aanvraag nooit tegen',async()=>{
  await db.exec('alter function net.http_post(text,jsonb,jsonb,int) rename to weg');
  const id=await vraagAan();assert.equal((await rij('select 1 from private.strategy_requests where request_id=$1',id)).length,1);
  await db.exec('alter function net.weg(text,jsonb,jsonb,int) rename to http_post');
});

const stand=async id=>(await rij('select gemeld_op is not null klaar, gereserveerd_tot is null vrij, extract(epoch from gereserveerd_tot-now())::int sec, pogingen from private.strategy_requests where request_id=$1',id))[0];
const fout=(code,responseCode)=>Object.assign(new Error('geheim@adres in fout'),{code,responseCode});
const zonderPauze=()=>db.exec('update private.demo_melding set pauze_tot=null, bezig_tot=null, storingen=0');
const vers=()=>db.exec("update private.strategy_requests set gemeld_op=coalesce(gemeld_op,now())-interval '2 hours', received_at=received_at-interval '2 hours'");

test('elke aanvraag wordt één keer gemeld, ook bij veel oproepen tegelijk, en ook die van vóór de migratie',async()=>{
  const {verwerk}=await laad('verwerk.js'),mails=[],verstuur=async m=>{await new Promise(r=>setTimeout(r,2));mails.push(m)};
  await Promise.all(Array.from({length:8},()=>verwerk({rpc,verstuur})));
  assert.equal(mails.filter(m=>m.subject.startsWith('Demo gevraagd')).length,4);
  assert.equal((await rij("select count(*)::int n from private.strategy_requests where question not like 'Demo%' and gemeld_op is not null"))[0].n,0);
});

test('een aanvraag die tijdens een ronde binnenkomt, gaat nog in dezelfde beurt mee',async()=>{
  const {verwerk}=await laad('verwerk.js'),mails=[];await vraagAan(vraag('Eerste'));let laat;
  const traag=async(naam,args)=>{if(naam==='demo_melding_weekbericht'&&!laat){laat=await vraagAan(vraag('Laat'));assert.deepEqual(await verwerk({rpc,verstuur:()=>assert.fail('tweede ronde')}),{gelukt:0,geweigerd:0,storing:false})}return rpc(naam,args)};
  await verwerk({rpc:traag,verstuur:async m=>mails.push(m.subject)});
  assert.equal(mails.length,2);assert.equal((await stand(laat)).klaar,true);
});

test('weigert de server één mail, dan gaan de andere door en komt die later opnieuw',async()=>{
  const {verwerk}=await laad('verwerk.js'),log=[];const a=await vraagAan(vraag('Kapot')),b=await vraagAan(vraag('Goed'));
  const uit=await verwerk({rpc,verstuur:async m=>{if(m.subject.includes('Kapot'))throw fout('EMESSAGE',554)},log:(...x)=>log.push(x.join(' '))});
  assert.deepEqual(uit,{gelukt:1,geweigerd:1,storing:false});assert.deepEqual(log,['melding EMESSAGE']);
  assert.equal((await stand(b)).klaar,true);const s=await stand(a);assert.equal(s.klaar,false);assert.ok(s.sec>1100&&s.sec<=1200,String(s.sec));
  await rij('update private.strategy_requests set pogingen=30 where request_id=$1',a);await rpc('demo_melding_afronden',{aanvraag:a,uitslag:'geweigerd'});assert.equal((await stand(a)).sec,21600);
  await assert.rejects(rpc('demo_melding_afronden',{aanvraag:a,uitslag:'iets'}));await rpc('demo_melding_afronden',{aanvraag:a,uitslag:'gelukt'});
});

test('alleen een blijvende weigering van de inhoud hoort bij één mail, al de rest is een storing',async()=>{
  const {verwerk}=await laad('verwerk.js');
  for(const e of [fout('EAUTH',535),fout('EENVELOPE',550),fout('EMESSAGE',451),fout('ESOCKET'),new Error('iets')]){await vers();await zonderPauze();await vraagAan();assert.equal((await verwerk({rpc,verstuur:async()=>{throw e}})).storing,true,e.code)}
  // Een aanvraag die geen mail kan worden, mag de andere niet tegenhouden.
  await vers();await zonderPauze();const kapot=await vraagAan(),goed=await vraagAan();
  const uit=await verwerk({rpc:async(n,a)=>{const r=await rpc(n,a);if(n==='demo_melding_volgende'&&r[0]?.request_id===kapot)r[0].received_at='geen datum';return r},verstuur:async()=>{}});
  assert.equal(uit.geweigerd,1);assert.equal((await stand(goed)).klaar,true);
  assert.equal((await stand(kapot)).vrij,false);await rij('select private.demo_melding_aanzetten($1)',URL_);assert.equal((await stand(kapot)).vrij,true,'opnieuw aanzetten wist de wachttijd');await vers();
});

test('een storing geeft één poging en dan een pauze, hoe vaak iemand ook oproept',async()=>{
  const {verwerk}=await laad('verwerk.js');const ids=[];for(let i=0;i<20;i++)ids.push(await vraagAan());let pogingen=0;
  const stuk=async()=>{pogingen++;throw fout('EAUTH')};
  await Promise.all(Array.from({length:30},()=>verwerk({rpc,verstuur:stuk})));for(let i=0;i<30;i++)await verwerk({rpc,verstuur:stuk});
  assert.equal(pogingen,1);
  const duur=async()=>(await rij('select round(extract(epoch from pauze_tot-now()))::int s from private.demo_melding'))[0].s;assert.ok(Math.abs(await duur()-600)<=2);
  for(let i=0;i<8;i++){await db.exec('update private.demo_melding set pauze_tot=null');await verwerk({rpc,verstuur:stuk})}
  assert.equal(pogingen,9);assert.ok(Math.abs(await duur()-21600)<=2,'hoogstens 6 uur');
  for(const id of ids)assert.equal((await stand(id)).vrij,true);
  await zonderPauze();const uit=await verwerk({rpc,verstuur:async()=>{}});assert.equal(uit.gelukt,20);assert.equal((await rij('select storingen from private.demo_melding'))[0].storingen,0);
});

test('één aanvraag waarop de server telkens afhaakt, houdt de andere niet tegen',async()=>{
  const {verwerk}=await laad('verwerk.js');
  for(const e of [fout('EMESSAGE',451),fout('ESOCKET')]){
    await vers();await zonderPauze();await vraagAan(vraag('Gif'));const goed=[await vraagAan(vraag('Goed')),await vraagAan(vraag('Goed'))];let n=0;
    for(let i=0;i<20;i++){await db.exec('update private.demo_melding set pauze_tot=null');await verwerk({rpc,verstuur:async m=>{n++;if(m.subject.includes('Gif'))throw e}})}
    for(const id of goed)assert.equal((await stand(id)).klaar,true);assert.equal(n,5,'twee goede en drie keer de slechte');
  }
  await vers();await zonderPauze();
});

test('weigert de server alles, dan stopt de ronde na drie mails',async()=>{
  const {verwerk}=await laad('verwerk.js');for(let i=0;i<10;i++)await vraagAan();let n=0;
  const uit=await verwerk({rpc,verstuur:async()=>{n++;throw fout('EMESSAGE',554)}});assert.equal(n,3);assert.equal(uit.storing,true);await vers();await zonderPauze();
});

test('hoogstens 30 mails per uur, de rest volgt daarna',async()=>{
  const {verwerk}=await laad('verwerk.js');await vers();for(let i=0;i<35;i++)await vraagAan();
  assert.equal((await verwerk({rpc,verstuur:async()=>{}})).gelukt,30);assert.equal((await verwerk({rpc,verstuur:async()=>{}})).gelukt,0);
  await db.exec("update private.strategy_requests set gemeld_op=gemeld_op-interval '2 hours'");assert.equal((await verwerk({rpc,verstuur:async()=>{}})).gelukt,5);await vers();
});

test('een hapering van de database na het mailen geeft geen dubbele mail, en een gestopte functie blokkeert niet',async()=>{
  const {verwerk}=await laad('verwerk.js');let mails=0,haper=2;await vraagAan();
  await verwerk({rpc:(n,a)=>n==='demo_melding_afronden'&&haper-->0?Promise.reject(new Error('weg')):rpc(n,a),verstuur:async()=>{mails++}});assert.equal(mails,1);
  assert.equal(await rpc('demo_melding_begin'),true);assert.equal(await rpc('demo_melding_begin'),false);
  await db.exec("update private.demo_melding set bezig_tot=now()-interval '1 second'");assert.equal(await rpc('demo_melding_begin'),true);await rpc('demo_melding_einde',{storing:false,verstuurd:false});
});

test('het weekbericht komt één keer per maandag en telt pas na verzending',async()=>{
  const {verwerk}=await laad('verwerk.js');const namen=['demo_melding_weekbericht','demo_melding_weekbericht_verstuurd'],bron={};
  for(const n of namen)bron[n]=(await rij(`select pg_get_functiondef('public.${n}'::regproc) d`))[0].d;
  const op=async t=>{for(const n of namen)await db.exec(bron[n].replaceAll('now()',`timestamptz '${t}'`))};
  const ronde=async(stuk=false)=>{await zonderPauze();const m=[];await verwerk({rpc,verstuur:async x=>{m.push(x.subject);if(stuk)throw fout('ETIMEDOUT')}});return m.filter(x=>/Demoformulier werkt|Let op/.test(x)).length};
  await db.exec('update private.demo_melding set laatste_weekbericht=null');
  await op('2026-12-27 12:00+01');assert.equal(await ronde(),0,'zondag');await op('2026-12-28 07:30+01');assert.equal(await ronde(),0,'te vroeg');
  await op('2026-12-28 08:07+01');assert.equal(await ronde(true),1);assert.equal(await ronde(),1,'opnieuw na storing');assert.equal(await ronde(),0);
  await op('2027-01-04 08:07+01');assert.equal(await ronde(),1,'volgende week');
  for(const n of namen)await db.exec(bron[n]);await zonderPauze();
});

test('bezoekers kunnen niets lezen, reserveren of aanzetten',async()=>{
  for(const rol of ['anon','authenticated']){await db.exec('set role '+rol);
    for(const q of ['select public.demo_melding_begin()','select * from public.demo_melding_volgende()',`select public.demo_melding_afronden('${randomUUID()}','gelukt')`,'select * from public.demo_melding_weekbericht()','select public.demo_melding_weekbericht_verstuurd()','select public.demo_melding_einde(false,false)','select * from private.demo_melding',`select private.demo_melding_aanzetten('${URL_}')`])await assert.rejects(db.query(q),{code:'42501'},rol+' '+q);
    await db.exec('reset role')}
  await db.exec('set role service_role');await db.query('select * from public.demo_melding_volgende()');await db.exec('reset role');
});

test('uitzetten stopt de oproepen, aanvragen blijven bewaard',async()=>{
  await rij('select private.demo_melding_uitzetten()');await rij('select private.demo_melding_uitzetten()');assert.equal(await rpc('demo_melding_begin'),false);const voor=(await rij('select count(*)::int n from net.oproepen'))[0].n;
  await vraagAan();assert.equal((await rij('select count(*)::int n from net.oproepen'))[0].n,voor);assert.equal((await rij('select * from cron.job')).length,0);
});

test('de mail toont alle gegevens, met een belknop en een antwoordadres',async()=>{
  const {meldingMail,belnummer}=await laad('bericht.js');
  const m=meldingMail({question:vraag(),reply_email:'jan@example.invalid',received_at:'2026-12-24T11:05:00Z'});
  assert.equal(m.subject,'Demo gevraagd: Jan Peeters, loodgieter');assert.equal(m.replyTo.address,'jan@example.invalid');
  for(const t of ['Jan Peeters','0470 12 34 56','jan@example.invalid','Loodgieter','Oudenaarde','donderdag 24 december','12:05']){assert.ok(m.text.includes(t),t);assert.ok(m.html.includes(t),t)}
  assert.match(m.html,/href="tel:0470123456"/);
  for(const e of ['a,b@c.be','<x>@c.be','a@b'])assert.equal(meldingMail({question:vraag(),reply_email:e,received_at:new Date()}).replyTo,undefined,e);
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
