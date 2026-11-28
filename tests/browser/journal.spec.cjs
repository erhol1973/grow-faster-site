const {test,expect}=require('playwright/test');
// Release 2 (23 Nov 2026, owner decision): the Maandelijks Magazine for kmo's replaces the Executive Journal reader (Monthly Issue 01,
// page navigation and HubSpot subscription). Coverage moves to the new page, its menu item, language switch and old French address.
test.beforeEach(async({page})=>{await page.addInitScript(()=>{localStorage.setItem('avs-lang','nl');localStorage.setItem('avs-consent',JSON.stringify({v:4,ext:false,ana:false,ts:Date.now()}))})});
test('Maandelijks Magazine opens from the menu and switches language without losing the page',async({page},info)=>{
 await page.goto('/home-archief.html');if(await page.locator('#burger').isVisible())await page.locator('#burger').click();
 await page.locator('#navlist a.l[href="journal.html"]').click();await expect(page).toHaveURL(/\/journal\.html$/);
 await expect(page.locator('h1')).toHaveText('Grow Faster Magazine');await expect(page.locator('#navlist a.l[href="journal.html"]')).toHaveAttribute('aria-current','page');
 await expect(page.locator('#editie-1 h2')).toHaveText('Overtypen, de verspilling die niemand ziet');
 await page.locator('#lang-btn-top').click();await page.locator('.lang-top [data-lang="fr"]').click();
 await expect(page.locator('html')).toHaveAttribute('lang','fr');await expect(page).toHaveURL(/\/journal\.html$/);
 await expect(page.locator('#editie-1 h2')).toHaveText('La ressaisie, le gaspillage que personne ne voit');
 await expect(page.locator('#hero-abo')).toHaveAttribute('href','mailto:info@grow-faster.be?subject=Magazine');
 await expect(page.locator('main form')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('the old French Executive Journal address lands on the Maandelijks Magazine in French',async({page})=>{
 await page.goto('/journal-fr.html');await expect(page).toHaveURL(/\/journal\.html\?lang=fr$/);await expect(page.locator('html')).toHaveAttribute('lang','fr');
 await expect(page.locator('h1')).toHaveText('Grow Faster Magazine');
});

// Edition 1 (24 Nov 2026): the full article renders in both languages, including the keys loaded from i18n-journal.js.
test('edition 1 reads in Dutch and French, table and sources included, without horizontal overflow',async({page})=>{
 await page.goto('/journal.html');
 await expect(page.locator('#editie-1 .editie h3')).toHaveText(['Overtypen, de verspilling die niemand ziet', 'Inhoud', 'Van de redactie', 'In het kort', 'De verspilling', 'Waar overtypen zit: zes plekken in de kmo', 'Een dinsdag op kantoor', 'Eén voorbeeld', 'Waarom niemand het ziet', 'De aanpak', 'Welke taak eerst?', 'Twee weken tellen: het formulier', 'Wat het oplevert', 'Wat Orion doet, en wat niet', 'Veelgestelde vragen', 'Checklist: is deze taak klaar om te automatiseren?', 'Herkent u deze verspilling?', 'Bronnen', 'Uw voorbeeld in een volgende editie', 'December 2026']);
 await expect(page.locator('#editie-1 .editie-stappen:not(.fb-plekken) li')).toHaveCount(4);await expect(page.locator('#editie-1 .fb-plekken li')).toHaveCount(6);
 await expect(page.locator('#editie-1 .editie-tabel:not(.fb-formulier) tbody tr')).toHaveCount(3);await expect(page.locator('#editie-1 .fb-formulier tbody tr')).toHaveCount(8);
 await expect(page.locator('#editie-1 .editie-bronnen a').first()).toHaveAttribute('href','https://doi.org/10.1136/bmjopen-2012-002406');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.locator('#lang-btn-top').click();await page.locator('.lang-top [data-lang="fr"]').click();
 await expect(page.locator('#editie-1 .editie h3')).toHaveText(['La ressaisie, le gaspillage que personne ne voit', 'Sommaire', 'Le mot de la rédaction', 'En bref', 'Le gaspillage', 'Où se cache la ressaisie : six endroits dans la PME', 'Un mardi au bureau', 'Un exemple', 'Pourquoi personne ne la voit', 'L’approche', 'Quelle tâche en premier ?', 'Compter pendant deux semaines : le formulaire', 'Ce que cela rapporte', 'Ce qu’Orion fait, et ce qu’il ne fait pas', 'Questions fréquentes', 'Check-list : cette tâche est-elle prête à être automatisée ?', 'Reconnaissez-vous ce gaspillage ?', 'Sources', 'Votre exemple dans une prochaine édition', 'Décembre 2026']);
 await expect(page.locator('#editie-1 .editie-stappen:not(.fb-plekken) strong').first()).toHaveText('Comptez d’abord.');
 await expect(page.locator('#editie-1 .editie-tabel:not(.fb-formulier) th').first()).toHaveText('Ce que vous mesurez');
 await expect(page.locator('#editie-1 .eyebrow')).toHaveText('Première édition, novembre 2026');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

// Flipboek (24 Nov 2026, owner request): the edition reads as a magazine with pages that turn, two pages side by side on a wide
// screen and one page on a phone. Pages that are not shown are inert, so links on them cannot take keyboard focus.
test('edition 1 turns its pages with the buttons and the arrow keys, and every page fits its sheet',async({page},info)=>{
 await page.goto('/journal.html');
 // Since the sliding hero (25 Nov 2026) the book sits below the fold on phones; its lazy cover loads once the reader reaches it.
 await page.locator('#flipboek').scrollIntoViewIfNeeded();
 const nr=page.locator('#fb-nr'),mobile=info.project.name.startsWith('mobile');
 await expect(nr).toHaveText('1 / 32');
 await expect(page.locator('#fb-vorige')).toBeDisabled();
 await expect(page.locator('[data-pagina="1"] .fb-titel')).toBeVisible();
 await page.locator('#fb-volgende').click();
 await expect(nr).toHaveText(mobile?'2 / 32':'2 - 3 / 32');
 await expect(page.locator('[data-pagina="2"] h3')).toBeVisible();
 await expect(page.locator('[data-pagina="31"]')).toHaveAttribute('inert','');
 await page.locator('#fb-volgende').focus();await page.keyboard.press('ArrowRight');
 await expect(nr).toHaveText(mobile?'3 / 32':'4 - 5 / 32');
 await page.keyboard.press('ArrowLeft');
 await expect(nr).toHaveText(mobile?'2 / 32':'2 - 3 / 32');
 for(let i=0;i<34;i++)await page.locator('#fb-volgende').click({force:true}).catch(()=>{});
 await expect(nr).toHaveText('32 / 32');
 await expect(page.locator('#fb-volgende')).toBeDisabled();
 await expect(page.locator('[data-pagina="32"] .fb-titel')).toHaveText('December 2026');
 await expect.poll(()=>page.locator('[data-pagina="1"] img').evaluate(i=>i.complete&&i.naturalWidth>0&&/magazine-editie-1-omslag-(700|1400)\.webp$/.test(i.currentSrc))).toBe(true);
 // No page may need to scroll: text that falls off a sheet is unreadable.
 const overflow=await page.evaluate(()=>[...document.querySelectorAll('.fb-pagina')].map(p=>{const r=p.getBoundingClientRect();let max=0;for(const e of p.querySelectorAll('h3,p,li,td,th,a'))max=Math.max(max,e.getBoundingClientRect().bottom-r.bottom);return p.dataset.pagina+':'+Math.round(max)}).filter(s=>+s.split(':')[1]>0));
 expect(overflow).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

// 25 Nov 2026 (owner decision): dedicated magazines page with a sliding hero, an archive of editions and deep links into the flipbook.
test('the sliding hero moves with arrows, dots and pause, and the part tiles open the flipbook on their page',async({page})=>{
 await page.goto('/journal.html');
 const dots=page.locator('#mz-stippen button');await expect(dots).toHaveCount(5);
 await expect(dots.nth(0)).toHaveAttribute('aria-current','true');
 await page.locator('#mz-pauze').click();await expect(page.locator('#mz-pauze')).toHaveAttribute('aria-pressed','true');
 await page.locator('#mz-volgende').click();await expect(dots.nth(1)).toHaveAttribute('aria-current','true');
 await dots.nth(4).click();await expect(dots.nth(4)).toHaveAttribute('aria-current','true');
 await expect.poll(()=>page.evaluate(()=>{const t=document.getElementById('mz-track'),s=t.querySelectorAll('.mz-slide')[4];return Math.abs(s.getBoundingClientRect().left-t.getBoundingClientRect().left)<2})).toBe(true);
 await page.locator('#mz-vorige').click();await expect(dots.nth(3)).toHaveAttribute('aria-current','true');
 await expect(page.locator('#boek')).toHaveCount(0);await expect(page.locator('main #contact')).toHaveCount(0);
 await expect(page.locator('#edities .mz-nummer')).toHaveCount(3);
 await page.locator('#in-editie-1 .mz-deel[data-fb-pagina="17"]').click();
 await expect(page.locator('#fb-nr')).toContainText(/17/);
 await expect(page.locator('.fb-pagina[data-pagina="17"]')).not.toHaveAttribute('inert','');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

// Content studio (sponsor decision 25 Nov 2026): a published mag- value replaces the page text in NL and FR; the flipbook keeps working.
test('a published content-studio text replaces the magazine page text in Dutch and French',async({page})=>{
 await page.route('**/assets/cms-config.js*',r=>r.fulfill({contentType:'application/javascript',body:"window.GF_CMS_CONFIG={url:'https://dbooobckaqbkrmkpcuem.supabase.co',key:'public-test-key'};"}));
 const calls=[];await page.route('https://dbooobckaqbkrmkpcuem.supabase.co/**',r=>{calls.push(r.request().url());return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify([{content:{settings:{fields:{'mag-01':{type:'text',nl:'Gepubliceerde kicker <b>veilig</b>',fr:'Surtitre publié'}}}}}])});});
 await page.goto('/journal.html');
 await expect(page.locator('[data-cms="mag-01"]')).toHaveText('Gepubliceerde kicker <b>veilig</b>');await expect(page.locator('[data-cms="mag-01"] b')).toHaveCount(0);
 await page.locator('#lang-btn-top').click();await page.locator('.lang-top [data-lang="fr"]').click();
 await expect(page.locator('html')).toHaveAttribute('lang','fr');await expect(page.locator('[data-cms="mag-01"]')).toHaveText('Surtitre publié');
 await expect(page.locator('#editie-1 h2')).toHaveText('La ressaisie, le gaspillage que personne ne voit');
 expect(calls.length).toBeGreaterThan(0);expect(calls.every(u=>u.includes('/cms_publications?')&&u.includes('journal'))).toBe(true);
 await page.locator('#fb-volgende').click();await expect(page.locator('#fb-nr')).not.toHaveText('1 / 32');
});
