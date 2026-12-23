const {test,expect}=require('playwright/test');
const {audit}=require('../support/axe-audit.cjs');
const {paginas,menu}=require('../../site/paginas.cjs');
const routes=paginas.map(p=>p.pad);
const isGsm=info=>/mobile/.test(info.project.name);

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

test('elke vaktegel opent de pagina van dat vak',async({page})=>{
  await page.goto('/');
  const tegels=page.locator('.vakken a');await expect(tegels).toHaveCount(7);
  for(let i=0;i<7;i++){const adres=await tegels.nth(i).getAttribute('href');await tegels.nth(i).click();await expect(page).toHaveURL(new RegExp(adres+'$'));await expect(page.locator('h1')).toContainText('Assisto AI voor');await page.goBack()}
});

for(const breedte of [320,1024,1100,3840])test('geen horizontale balk op '+breedte+' px',async({page},info)=>{
  test.skip(isGsm(info),'Vaste breedtes worden in de desktopbrowsers gemeten');
  await page.setViewportSize({width:breedte,height:breedte>2000?2160:800});
  for(const route of routes){await page.goto(route);expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),route).toBeLessThanOrEqual(0)}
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
    // Buiten grow-faster.be mag nooit naar de echte database geschreven worden.
    expect(gezien[0].url).toBe('https://gqsvoioccvklzfmdmexy.supabase.co/rest/v1/rpc/submit_strategy_request');
    expect(gezien[0].data).toMatchObject({reply_email:'test@example.com',language:'nl',question:'Demo Assisto AI\nNaam: Test Vakman\nGsm: 0470 12 34 56\nVak: Dakwerker\nGemeente: niet ingevuld'});
    expect(page.url()).not.toContain('Vakman');
  });
  test('lukt het niet, dan blijft alles staan en gebruikt een nieuwe poging dezelfde aanvraag',async({page})=>{
    const gezien=await onderschep(page,(route,n)=>route.fulfill({status:n===1?500:200,headers:cors,body:n===1?'{}':'true'}));
    await invullen(page);const knop=page.getByRole('main').getByRole('button',{name:'Vraag een demo'});await knop.click();
    await expect(page.getByRole('alert')).toContainText('niet doorgekomen');await expect(page.getByLabel('Naam')).toHaveValue('Test Vakman');
    await knop.click();await expect(page.locator('#demo-klaar')).toBeVisible();
    expect(gezien).toHaveLength(2);expect(gezien[1].data.request_id).toBe(gezien[0].data.request_id);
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
