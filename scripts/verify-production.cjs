const fs=require('node:fs'),{chromium}=require('playwright');
async function getRadarPublicPayload(request,url,origin){
  const base=new URL(origin).origin,target=new URL(url);
  if(target.origin!==base||target.username||target.password)throw Error('Unexpected external Radar payload URL');
  // Never follow a script redirect: even a subsequently rejected foreign response
  // would already have sent a request outside the verified publication origin.
  const response=await request.get(target.href,{maxRedirects:0});
  if(new URL(response.url()).origin!==base)throw Error('Unexpected external Radar payload response');
  if(response.status()!==200)throw Error('Radar public payload unavailable (HTTP '+response.status()+'): '+target.pathname);
  return response;
}
async function verifyRadarPublicSurface(page,origin='https://grow-faster.be'){
  const policy=require('./baies-dev-public-policy.cjs'),base=new URL(origin).origin,scriptCache=new Map(),results=[],writes=[];
  const requestListener=request=>{if(!['GET','HEAD'].includes(request.method()))writes.push(request.method()+' '+new URL(request.url()).pathname);};page.on('request',requestListener);
  try{
    for(const route of ['executive-radar','baies-dev'])for(const lang of ['nl','fr']){
      const response=await page.goto(base+'/'+route+'/?lang='+lang+'#about');if(!response||response.status()!==200)throw Error('Radar public route unavailable: '+route+' '+lang);
      if(new URL(response.url()).origin!==base)throw Error('Unexpected external Radar page response');
      const raw=await response.text(),findings=policy.inspectPublicText(route+'/index.html',raw);if(findings.length)throw Error(findings.join('\n'));
      const scripts=[...raw.matchAll(/<script\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi)].map(match=>new URL(policy.decodePolicyText(match[1]||match[2]||match[3]),response.url()));
      if(!scripts.length)throw Error('Radar runtime scripts missing: '+route);
      for(const script of scripts){if(script.origin!==base)throw Error('Unexpected external Radar script');if(!scriptCache.has(script.href)){
        const payload=await getRadarPublicPayload(page.request,script.href,base);
        const text=await payload.text(),violations=policy.inspectPublicText(script.pathname,text);if(violations.length)throw Error(violations.join('\n'));
        scriptCache.set(script.href,{path:script.pathname+script.search,sha256:require('node:crypto').createHash('sha256').update(text).digest('hex')});
      }}
      const current=new URL(page.url());if(current.pathname!=='/'+route+'/'||current.searchParams.get('lang')!==lang||current.hash!=='#overview')throw Error('Removed Radar About route did not safely preserve locale: '+route+' '+lang);
      if(await page.locator('html').getAttribute('lang')!==lang+'-BE'||!await page.locator('#overview').isVisible())throw Error('Radar overview fallback unavailable: '+route+' '+lang);
      if(await page.locator('#about,#heading-about,[data-view=about],[href="#about"],[id^=signup-]').count())throw Error('Internal Radar About DOM remains public');
      const views=await page.locator('#product-links .nav-link').evaluateAll(links=>links.map(link=>link.dataset.view));
      if(JSON.stringify(views)!==JSON.stringify(['overview','dashboard','radar','evidence','editorial']))throw Error('Expected exactly five public Radar views');
      results.push({route:route+'/',language:lang,internalAboutAbsent:true,legacyHashFallback:'overview',publicViews:views,rawSha256:require('node:crypto').createHash('sha256').update(raw).digest('hex')});
    }
    if(writes.length)throw Error('Unexpected Radar write request: '+writes.join(', '));
    return {routes:results,scripts:[...scriptCache.values()],readOnly:true,writes:0};
  }finally{page.off('request',requestListener);}
}

async function verifySeiHomepage(page) {
  const site = 'https://grow-faster.be';
  const locales = [
    { path: '/', lang: 'nl-BE', heading: 'Waarom loopt uw strategische doel achter?', sources: 'Bronnen' },
    { path: '/fr/', lang: 'fr-BE', heading: 'Pourquoi votre objectif prend-il du retard', sources: 'Sources' },
    { path: '/en/', lang: 'en-GB', heading: 'Why is your strategic objective behind schedule?', sources: 'Evidence' },
  ];
  const response = await page.goto(site + '/');
  if (response?.status() !== 200) throw Error('SEI homepage unavailable');
  const results = [];
  for (const { path, lang, heading, sources } of locales) {
    const switcher = page.locator('.locales a[hreflang="' + lang + '"]');
    if (new URL(page.url()).pathname !== path) await switcher.click();
    await page.waitForURL(site + path);
    await page.locator('#hero-title').waitFor({state:'visible'});
    if (await page.locator('html').getAttribute('lang') !== lang ||
        !(await page.locator('#hero-title').innerText()).includes(heading) ||
        await page.locator('link[rel=canonical]').getAttribute('href') !== site + path) {
      throw Error('Unexpected SEI content or language at ' + path);
    }
    const reveal = page.locator('.scan summary');
    const layer = page.locator('.layers strong').filter({hasText:sources});
    if (await layer.isVisible()) throw Error('SEI sources revealed before activation in ' + lang);
    await reveal.focus();
    await page.keyboard.press('Enter');
    await layer.waitFor({state:'visible'});
    await reveal.click();
    await layer.waitFor({state:'hidden'});
    const action = await page.locator('main .action').first().getAttribute('href');
    if (!action?.startsWith('mailto:info@grow-faster.be?subject=')) throw Error('Missing SEI contact action in ' + lang);
    results.push({route:path, language:lang, reveal:'passed', contact:'mailto'});
  }
  return results;
}

async function main(){
  const browser=await chromium.launch({headless:true,...(process.env.TEST_BROWSER_EXECUTABLE?{executablePath:process.env.TEST_BROWSER_EXECUTABLE}:{})});
  try{
    const page=await browser.newPage();await page.addInitScript(()=>{localStorage.setItem('avs-lang','nl');localStorage.setItem('avs-consent',JSON.stringify({v:4,ext:false,ana:false,ts:Date.now()}))});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));const results=[];
    results.push(...await verifySeiHomepage(page));
    for(const route of ['home-archief.html','coherence.html','insights.html']){
      const response=await page.goto('https://grow-faster.be/'+route);if(response.status()!==200)throw Error(route+': HTTP '+response.status());
      // Release 2: About (Contact) moved from the menu to the footer.
      await page.locator('footer a[href="about.html"]').last().click();await page.waitForURL('https://grow-faster.be/about.html');
      if(await page.evaluate(()=>scrollY)>8)throw Error('Contact scrolled from '+route);results.push({route,contactTop:true});
    }
    // Release 2 menu: seven flat items without dropdowns and one pilot mailto action; no Veiligheid page.
    await page.goto('https://grow-faster.be/home-archief.html');
    const menu=await page.locator('#navlist a.l:not(.nav-work)').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
    if(JSON.stringify(menu)!==JSON.stringify(['index.html','orion.html','automatisering.html','coherence.html','training.html','journal.html','insights.html']))throw Error('Unexpected menu: '+menu.join(', '));
    if(await page.locator('#navlist .nav-toggle, #navlist .nav-sub').count())throw Error('The menu must not have dropdowns');
    if(await page.locator('#navlist a.nav-work[href="afspraak.html"]').count()!==1)throw Error('Expected one pilot action to the appointment page');
    if(await page.locator('a[href="veiligheid.html"]').count())throw Error('Veiligheid is not part of this release');
    if(await page.locator('#burger').isVisible())await page.locator('#burger').click();
    await page.locator('#navlist a.l[href="orion.html"]').click();await page.waitForURL('https://grow-faster.be/orion.html');
    if(!await page.locator('#hero h1').isVisible())throw Error('Orion page unavailable from navigation');
    results.push({route:'orion.html',fromMenu:true});
    // The archived homepage retains the earlier application cards and both Orion film routes stay available.
    const film=await page.locator('#orion-film video').evaluate(v=>({poster:v.getAttribute('poster'),src:v.querySelector('source').getAttribute('src'),fr:v.dataset.srcFr}));
    if(film.src!=='media/orion-werking-nl.mp4'||film.fr!=='media/orion-werking-fr.mp4'||film.poster!=='img/orion-werking-nl.webp')throw Error('Orion film markup unexpected: '+JSON.stringify(film));
    if(await page.locator('#orion-film-text li').count()!==7)throw Error('Orion film text alternative incomplete');
    await page.goto('https://grow-faster.be/home-archief.html');
    if(await page.locator('#orion-film').count()!==0)throw Error('Orion film still on the homepage');
    if(await page.locator('#toepassingen .toep-kaart').count()!==4)throw Error('Expected four application cards');
    for(const file of ['media/orion-werking-nl.mp4','media/orion-werking-fr.mp4','media/hero-toepassingen-1920.mp4','media/hero-toepassingen-4k.mp4']){
      const head=await page.request.head('https://grow-faster.be/'+file);if(head.status()!==200)throw Error(file+' returned '+head.status());}
    results.push({route:'orion.html',film:true});
    await page.goto('https://grow-faster.be/books.html');
    await page.locator('main a.btn[href="workshop.html"]').first().click();
    await page.waitForURL('https://grow-faster.be/workshop.html');
    if(new URL(page.url()).pathname!=='/workshop.html')throw Error('Books workshop link did not open the offer');
    for(const [lang,title]of [['nl','Van AI-pilot naar bedrijfswaarde'],['fr','Du pilote IA à la valeur pour l’entreprise']]){
      if(await page.locator('html').getAttribute('lang')!==lang){await page.locator('#lang-btn-top').click();await page.locator('.lang-top [data-lang="'+lang+'"]').click()}
      if(!(await page.locator('h1').innerText()).includes(title))throw Error('Workshop heading mismatch: '+lang);
      if(!await page.locator('#request-form').isVisible())throw Error('Workshop request unavailable: '+lang);
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw Error('Workshop overflow: '+lang);
      results.push({route:'workshop.html',language:lang,requestAvailable:true});
    }
    await page.goto('https://grow-faster.be/approach.html');
    await page.locator('.topic-links a[href="eca.html"]').click();await page.waitForURL('https://grow-faster.be/eca.html');
    if(!await page.locator('#assessment').isVisible())throw Error('Anonymous ECA unavailable from Approach');
    results.push({route:'approach.html',ecaTopicRoute:true});
    await page.goto('https://grow-faster.be/approach.html');
    const workshopEntry=page.locator('#approach-workshop-cta');
    const entry=await workshopEntry.boundingBox();
    if(!entry||entry.y<0||entry.y+entry.height>await page.evaluate(()=>innerHeight))throw Error('Approach workshop entry is not fully visible without scrolling');
    await workshopEntry.click();await page.waitForURL('https://grow-faster.be/workshop.html');
    results.push({route:'approach.html',workshopAboveFold:true});
    await page.goto('https://grow-faster.be/home-archief.html');
    if(await page.locator('#burger').isVisible())await page.locator('#burger').click();
    await page.locator('#navlist a.l[href="coherence.html"]').click();await page.waitForURL('https://grow-faster.be/coherence.html');
    // Release 2: Bedrijfsontwikkeling (coherence.html) ends in its own conversation mail; Books stays a direct route.
    if(await page.locator('#contact-gesprek').getAttribute('href')!=='afspraak.html?onderwerp=organisatie')throw Error('Bedrijfsontwikkeling call to action missing');
    await page.goto('https://grow-faster.be/books.html');
    for(const [lang,label]of [['fr','Lire l’aperçu pour les dirigeants'],['nl','Lees de executive preview']]){
      if(await page.locator('html').getAttribute('lang')!==lang){await page.locator('#lang-btn-top').click();await page.locator('.lang-top [data-lang="'+lang+'"]').click()}
      if(!(await page.locator('.book-download').innerText()).includes(label))throw Error('Book download language mismatch: '+lang);
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw Error('Book overflow: '+lang);
      results.push({route:'books.html',language:lang,freeDownloadAvailable:true});
    }
    // Release 2: the Maandelijks Magazine (journal.html) replaces the Executive Journal; the old French address forwards to it.
    await page.goto('https://grow-faster.be/home-archief.html');
    if(await page.locator('#burger').isVisible())await page.locator('#burger').click();
    await page.locator('#navlist a.l[href="journal.html"]').click();await page.waitForURL('https://grow-faster.be/journal.html');
    if(await page.locator('html').getAttribute('lang')!=='nl'||(await page.locator('h1').innerText())!=='Grow Faster Magazine')throw Error('Dutch Magazine unavailable');
    await page.locator('#lang-btn-top').click();await page.locator('.lang-top [data-lang="fr"]').click();
    if(await page.locator('html').getAttribute('lang')!=='fr'||!(await page.locator('#editie-1 h2').innerText()).includes('ressaisie'))throw Error('French Magazine unavailable');
    await page.goto('https://grow-faster.be/journal-fr.html');await page.waitForURL('https://grow-faster.be/journal.html?lang=fr');
    results.push({route:'journal.html',magazine:true,languages:['nl','fr'],oldFrenchAddressForwards:true});
    const publication=require('../tests/book-publication.json');
    const pdf=await page.request.get('https://grow-faster.be/'+publication.file);
    if(pdf.status()!==200||!pdf.headers()['content-type']?.startsWith('application/pdf'))throw Error('Public book PDF unavailable');
    const bytes=await pdf.body();if(bytes.length!==publication.bytes||require('node:crypto').createHash('sha256').update(bytes).digest('hex')!==publication.sha256)throw Error('Public PDF differs from approved publication');if((await page.request.get('https://grow-faster.be/books/design-for-coherence.pdf')).status()!==404)throw Error('Full book PDF must not be public');
    results.push({route:publication.file,bytes:bytes.length,sha256:publication.sha256});
    const radar=await verifyRadarPublicSurface(page);results.push({radarPublicContent:radar});
    if(errors.length)throw Error(errors.join('\n')); fs.mkdirSync('reports',{recursive:true});fs.writeFileSync('reports/production-smoke.json',JSON.stringify({results,errors,at:new Date().toISOString()},null,2));
  }finally{await browser.close()}
}
module.exports={verifyRadarPublicSurface,getRadarPublicPayload,verifySeiHomepage};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
