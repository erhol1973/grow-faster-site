const {test,expect}=require('playwright/test');
const {audit}=require('../support/axe-audit.cjs');
const {paginas,menu}=require('../../site/paginas.cjs');
const routes=paginas.map(p=>p.pad);
const isGsm=info=>/mobile/.test(info.project.name);

// Overal rust, zodat metingen niet midden in een beweging vallen. Het gesprek met beweging heeft hieronder eigen tests.
test.use({reducedMotion:'reduce'});

for(const route of [...routes,'/bestaat-niet/'])test('pagina '+route+' laadt zonder fouten, past op het scherm en is toegankelijk',async({page},info)=>{
  const fouten=[],buiten=[];
  page.on('pageerror',e=>fouten.push(e.message));page.on('request',r=>{if(!r.url().startsWith(info.project.use.baseURL||'http://127.0.0.1'))buiten.push(r.url())});
  const antwoord=await page.goto(route);expect(antwoord.status()).toBe(route==='/bestaat-niet/'?404:200);
  await expect(page.locator('h1')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  for(const beeld of await page.locator('main img:visible').all()){await beeld.scrollIntoViewIfNeeded();await expect.poll(()=>beeld.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true)}
  await audit(page,info,'axe '+route);
  expect(fouten).toEqual([]);expect(buiten).toEqual([]);
});

test('het menu brengt je naar elke hoofdpagina',async({page},info)=>{
  for(const [adres,naam] of [...menu,['/demo/','Vraag een demo']]){
    await page.goto('/privacy/');
    if(isGsm(info)){await page.locator('.menu summary').click();await page.locator('.menu').getByRole('link',{name:naam}).click()}
    else await page.locator('.kop-breed').getByRole('link',{name:naam}).click();
    await expect(page).toHaveURL(new RegExp(adres.replace('/','\\/')+'$'));
    if(adres.includes('#'))await expect(page.locator(adres.slice(1))).toBeInViewport();
  }
});

for(const [route,wit] of [['/',true],['/privacy/',false]])test('het logo in de kop is dat van de app, niet vervormd ('+(wit?'wit op donker':'inktblauw op licht')+')',async({page})=>{
  await page.goto(route);
  for(const beeld of [page.locator('.kop .logo img'),page.locator('.voet .logo img')]){
    await beeld.scrollIntoViewIfNeeded();await expect.poll(()=>beeld.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
    const m=await beeld.evaluate(i=>{const r=i.getBoundingClientRect();return{b:r.width,h:r.height,bron:i.currentSrc}});
    expect(Math.abs(m.b/m.h-460/174),m.bron).toBeLessThan(.03);expect(m.h,m.bron).toBeGreaterThanOrEqual(40);
  }
  expect(await page.locator('.kop .logo img').evaluate(i=>i.currentSrc)).toMatch(wit?/\/img\/logo-wit-(230|460)\.webp$/:/\/img\/logo-(230|460)\.webp$/);
  expect(await page.locator('.voet .logo img').evaluate(i=>i.currentSrc)).toMatch(/\/img\/logo-wit-(230|460)\.webp$/);
});

for(const [breedte,hoogte] of [[1440,900],[390,844]])test('de menubalk schuift mee en bedekt geen titel ('+breedte+' px)',async({page})=>{
  await page.setViewportSize({width:breedte,height:hoogte});
  for(const route of ['/','/zo-werkt-het/','/loodgieter/','/demo/','/privacy/']){
    await page.goto(route);const kop=page.locator('.kop');
    await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight/2,behavior:'instant'}));
    await expect.poll(()=>kop.evaluate(e=>Math.round(e.getBoundingClientRect().top)),route).toBe(0);
    await expect.poll(()=>kop.evaluate(e=>e.getBoundingClientRect().height),route+' hoogte').toBeLessThanOrEqual(breedte<500?72:90);
    await expect.poll(()=>kop.evaluate(e=>getComputedStyle(e).backgroundColor),route+' achtergrond').toMatch(/^rgb\(/);
  }
  for(const doel of ['vakken','veilig','vragen']){
    await page.goto('/#'+doel);
    await expect.poll(()=>page.evaluate(d=>document.querySelector('#'+d+' h2').getBoundingClientRect().top-document.querySelector('.kop').getBoundingClientRect().bottom,doel),doel).toBeGreaterThanOrEqual(0);
  }
  await page.goto('/');await page.evaluate(()=>scrollTo(0,0));await expect(page.locator('.kop.vast')).toHaveCount(0);
});

test('op een laag scherm staan er geen vaste balken',async({page})=>{
  await page.setViewportSize({width:640,height:320});
  for(const route of ['/','/loodgieter/']){await page.goto(route);await page.evaluate(()=>scrollTo({top:1500,behavior:'instant'}));await expect(page.locator('.kop')).not.toBeInViewport();await expect(page.locator('#balk')).toBeHidden()}
});

test('de veiligheidszin staat ook op de gsm in het blok over gevaar',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/');await expect(page.locator('#veilig .citaat')).toBeVisible();
});

test('het gsm-menu sluit met Escape en geeft de focus terug',async({page})=>{
  await page.setViewportSize({width:390,height:800});await page.goto('/');
  const knop=page.locator('.menu summary');await knop.focus();await page.keyboard.press('Enter');
  await expect(page.locator('.menu').getByRole('link',{name:'Vragen'})).toBeVisible();
  await page.keyboard.press('Escape');await expect(page.locator('.menu').getByRole('link',{name:'Vragen'})).toBeHidden();await expect(knop).toBeFocused();
});

test('de drie voorbeeldoproepen wisselen met klik en pijltjes',async({page})=>{
  await page.goto('/');
  await expect(page.getByRole('tabpanel')).toContainText('water onder de lavabo');
  await page.getByRole('tab',{name:'Gevaar'}).click();
  await expect(page.getByRole('tabpanel')).toContainText('Verlaat meteen het huis.');
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('tab',{name:'Offerte'})).toBeFocused();await expect(page.getByRole('tab',{name:'Offerte'})).toHaveAttribute('aria-selected','true');
  await expect(page.getByRole('tabpanel')).toContainText('nieuwe badkamer');
});

test('zonder beweging staat het hele gesprek er meteen, zonder speelknop',async({page})=>{
  await page.goto('/');await page.locator('.tabs').scrollIntoViewIfNeeded();
  await expect(page.locator('.speelt')).toHaveCount(0);await expect(page.locator('#speel')).toBeHidden();
  await page.getByRole('tab',{name:'Offerte'}).click();await expect(page.locator('.speelt')).toHaveCount(0);
  await expect(page.locator('.oproep:visible .toestel')).toHaveCSS('opacity','1');
});

test.describe('gesprek met beweging',()=>{
  test.use({reducedMotion:'no-preference'});
  const zichtbaar=page=>page.locator('.oproep:not([hidden]) .gesprek li').evaluateAll(l=>l.filter(e=>getComputedStyle(e).opacity==='1').length);
  test('het gesprek speelt één keer af, zin per zin, en eindigt met de melding',async({page})=>{
    await page.goto('/');await page.locator('.tabs').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
    await expect(page.locator('.speelt')).toHaveCount(1);expect(await zichtbaar(page)).toBeLessThan(5);
    await expect(page.locator('#speel')).toHaveText('Toon alles meteen');
    await expect(page.locator('#speel')).toHaveText('Speel opnieuw',{timeout:15000});
    await expect.poll(()=>zichtbaar(page)).toBe(5);await expect(page.locator('.oproep:visible .toestel')).toHaveCSS('opacity','1');
  });
  test('je kunt het gesprek overslaan, opnieuw spelen en van oproep wisselen',async({page})=>{
    await page.goto('/');await page.locator('.tabs').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
    const knop=page.locator('#speel');await expect(knop).toHaveText('Toon alles meteen');await knop.click();
    await expect(page.locator('.speelt')).toHaveCount(0);await expect.poll(()=>zichtbaar(page)).toBe(5);
    await knop.click();await expect(page.locator('.speelt')).toHaveCount(1);
    await page.getByRole('tab',{name:'Gevaar'}).click();await expect(page.locator('#oproep-gevaar.speelt')).toHaveCount(1);await expect(page.locator('.speelt')).toHaveCount(1);
    // De veiligheidszin staat altijd in de pagina, ook voor een schermlezer die niet wacht op de beweging.
    await expect(page.getByRole('tabpanel')).toContainText('Verlaat meteen het huis.');
  });
});

test('op de gsm loopt de demoknop mee, behalve waar al een demoknop staat',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/');
  const balk=page.locator('#balk'),naar=s=>page.locator(s).evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
  await expect(balk).toBeHidden();await naar('#vakken');await expect(balk).toBeVisible();
  await naar('.slot');await expect(balk).toBeHidden();
  await naar('#vakken');await balk.getByRole('link',{name:'Vraag een demo'}).click();await expect(page).toHaveURL(/\/demo\/$/);await expect(page.locator('#balk')).toHaveCount(0);
  await page.setViewportSize({width:1280,height:800});await page.goto('/');await naar('#vakken');await expect(balk).toBeHidden();
});

for(const [breedte,schaal] of [[3840,1],[1920,2]])test('elk beeld is scherp op 4K ('+breedte+' px, schaal '+schaal+')',async({browser},info)=>{
  test.skip(info.project.name!=='chromium','Eén browser volstaat om de beeldkeuze te meten');
  const context=await browser.newContext({viewport:{width:breedte,height:2160/schaal},deviceScaleFactor:schaal,reducedMotion:'reduce'}),page=await context.newPage();
  for(const route of ['/','/zo-werkt-het/',...routes.filter(r=>/^\/(loodgieter|elektricien|verwarming|dakwerker|schrijnwerker|schilder|tuinier)\/$/.test(r))]){
    await page.goto(info.project.use.baseURL+route);
    const zacht=await page.evaluate(async schaal=>{const uit=[];for(const i of document.images){const b=i.getBoundingClientRect();if(!b.width)continue;i.loading='eager';await i.decode();
      const t=new Image();t.src=i.currentSrc;await t.decode();const nodig=(getComputedStyle(i).objectFit==='cover'?Math.max(b.width,b.height*t.naturalWidth/t.naturalHeight):b.width)*schaal;
      if(t.naturalWidth<nodig*.95)uit.push(i.currentSrc.split('/').pop()+' heeft '+t.naturalWidth+', nodig '+Math.round(nodig))}return uit},schaal);
    expect(zacht,route).toEqual([]);
  }
  await context.close();
});

test('elke vaktegel opent de pagina van dat vak',async({page})=>{
  await page.goto('/');
  const tegels=page.locator('.vakken a');await expect(tegels).toHaveCount(7);
  for(let i=0;i<7;i++){const adres=await tegels.nth(i).getAttribute('href');await tegels.nth(i).click();await expect(page).toHaveURL(new RegExp(adres+'$'));await expect(page.locator('h1')).toContainText('WerQ voor');await page.goBack()}
});

for(const breedte of [320,390,1024,1100,3840])test('geen horizontale balk en geen afgekapte titel op '+breedte+' px',async({page},info)=>{
  test.skip(isGsm(info),'Vaste breedtes worden in de desktopbrowsers gemeten');
  await page.setViewportSize({width:breedte,height:breedte>2000?2160:800});
  for(const route of routes){await page.goto(route);expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),route).toBeLessThanOrEqual(0);
    // Een te lang woord valt weg achter overflow:hidden zonder horizontale balk, daarom meten we de letters zelf.
    expect(await page.evaluate(()=>{const h=document.querySelector('h1'),r=document.createRange();r.selectNodeContents(h);return r.getBoundingClientRect().right-Math.min(innerWidth,h.parentElement.getBoundingClientRect().right)}),route+' titel').toBeLessThanOrEqual(0)}
});

test.describe('demoformulier',()=>{
  const invullen=async page=>{await page.goto('/demo/');await page.getByLabel('Naam').fill('Test Vakman');await page.getByLabel('Gsm-nummer').fill('0470 12 34 56');await page.getByLabel('E-mailadres').fill('test@example.com');await page.getByLabel('Je vak').selectOption('Dakwerker')};
  const onderschep=async(page,handler)=>{const gezien=[];await page.route('https://*.supabase.co/**',async route=>{const r=route.request();
    if(r.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'POST'}});
    gezien.push({url:r.url(),data:r.postDataJSON()});await handler(route,gezien.length)});return gezien};
  const cors={'access-control-allow-origin':'*','content-type':'application/json'};

  test('een volledige aanvraag gaat één keer naar het testproject en wordt bevestigd',async({page})=>{
    const gezien=await onderschep(page,route=>route.fulfill({status:200,headers:cors,body:'true'}));
    await invullen(page);await page.getByRole('main').getByRole('button',{name:'Vraag een demo'}).click();
    await expect(page.locator('#demo-klaar')).toBeVisible();await expect(page.locator('#demo-klaar')).toBeFocused();await expect(page.locator('#demo-formulier')).toBeHidden();
    expect(gezien).toHaveLength(1);
    // Buiten werq.be en grow-faster.be mag nooit naar de echte database geschreven worden.
    expect(gezien[0].url).toBe('https://gqsvoioccvklzfmdmexy.supabase.co/rest/v1/rpc/submit_strategy_request');
    expect(gezien[0].data).toMatchObject({reply_email:'test@example.com',language:'nl',question:'Demo Assisto AI\nNaam: Test Vakman\nGsm: 0470 12 34 56\nVak: Dakwerker\nGemeente: niet ingevuld'});
    expect(page.url()).not.toContain('Vakman');
  });
  for(const [adres,project] of [['https://werq.be','dbooobckaqbkrmkpcuem'],['https://www.werq.be','dbooobckaqbkrmkpcuem'],['https://grow-faster.be','dbooobckaqbkrmkpcuem'],['https://werq.be.voorbeeld.test','gqsvoioccvklzfmdmexy']])test(`op ${adres} gaat een aanvraag naar het juiste project`,async({page,baseURL})=>{
    // Het gebouwde pakket onder het echte adres tonen; niets verlaat deze computer.
    await page.route(adres+'/**',async route=>{const r=await page.request.get(baseURL+new URL(route.request().url()).pathname);await route.fulfill({response:r})});
    const gezien=await onderschep(page,route=>route.fulfill({status:200,headers:cors,body:'true'}));
    await page.goto(adres+'/demo/');await page.getByLabel('Naam').fill('Test Vakman');await page.getByLabel('Gsm-nummer').fill('0470 12 34 56');await page.getByLabel('E-mailadres').fill('test@example.com');await page.getByLabel('Je vak').selectOption('Dakwerker');
    await page.getByRole('main').getByRole('button',{name:'Vraag een demo'}).click();await expect(page.locator('#demo-klaar')).toBeVisible();
    expect(gezien.map(g=>new URL(g.url).hostname)).toEqual([project+'.supabase.co']);
  });
  test('lukt het niet, dan blijft alles staan en gebruikt een nieuwe poging dezelfde aanvraag',async({page})=>{
    const gezien=await onderschep(page,(route,n)=>route.fulfill({status:n===1?500:200,headers:cors,body:n===1?'{}':'true'}));
    await invullen(page);const knop=page.getByRole('main').getByRole('button',{name:'Vraag een demo'});await knop.click();
    await expect(page.getByRole('alert')).toContainText('niet doorgekomen');await expect(page.getByLabel('Naam')).toHaveValue('Test Vakman');
    await knop.click();await expect(page.locator('#demo-klaar')).toBeVisible();
    expect(gezien).toHaveLength(2);expect(gezien[1].data.request_id).toBe(gezien[0].data.request_id);
  });
  test('het vak begint leeg: zonder keuze wordt niets verstuurd, met een keuze gaat dat vak mee',async({page})=>{
    const gezien=await onderschep(page,route=>route.fulfill({status:200,headers:cors,body:'true'}));
    await page.goto('/demo/');const vak=page.getByLabel('Je vak'),knop=page.getByRole('main').getByRole('button',{name:'Vraag een demo'});
    await expect(vak).toHaveValue('');await expect(vak.locator('option:checked')).toHaveText('Kies je vak');
    await page.getByLabel('Naam').fill('Test Vakman');await page.getByLabel('Gsm-nummer').fill('0470 12 34 56');await page.getByLabel('E-mailadres').fill('test@example.com');
    await knop.click();
    await expect(page.locator('#demo-formulier')).toBeVisible();expect(await vak.evaluate(e=>e.validity.valueMissing)).toBe(true);expect(gezien).toEqual([]);
    await vak.selectOption('Ander vak');await knop.click();await expect(page.locator('#demo-klaar')).toBeVisible();
    expect(gezien).toHaveLength(1);expect(gezien[0].data.question).toContain('\nVak: Ander vak\n');expect(gezien[0].data.question).not.toContain('Loodgieter');
  });
  for(const [breedte,hoogte] of [[375,667],[390,664]])test(`op een gsm van ${breedte} bij ${hoogte} staat het eerste veld op het eerste scherm en volgt de uitleg na het formulier`,async({page})=>{
    await page.setViewportSize({width:breedte,height:hoogte});await page.goto('/demo/');
    const veld=await page.getByLabel('Naam').boundingBox();expect(veld.y+veld.height).toBeLessThanOrEqual(hoogte);
    const knop=await page.getByRole('main').getByRole('button',{name:'Vraag een demo'}).boundingBox(),uitleg=page.getByText('We plannen nu de eerste demo\'s met vakmensen in Vlaanderen.');
    await expect(uitleg).toBeVisible();expect((await uitleg.boundingBox()).y).toBeGreaterThan(knop.y+knop.height);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
  test('op een breed scherm staat het formulier rechts naast de kop en de uitleg',async({page})=>{
    await page.setViewportSize({width:1280,height:800});await page.goto('/demo/');
    const [kop,uitleg,formulier]=await Promise.all(['.demo-intro','.demo-meer','.demo-formulier'].map(s=>page.locator(s).boundingBox()));
    expect(formulier.x).toBeGreaterThanOrEqual(kop.x+kop.width-1);expect(Math.abs(formulier.y-kop.y)).toBeLessThanOrEqual(1);
    // De uitleg sluit aan op de kop (ze schuift er 1 px onder, tegen een naad) en eindigt even laag als het formulier.
    expect(Math.abs(uitleg.x-kop.x)).toBeLessThanOrEqual(1);const aansluiting=kop.y+kop.height-uitleg.y;expect(aansluiting).toBeGreaterThanOrEqual(0);expect(aansluiting).toBeLessThanOrEqual(2);
    expect(Math.abs(uitleg.y+uitleg.height-(formulier.y+formulier.height))).toBeLessThanOrEqual(1);
  });
  for(const [breedte,schaal] of [[1521,1.25],[1440,1.1],[1707,1.5]])test(`het blauwe vlak links is één vlak, zonder lijn tussen kop en uitleg (${breedte} px, schaal ${schaal})`,async({browser},info)=>{
    test.skip(info.project.name!=='chromium','De naad ontstaat door afronding bij een schermschaal die geen geheel getal is; één browser volstaat om ze te meten');
    const context=await browser.newContext({viewport:{width:breedte,height:900},deviceScaleFactor:schaal}),page=await context.newPage();
    await page.goto(info.project.use.baseURL+'/demo/');
    // Een smalle strook in de linkermarge, van net boven de onderkant van de alinea tot boven de lijst: daar loopt de grens tussen de twee blokken.
    const grens=await page.evaluate(()=>({onder:document.querySelector('.demo-intro .lood').getBoundingClientRect().bottom,boven:document.querySelector('.demo-meer .regels').getBoundingClientRect().top}));
    expect(grens.boven-grens.onder).toBeGreaterThan(20);
    const beeld=await page.screenshot({clip:{x:4,y:Math.floor(grens.onder)-12,width:30,height:Math.floor(grens.boven-grens.onder)+8}});
    const {data}=await require('sharp')(beeld).removeAlpha().raw().toBuffer({resolveWithObject:true});
    let grootste=0;for(let i=3;i<data.length;i++)grootste=Math.max(grootste,Math.abs(data[i]-data[i%3]));
    expect(grootste,'kleurverschil in het blauwe vlak').toBeLessThanOrEqual(3);
    await context.close();
  });
  test('zonder naam of met een fout nummer wordt niets verstuurd',async({page})=>{
    const gezien=await onderschep(page,route=>route.fulfill({status:200,headers:cors,body:'true'}));
    await invullen(page);const knop=page.getByRole('main').getByRole('button',{name:'Vraag een demo'});
    await page.getByLabel('Naam').fill('');await knop.click();
    await page.getByLabel('Naam').fill('Test Vakman');await page.getByLabel('Gsm-nummer').fill('abc');await knop.click();
    await expect(page.locator('#demo-formulier')).toBeVisible();expect(await page.getByLabel('Gsm-nummer').evaluate(e=>e.validity.patternMismatch)).toBe(true);
    expect(gezien).toEqual([]);
  });
});
