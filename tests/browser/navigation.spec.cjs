const {test,expect}=require('playwright/test');
const { verifyPublicJourneys } = require('../../scripts/verify-production.cjs');
const executiveJourneys = [
  { home:'/', lang:'nl-BE', challenge:'/uitdagingen/', services:'/diensten/',
    blog:['/blog/marge-herstellen/', '/blog/wat-uw-procedure-niet-laat-zien/', '/blog/welk-project-zet-u-stil/'] },
  { home:'/fr/', lang:'fr-BE', challenge:'/fr/defis/', services:'/fr/services/',
    blog:['/fr/blog/retablir-la-marge/', '/fr/blog/ce-que-votre-procedure-ne-montre-pas/', '/fr/blog/quel-projet-mettre-en-pause/'] },
  { home:'/en/', lang:'en-GB', challenge:'/en/challenges/', services:'/en/services/',
    blog:['/en/blog/recover-operating-margin/', '/en/blog/what-your-procedure-leaves-out/', '/en/blog/which-project-should-you-pause/'] },
];

for (const journey of executiveJourneys) {
  test('leaders reach commercial evidence and diagnosis in ' + journey.lang, async ({page, baseURL}) => {
    const home = new URL(journey.home, baseURL).href;
    await page.goto(home, {waitUntil:'domcontentloaded'});
    await page.locator('.hero-journeys a[href="' + journey.challenge + '"]').press('Enter');
    const challenge = new URL(journey.challenge, baseURL).href;
    await expect(page).toHaveURL(challenge);
    for (const [index, post] of journey.blog.entries()) {
      const entry = page.locator('#directievraagstukken a').nth(index);
      await expect(entry).toHaveAttribute('href', post);
      await entry.press('Enter');
      await expect(page).toHaveURL(new URL(post, baseURL).href);
      await expect(page.locator('html')).toHaveAttribute('lang', journey.lang);
      await expect(page.locator('main .blog-body section h2')).toHaveCount(4);
      await page.goBack({waitUntil:'domcontentloaded'});
      await expect(page).toHaveURL(challenge);
    }
    await page.locator('#directievraagstukken + .route-actions .action').press('Enter');
    await expect(page).toHaveURL(new URL(journey.services + '#diagnose-start', baseURL).href);
    const start = page.locator('#diagnose-start');
    await expect(start).toBeFocused();
    await expect(start.locator(':scope > p')).toHaveCount(2);
    const exampleParagraphs = journey.lang === 'nl-BE' ? 0 : 4;
    await expect(start.locator('p')).toHaveCount(2 + exampleParagraphs);
    await expect(start.locator('section[aria-labelledby="diagnose-example-title"] p')).toHaveCount(exampleParagraphs);
    await expect(page.locator('#diagnose-uitkomst ul > li')).toHaveCount(3);
    const contact = page.locator('#diagnose-start + .route-actions .action');
    await contact.press('Enter');
    await expect(page).toHaveURL(new URL(journey.home + 'contact/', baseURL).href);
    await expect(page.locator('#contact-email')).toBeVisible();
  });
}

test('the public verifier follows all 27 commercial link destinations', async ({page, baseURL}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'The public verifier uses desktop Chromium');
  const results = await verifyPublicJourneys(page, baseURL);
  expect(results.map(({language, status}) => [language, status])).toEqual(
    ['nl-BE', 'fr-BE', 'en-GB'].flatMap(language => Array.from({length:9}, () => [language, 200])),
  );
});

test('the public verifier rejects unexpected nested diagnosis paragraphs', async ({page, baseURL}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'The public verifier uses desktop Chromium');
  await page.route('**/fr/services/', async route => {
    const response = await route.fetch();
    const html = await response.text();
    const marker = '<h3 id="diagnose-example-title">Exemple fictif de mission de diagnostic</h3>';
    expect(html).toContain(marker);
    await route.fulfill({response, body:html.replace(marker, marker + '<p>Unexpected extra paragraph</p>')});
  });
  await expect(verifyPublicJourneys(page, baseURL)).rejects.toThrow('Diagnosis preparation or deliverables missing');
});

// Release 2 (23 Nov 2026, owner decision): one flat menu without dropdowns: Home · Orion · Workflow-automatisering ·
// Bedrijfsontwikkeling · Training · Maandelijks Magazine · Insights, plus one pilot mailto action. The Oplossingen disclosure
// cases left with the dropdown; keyboard, resize and contrast coverage now applies to the flat list.
// Appointment page (23 Nov 2026): the pilot action opens afspraak.html instead of a mail.
const PILOT='afspraak.html';
const copy={nl:{primary:['Home','Orion','Workflow-automatisering','Bedrijfsontwikkeling','Training','Maandelijks Magazine','Insights'],work:'Plan een pilotgesprek',orion:'De vragenlijst van uw klant, ingevuld vanuit uw eigen documenten.',training:'Uw mensen leren werken met AI en automatisering.'},fr:{primary:['Accueil','Orion','Automatisation des workflows','Développement d’entreprise','Formation','Magazine mensuel','Insights'],work:'Planifier un entretien pilote',orion:'Le questionnaire de votre client, complété à partir de vos propres documents.',training:'Vos collaborateurs apprennent à travailler avec l’IA et l’automatisation.'}};
async function seed(page,lang='nl'){await page.addInitScript(l=>{localStorage.setItem('avs-lang',l);localStorage.setItem('avs-consent',JSON.stringify({v:4,ext:false,ana:false,ts:Date.now()}))},lang)}
async function activate(locator,info){if(info.project.use.isMobile)await locator.tap();else await locator.click()}
async function openMenu(page,info){if(await page.locator('#burger').isVisible()&&!await page.locator('#navlist').isVisible())await activate(page.locator('#burger'),info)}
for(const [lang,text]of Object.entries(copy))test('the seven menu items and the pilot action route correctly in '+lang,async({page},info)=>{
 await seed(page,lang);await page.goto('/home-archief.html');await openMenu(page,info);
 await expect(page.locator('#navlist a.l:not(.nav-work)')).toHaveText(text.primary);
 await expect(page.locator('#navlist .nav-work')).toHaveAccessibleName(text.work);await expect(page.locator('#navlist .nav-work')).toHaveAttribute('href',PILOT);
 await expect(page.locator('#navlist .nav-toggle, #navlist .nav-sub')).toHaveCount(0);
 await expect(page.locator('#navlist [aria-current]')).toHaveCount(1);await expect(page.locator('#navlist a.l[href="index.html"]')).toHaveAttribute('aria-current','page');
 await expect(page.locator('.nav .brand')).toHaveAttribute('href','index.html');
 if(await page.locator('.nav').evaluate(e=>e.classList.contains('open')))await expect.poll(()=>page.locator('.nav').evaluate(e=>getComputedStyle(e).backgroundColor)).toBe('rgb(255, 255, 255)');else{await expect(page.locator('html')).toHaveClass(/nav-over/);await expect.poll(()=>page.locator('#navlist a.l[href="orion.html"]').evaluate(e=>getComputedStyle(e).color)).toBe('rgb(255, 255, 255)');}
 await activate(page.locator('#navlist a.l[href="orion.html"]'),info);
 await expect(page).toHaveURL(/\/orion\.html$/);await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('h1')).toHaveText(text.orion);
 await expect(page.locator('#navlist a.l[href="orion.html"]')).toHaveAttribute('aria-current','page');await expect(page.locator('#navlist [aria-current]')).toHaveCount(1);
 await openMenu(page,info);await activate(page.locator('#navlist a.l[href="training.html"]'),info);
 await expect(page).toHaveURL(/\/training\.html$/);await expect(page.locator('h1')).toHaveText(text.training);await expect(page.locator('#navlist a.l[href="training.html"]')).toHaveAttribute('aria-current','page');
 for(const route of ['automatisering.html','coherence.html','journal.html','insights.html']){await openMenu(page,info);await activate(page.locator(`#navlist a.l[href="${route}"]`),info);await expect(page).toHaveURL(new RegExp('/'+route.replace('.','\\.')+'$'));await expect(page.locator(`#navlist a.l[href="${route}"]`)).toHaveAttribute('aria-current','page');await expect(page.locator('#navlist [aria-current]')).toHaveCount(1);}
 await expect(page.locator('a[href="veiligheid.html"]')).toHaveCount(0);
 await activate(page.locator('.nav .brand'),info);await expect(page).toHaveURL(lang==='fr'?/\/fr\/$/:/\/index\.html$/);await expect(page.locator('html')).toHaveAttribute('lang',lang==='fr'?'fr-BE':'nl-BE');
});
test('keyboard reaches every menu item in order and the mobile menu closes with Escape',async({page},info)=>{
 await seed(page);await page.goto('/home-archief.html');await openMenu(page,info);
 const links=page.locator('#navlist a.l');await expect(links).toHaveCount(8);
 await links.first().focus();for(let i=1;i<8;i++){await page.keyboard.press('Tab');await expect(links.nth(i)).toBeFocused();}
 await page.locator('#lang-btn-top').click();await page.locator('.lang-top [data-lang="fr"]').click();await expect(page.locator('html')).toHaveAttribute('lang','fr');
 await openMenu(page,info);await expect(page.locator('#navlist a.l[href="automatisering.html"]')).toHaveText('Automatisation des workflows');
 if(await page.locator('#burger').isVisible()){await page.keyboard.press('Escape');await expect(page.locator('#navlist')).toBeHidden();await expect(page.locator('#burger')).toBeFocused()}
});
test('resizing keeps the same ordered menu with a single final pilot action on mobile and desktop',async({page})=>{
 await seed(page,'fr');await page.setViewportSize({width:1440,height:900});await page.goto('/home-archief.html');
 await expect(page.locator('#navlist >li').last()).toHaveClass('nav-action');await expect(page.locator('#navlist >li')).toHaveCount(8);
 if(await page.locator('#burger').isHidden())for(const link of await page.locator('#navlist a.l').all())await expect(link).toBeInViewport();
 await page.setViewportSize({width:320,height:568});await expect(page.locator('#burger')).toBeVisible();await page.locator('#burger').click();
 await expect(page.locator('#navlist >li').last()).toHaveClass('nav-action');await expect(page.locator('#navlist .nav-work')).toHaveCount(1);
 await page.locator('html').evaluate(e=>e.style.fontSize='200%');await page.locator('#navlist .nav-work').scrollIntoViewIfNeeded();await expect(page.locator('#navlist .nav-work')).toBeInViewport();await page.locator('html').evaluate(e=>e.style.fontSize='');
 for(const link of await page.locator('#navlist a.l').all()){const box=await link.boundingBox();if(box){expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(321);}}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.setViewportSize({width:1440,height:900});await expect(page.locator('#navlist >li').last()).toHaveClass('nav-action');await expect(page.locator('#burger')).toHaveAttribute('aria-expanded','false');
});
for(const reducedMotion of ['no-preference','reduce'])test('menu and overview routes work without JavaScript and '+reducedMotion+' motion',async({browser,baseURL})=>{
 const context=await browser.newContext({javaScriptEnabled:false,reducedMotion,viewport:{width:390,height:844}});const page=await context.newPage();try{
 await page.goto(baseURL+'/home-archief.html');await expect(page.locator('main')).toHaveCSS('visibility','visible');await expect(page.locator('#navlist a[href="training.html"]')).toBeVisible();await page.locator('#navlist a[href="training.html"]').click();await expect(page).toHaveURL(/\/training\.html$/);
 // Release 2: Oplossingen left the menu; its overview with topic links stays a published route.
 await page.goto(baseURL+'/oplossingen.html');await expect(page.locator('main')).toHaveCSS('visibility','visible');await expect(page.locator('.topic-links a')).toHaveCount(3);await page.locator('.topic-links a[href="orion.html"]').click();await expect(page).toHaveURL(/\/orion\.html$/);
 // Coherence for kmo's (23 Nov 2026): Coherentie has no topic links; value.html stays a published route.
 await page.goto(baseURL+'/coherence.html');await expect(page.locator('.topic-links')).toHaveCount(0);expect((await page.request.get(baseURL+'/value.html')).status()).toBe(200);
 await page.goto(baseURL+'/approach.html');await expect(page.locator('main')).toHaveCSS('visibility','visible');await expect(page.locator('.topic-links a[href="eca.html"]')).toBeVisible();await page.locator('.topic-links a[href="eca.html"]').click();await expect(page).toHaveURL(/\/eca\.html$/);
 }finally{await context.close()}
});

// Executive Radar left the menu; its URL keeps working and its logo return preserves the language.
for(const lang of ['nl','fr'])test('Executive Radar stays reachable outside the menu and logo return preserves '+lang,async({page},info)=>{
 await seed(page,lang);await page.goto('/home-archief.html');await openMenu(page,info);await expect(page.locator('#navlist a.l')).toHaveText([...copy[lang].primary,copy[lang].work+' →']);await expect(page.locator('#navlist a[href^="executive-radar"]')).toHaveCount(0);
 await page.goto('/executive-radar/?lang='+lang);await expect(page.locator('html')).toHaveAttribute('lang',lang+'-BE');await expect(page.locator('.product-identity > strong')).toContainText('Executive Radar');await page.locator('.site-header .identity').click();await expect(page).toHaveURL(lang==='fr'?/\/fr\/$/:/\/index\.html[?]lang=nl$/);await expect(page.locator('html')).toHaveAttribute('lang',lang==='fr'?'fr-BE':'nl-BE');
});
