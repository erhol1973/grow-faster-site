const {test,expect}=require('playwright/test');

for(const [lang,label,fragment] of [
 ['nl','Bekijk de bron','lotnummer op het ontvangstformulier'],
 ['fr','Consulter la source','numéro de lot sur le formulaire'],
])test('Orion example opens its source by keyboard in '+lang,async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('avs-consent',JSON.stringify({v:4,ext:false,ana:false,ts:Date.now()})));
 await page.goto('/orion.html?lang='+lang);
 await page.locator('#hero-how').click();
 await expect(page).toHaveURL(/#voorbeeld$/);
 const source=page.locator('#voorbeeld details');
 const summary=source.locator('summary');
 await expect(summary).toHaveText(label);
 await summary.focus();
 await page.keyboard.press('Enter');
 await expect(source.locator('blockquote')).toBeVisible();
 await expect(source.locator('blockquote')).toContainText(fragment);
 await page.keyboard.press('Enter');
 await expect(source.locator('blockquote')).toBeHidden();
});

// Sprint 1 (22 Nov 2026): the customer hero has one pilot action (mailto) and one route to Orion.
for(const [language,heading,primary,secondary] of [
 ['nl','Sneller werken met AI en automatisering.','Plan een pilotgesprek','Zo werkt Orion'],
 ['fr','Travailler plus vite grâce à l’IA et à l’automatisation.','Planifier un entretien pilote','Comment fonctionne Orion']
])test('minimal hero layout and Orion keyboard action in '+language,async({page})=>{
 await page.addInitScript(l=>{localStorage.setItem('avs-lang',l);localStorage.setItem('avs-consent',JSON.stringify({v:4,ext:false,ana:false,ts:Date.now()}))},language);
 for(const width of [390,768,1024,1440]){
  await page.setViewportSize({width,height:1000});await page.goto('/home-archief.html');
  await expect(page.locator('#consent')).toBeHidden();await expect(page.locator('#hero h1')).toHaveText(heading);
  await expect(page.locator('#hero-pilot')).toContainText(primary);await expect(page.locator('#hero-pilot')).toHaveAttribute('href','afspraak.html?onderwerp=vragenlijsten');await expect(page.locator('#hero-orion')).toContainText(secondary);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  expect(await page.locator('#hero img').evaluate(async image=>{await image.decode();return image.naturalWidth>0})).toBe(true);
  const bounds=await page.locator('#hero h1,#hero .sub,#hero .btn').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return{x:r.x,right:r.right,width:r.width,height:r.height,bottom:r.bottom}}));
  for(const r of bounds){expect(r.x).toBeGreaterThanOrEqual(0);expect(r.right).toBeLessThanOrEqual(width+1)}
  for(const r of bounds.slice(2)){expect(r.height).toBeGreaterThanOrEqual(44);expect(r.width).toBeGreaterThanOrEqual(44)}
 }
 await page.locator('#hero-orion').focus();await page.keyboard.press('Enter');await expect(page).toHaveURL(/orion\.html$/);await expect(page.locator('html')).toHaveAttribute('lang',language);
});

// v2 (22 Nov 2026): the pyramid "Van fundament tot AI" replaces the offer cards on the homepage; the cards moved to oplossingen.html.
// Layers are a list in reading order from the foundation; CSS shows layer 1 at the bottom. Every layer links to its offer.
for(const [language,heading,result,layers,headings]of [
 ['nl','Van fundament tot AI','Winst in tijd en geld',['Enterprise coherentie','Procesanalyse','Automatisering','AI'],{'coherence.html':null,'automatisering.html':'Van bestelmail naar conceptorder','orion.html':'De vragenlijst van uw klant, ingevuld vanuit uw eigen documenten.'}],
 ['fr','Des fondations à l’IA','Gain de temps et d’argent',['Cohérence d’entreprise','Analyse des processus','Automatisation','IA'],{'coherence.html':null,'automatisering.html':'Du courriel à la commande à valider','orion.html':'Le questionnaire de votre client, complété à partir de vos propres documents.'}]
])for(const page of ['home-archief.html','oplossingen.html'])test(`pyramid builds from foundation to AI and routes to the offer on ${page} in ${language}`,async({page:browserPage},info)=>{
 const p=browserPage,errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(l=>{localStorage.setItem('avs-lang',l);localStorage.setItem('avs-consent',JSON.stringify({v:4,ext:false,ana:false,ts:Date.now()}))},language);
 const widths=info.project.use.isMobile?[390,320]:[1366];
 for(const width of widths){
  await p.setViewportSize({width,height:900});await p.goto('/'+page);await expect(p.locator('html')).toHaveAttribute('lang',language);
  const section=p.locator('.pyr').locator('xpath=ancestor::section');await expect(section.locator('h2')).toHaveText(heading);
  await expect(p.locator('.pyr-shape')).toHaveText(layers);await expect(p.locator('.pyr-result strong')).toHaveText(result);
  await expect(p.locator('.pyr-layers > li')).toHaveCount(4);
  const layout = await p.locator('.pyr').evaluate(async pyramid => {
   await document.fonts.ready;
   const layers = [...pyramid.querySelectorAll('.pyr-shape')].map(shape => {
    const { y, width } = shape.getBoundingClientRect();
    return { y, width };
   });
   return {
    layers,
    resultBottom: pyramid.querySelector('.pyr-result').getBoundingClientRect().bottom,
    fitsPage: document.documentElement.scrollWidth <= window.innerWidth + 1
   };
  });
  for (let i = 1; i < layout.layers.length; i++) {
   const previous = layout.layers[i - 1];
   const current = layout.layers[i];
   expect(current.y, 'layer ' + (i + 1) + ' sits above layer ' + i).toBeLessThan(previous.y);
   expect(current.width).toBeLessThan(previous.width);
  }
  expect(layout.resultBottom).toBeLessThanOrEqual(layout.layers[3].y + 1);
  expect(layout.fitsPage).toBe(true);
 }
 for(const [href,h1] of Object.entries(headings)){
  await p.locator('.pyr a[href="'+href+'"]').first().click();await expect(p).toHaveURL(new RegExp(href.replace('.','\\.')+'$'));await expect(p.locator('html')).toHaveAttribute('lang',language);if(h1)await expect(p.locator('h1')).toHaveText(h1);
  await p.goto('/'+page);
 }
 // Sponsor 25 Nov 2026: the homepage has no #final pilot block any more; oplossingen.html keeps it.
 if(page==='home-archief.html')await expect(p.locator('#final')).toHaveCount(0);else{await p.goto('/'+page+'#final');await expect(p.locator('#fn-h')).toBeInViewport();}
 expect(errors).toEqual([]);
});
// The former "late book cover" scroll-anchoring regression is retired: the book covers and the selected-article link it
// guarded are no longer on the homepage (sprint 1). The scroll-anchoring CSS for .editorial-home is kept.

test('retired saved German migrates safely across pages and the simulation',async({page})=>{
 await page.addInitScript(()=>{if(!localStorage.getItem('avs-lang'))localStorage.setItem('avs-lang','de');localStorage.setItem('avs-consent',JSON.stringify({v:4,ext:false,ana:false,ts:Date.now()}))});
 await page.goto('/home-archief.html');await expect(page.locator('html')).toHaveAttribute('lang','nl');expect(await page.evaluate(()=>localStorage.getItem('avs-lang'))).toBe('nl');
 await expect(page.locator('[data-lang="de"], [lang="de"], meta[content="de_DE"]')).toHaveCount(0);
 await page.goto('/coherence.html');await expect(page.locator('html')).toHaveAttribute('lang','nl');await expect(page.locator('.lgx[lang="de"]')).toHaveCount(0);
 await page.goto('/coherence-sim.html?lang=de');await expect(page.locator('html')).toHaveAttribute('lang','nl');await page.locator('#b-step').click();await expect(page.locator('#b-reset')).toBeEnabled();
});
