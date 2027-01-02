'use strict';
// Inhoud en opbouw van alle pagina's. scripts/build.cjs schrijft ze als gewone HTML naar dist/.
const vakken = require('./vakken.cjs');
const HOST = 'https://werq.be';
const MAIL = 'info@grow-faster.be';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pijl = '<svg viewBox="0 0 20 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M0 7h18M12 1l6 6-6 6"/></svg>';

const srcset = (naam, breedtes, ext) => breedtes.map(b => `/img/${naam}-${b}.${ext} ${b}w`).join(', ');
function beeld(naam, { sizes, alt = '', lui = true, breedtes = [480, 800, 1600], w = 1600, h = 1200 }) {
  return `<picture><source type="image/avif" srcset="${srcset(naam, breedtes, 'avif')}" sizes="${sizes}"><img src="/img/${naam}-${breedtes[1]}.webp" srcset="${srcset(naam, breedtes, 'webp')}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${lui ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}></picture>`;
}
// `sizes` rekent met rem = 16 px, terwijl een rem op deze site meegroeit tot 32 px op 4K. `groei` schrijft die groei uit, anders kiest een 4K-scherm een te klein beeld.
const groei = rem => `(min-width: 90rem) calc(${(rem * .4).toFixed(2)}rem + ${(rem * .6667).toFixed(2)}vw), ${rem}rem`;
const vakbeeld = v => `<picture><source media="(min-width: 64.01rem)" type="image/avif" srcset="${srcset(v.slug + '-breed', [1600, 2560, 3840], 'avif')}" sizes="max(100vw, 1434px)"><source media="(min-width: 64.01rem)" type="image/webp" srcset="${srcset(v.slug + '-breed', [1600, 2560, 3840], 'webp')}" sizes="max(100vw, 1434px)">${beeld(v.slug, { sizes: '100vw', alt: v.beeld, lui: false }).slice('<picture>'.length)}`;
const app = (naam, alt) => `<div class="toestel"><img src="/img/app-${naam}-780.webp" srcset="${srcset('app-' + naam, [400, 780, 1170], 'webp')}" sizes="${groei(17)}" width="1170" height="2160" alt="${esc(alt)}" loading="lazy" decoding="async"></div>`;

const menu = [['/zo-werkt-het/', 'Zo werkt het'], ['/#vakken', 'Voor jouw vak'], ['/#veilig', 'Veiligheid'], ['/#vragen', 'Vragen']];
function navigatie(pad, donker) {
  const items = menu.map(([h, t]) => `<li><a href="${h}"${h === pad ? ' aria-current="page"' : ''}>${t}</a></li>`).join('') +
    `<li><a class="knop${donker ? ' wit' : ''}" href="/demo/"${pad === '/demo/' ? ' aria-current="page"' : ''}>Vraag een demo</a></li>`;
  return `<nav class="kop-breed" aria-label="Hoofdmenu"><ul>${items}</ul></nav>
<details class="menu"><summary aria-label="Menu"><svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 8h22M3 14h22M3 20h22"/></svg></summary><nav aria-label="Hoofdmenu op gsm"><ul>${items}</ul></nav></details>`;
}
// Het logo van de app (sinds 29/12/2026: het woord 35% kleiner, de vakman even groot). Op donker blijft het woord wit en de cirkel blauw.
const logo = wit => `<a class="logo" href="/" aria-label="WerQ, startpagina"><img src="/img/logo${wit ? '-wit' : ''}-460.webp" srcset="/img/logo${wit ? '-wit' : ''}-230.webp 230w, /img/logo${wit ? '-wit' : ''}-460.webp 460w" sizes="${groei(8.6)}" width="460" height="174" alt="WerQ"></a>`;
const kop = (pad, soort) => `<header class="kop kop-${soort}">${logo(soort !== 'licht')}${navigatie(pad, soort !== 'licht')}</header>`;

const slot = `<section class="band diep slot"><div><h2 class="serif">Bel WerQ eens zelf op.</h2><p class="lood">In de demo speel jij de klant. Tien minuten, en je weet of het iets voor jou is.</p></div><a class="knop wit" href="/demo/">Vraag een demo</a></section>`;
const voet = `<footer class="voet"><div>${logo(true)}<p>De digitale secretaresse voor zelfstandige vakmensen in Vlaanderen.</p></div><nav aria-label="Voettekst"><ul><li><a href="/zo-werkt-het/">Zo werkt het</a></li><li><a href="/#vakken">Voor jouw vak</a></li><li><a href="/demo/">Demo</a></li><li><a href="/privacy/">Privacy</a></li><li><a href="mailto:${MAIL}">${MAIL}</a></li></ul></nav></footer>`;

function pagina(p, versie) {
  const url = HOST + p.pad;
  const csp = "default-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self' https://dbooobckaqbkrmkpcuem.supabase.co https://gqsvoioccvklzfmdmexy.supabase.co; base-uri 'none'; form-action 'none'";
  return `<!doctype html>
<html lang="nl-BE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>${esc(p.titel)}</title>
<meta name="description" content="${esc(p.beschrijving)}">
${p.verborgen ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="WerQ">
<meta property="og:locale" content="nl_BE">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.titel)}">
<meta property="og:description" content="${esc(p.beschrijving)}">
<meta property="og:image" content="${HOST}/img/delen.jpg">
<meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#04101f">
<link rel="icon" href="/img/icoon-48.png" type="image/png" sizes="48x48">
<link rel="icon" href="/img/icoon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preload" href="/fonts/source-serif-4-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/hanken-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${versie.css}">
<script type="module" src="/assets/site.js?v=${versie.js}"></script>
</head>
<body>
<a class="skip" href="#inhoud">Naar de inhoud</a>
${p.kop === 'hero' ? '' : kop(p.pad, p.kop || 'licht')}
<main id="inhoud" tabindex="-1">
${p.inhoud}
</main>
${voet}${p.balk ? '\n<aside class="balk" id="balk" aria-label="Demo aanvragen" hidden><a class="knop" href="/demo/">Vraag een demo</a></aside>' : ''}
</body>
</html>
`;
}

// ---- Startpagina ----
const groet = 'Goeiedag, ik ben een AI-assistent van Loodgieterij Tom. Dit gesprek wordt opgenomen. Bij onmiddellijk gevaar: bel 112. Waarmee kan ik u helpen?';
const gaszin = 'Verlaat meteen het huis. Doe geen licht aan en gebruik geen schakelaars. Bel buiten Fluvius op 0800 65 0 65, of 112 bij brand. Is iemand onwel? Bel 112.';
const A = 'WerQ';
const oproepen = [
  { id: 'gevaar', naam: 'Gevaar', scherm: 'gevaar', alt: 'Gevaarmelding in de app: gasgeur bij Jan Peeters, met de knop Bel nu', zinnen: [[A, groet], ['Jan', 'Hallo, met Jan Peeters, Kerkstraat 3 in Oudenaarde. Ik ruik gas in de keuken.'], [A, gaszin], [A, 'Ik geef dit door. Blijf veilig. Tot ziens.']] },
  { id: 'dringend', naam: 'Dringend', scherm: 'dringend', alt: 'Dringende melding in de app: waterlek bij Marie Claes, met de knop Bel nu', zinnen: [[A, groet], ['Marie', 'Dag, met Marie Claes, Dorpsstraat 18 in Oudenaarde. Er loopt water onder de lavabo in de badkamer.'], [A, 'Komt het water in de buurt van stopcontacten of elektrische toestellen?'], ['Marie', 'Nee, het blijft op de vloer.'], [A, 'Ik zet alles meteen als dringend klaar voor Tom.']] },
  { id: 'offerte', naam: 'Offerte', scherm: 'offerte', alt: 'Offerteaanvraag in de app: nieuwe badkamer voor Sofie Maes, met de knop Bel nu', zinnen: [[A, groet], ['Sofie', 'Goeiemorgen, met Sofie Maes, Molenstraat 7 in Brakel. Ik zou graag een offerte krijgen voor een nieuwe badkamer.'], [A, 'Is er nog iets dat ik moet doorgeven aan Tom?'], ['Sofie', 'Ja, het bad mag weg en er moet een douche komen.'], [A, 'Ik zet alles klaar voor Tom.']] },
];
const nummer = t => esc(t).replace('0800 65 0 65', '<span class="nowrap">0800 65 0 65</span>');
const faq = [
  ['Kan ik WerQ vandaag al gebruiken?', 'Nog niet voor je echte oproepen. De app werkt al, met proefoproepen. We plannen nu de eerste demo\'s met vakmensen in Vlaanderen. Vraag er een aan, dan ben je bij de eersten.'],
  ['Moet ik een nieuw nummer nemen?', 'Nee. Je houdt je eigen nummer en schakelt je gsm door voor wanneer je niet opneemt. Neem je zelf op, dan verandert er niets.'],
  ['Verstaat ze mijn klanten als die dialect spreken?', 'Dat testen we nu nog. In de demo praat je zelf met haar en merk je hoe ver we staan. Wat ze niet zeker weet, vraagt ze na bij de klant.'],
  ['Wat kost het?', 'De prijs ligt nog niet vast. We bepalen hem na de eerste demo\'s met vakmensen.'],
  ['Hoelang bewaren jullie een gesprek?', 'De opname 30 dagen. De melding zelf blijft langer staan, zodat je later nog kunt opzoeken wie belde.'],
];
const tegels = [['loodgieter', 'groot'], ['elektricien', ''], ['verwarming', ''], ['dakwerker', 'breed'], ['schrijnwerker', ''], ['schilder', ''], ['tuinier', 'breed']];
const tegel = ([slug, maat]) => {
  const v = vakken.find(x => x.slug === slug);
  const sizes = maat ? '(max-width: 64rem) 94vw, 42vw' : '(max-width: 64rem) 47vw, 21vw';
  return `<li${maat ? ` class="${maat}"` : ''}><a href="/${slug}/">${beeld(slug, maat === 'groot' ? { sizes: '(max-width: 64rem) 94vw, 54vw', breedtes: [480, 800, 1600, 2400] } : { sizes })}<span>${v.naam}${maat === 'groot' ? '<small>"Lekt de kraan de hele tijd, of enkel wanneer ze gebruikt wordt?"</small>' : ''}</span></a></li>`;
};
const start = {
  pad: '/', kop: 'hero', balk: true, titel: 'WerQ, de digitale secretaresse voor vakmensen',
  beschrijving: 'WerQ beantwoordt je gemiste oproepen, noteert wat de klant nodig heeft en zet wat dringend is bovenaan. Voor zelfstandige vakmensen in Vlaanderen.',
  inhoud: `<div class="hero">
${kop('/', 'hero')}
<picture><source media="(max-width: 64rem)" type="image/avif" srcset="${srcset('hero-gsm', [480, 800, 1200], 'avif')}" sizes="100vw"><source media="(max-width: 64rem)" type="image/webp" srcset="${srcset('hero-gsm', [480, 800, 1200], 'webp')}" sizes="100vw"><source type="image/avif" srcset="${srcset('hero', [960, 1600, 2560, 3840], 'avif')}" sizes="100vw"><img src="/img/hero-1600.webp" srcset="${srcset('hero', [960, 1600, 2560, 3840], 'webp')}" sizes="100vw" width="3840" height="2160" alt="Een gsm met de WerQ-app op een werkbank, naast een potlood, schroeven en een vouwmeter" fetchpriority="high"></picture>
<div class="hero-tekst"><h1 class="serif">Jij werkt door. <br>WerQ neemt op.</h1>
<p>WerQ is de digitale secretaresse voor zelfstandige vakmensen. Ze beantwoordt je gemiste oproepen, noteert wat de klant nodig heeft en zet wat dringend is bovenaan.</p>
<div class="acties"><a class="knop" href="/demo/">Vraag een demo</a><a class="pijl" href="/zo-werkt-het/">Bekijk hoe het werkt${pijl}</a></div></div>
</div>
<section class="band twee"><h2 class="licht-kop">Wie op een ladder staat, kan niet opnemen.</h2><div class="stapel klein"><p class="lood">Je hangt onder een dak, je handen zitten vol lijm of de boor draait. De telefoon gaat, en tegen dat je kunt terugbellen heeft de klant misschien al iemand anders gevonden.</p><p class="lood">Daarom bouwen we WerQ. Elke beller krijgt meteen antwoord. Jij ziet op je gsm wie er belde, waarover, en wie je eerst moet terugbellen.</p><p class="klein-tekst">WerQ is in opbouw. We plannen nu de eerste demo's met vakmensen in Vlaanderen.</p></div></section>
<section class="band licht stapel"><div class="stapel klein"><h2 class="licht-kop">Kies een oproep en kijk mee</h2><p class="lood">Volg het gesprek met de klant en zie wat er daarna op je gsm verschijnt.</p></div>
<div><div class="tabs" role="tablist" aria-label="Voorbeeldoproepen">${oproepen.map(o => `<button type="button" role="tab" class="t-${o.id}" id="tab-${o.id}" aria-controls="oproep-${o.id}" aria-selected="${o.id === 'dringend'}"${o.id === 'dringend' ? '' : ' tabindex="-1"'}>${o.naam}</button>`).join('')}</div>
${oproepen.map(o => `<div class="oproep" role="tabpanel" id="oproep-${o.id}" aria-labelledby="tab-${o.id}"${o.id === 'dringend' ? '' : ' hidden'}><ol class="gesprek">${o.zinnen.map(([w, t]) => `<li${w === A ? ' class="ai"' : ''}><b>${w}</b><span>${nummer(t)}</span></li>`).join('')}</ol><div class="toestel-vlak"><p class="aan-de-lijn" aria-hidden="true"><span class="golf"><i></i><i></i><i></i><i></i><i></i></span>WerQ is in gesprek</p>${app(o.scherm, o.alt)}</div></div>`).join('\n')}</div>
<div class="onder-gesprek"><p class="klein-tekst">De namen en gesprekken zijn verzonnen. De schermen komen uit de app.</p><button type="button" class="speel" id="speel" hidden>Speel opnieuw</button></div></section>
<section class="band nacht stapel" id="vakken"><div class="twee onder"><h2 class="licht-kop">WerQ stelt de vragen die jij ook zou stellen</h2><p class="lood">Een lekkende kraan vraagt andere informatie dan een losse dakpan. Voor zeven vakken kent WerQ de eerste vragen al.</p></div><ul class="vakken">${tegels.map(tegel).join('')}</ul></section>
<section class="band blauw twee midden" id="veilig"><div class="stapel klein"><h2 class="serif">Gevaar gaat altijd voor.</h2><p class="lood">Ruikt een klant gas of gaat het rookalarm af, dan zegt WerQ eerst wat hij moet doen. Pas daarna vraagt ze naar het adres. De melding komt bij jou bovenaan, in het rood.</p><p class="lood">Voor die herkenning gebruiken we ook vaste regels. De AI kan een gevaarmelding dus nooit op eigen houtje minder dringend maken.</p><p class="lood">WerQ is geen noodlijn en kan zich vergissen. Bij onmiddellijk gevaar bel je altijd 112.</p></div><figure class="citaat"><figcaption>Wat WerQ zegt bij een gasgeur</figcaption><blockquote>"${nummer(gaszin)}"</blockquote></figure></section>
<section class="band twee"><h2 class="licht-kop">Jij blijft de baas</h2><ul class="regels"><li><h3>Ze belooft niets in jouw naam</h3><p>Je klant krijgt geen prijs en geen uur te horen. Daarover beslis jij als je terugbelt.</p></li><li><h3>Ze zegt dat ze een AI is</h3><p>Dat hoort je klant meteen aan het begin van het gesprek, samen met de melding dat het wordt opgenomen.</p></li><li><h3>Ze verstuurt geen offerte</h3><p>WerQ zet de offerte klaar met wat de klant vertelde. Jij kijkt ze na, past ze aan en stuurt ze zelf.</p></li></ul></section>
<section class="band licht twee" id="vragen"><h2 class="licht-kop">Wat vakmensen willen weten</h2><div class="faq">${faq.map(([v, a], i) => `<details${i ? '' : ' open'}><summary>${v}</summary><p>${a}</p></details>`).join('')}</div></section>
${slot}`,
};

// ---- Zo werkt het ----
const stap = (n, titel, tekst, vlak, scherm, om) => `<section class="stap${om ? ' om' : ''}"><div><h2 class="licht-kop"><span class="nummer">${n}.</span> ${titel}</h2><p class="lood">${tekst}</p></div><div class="toestel-vlak${vlak}">${scherm}</div></section>`;
const werking = {
  pad: '/zo-werkt-het/', balk: true, titel: 'Zo werkt WerQ, van gemiste oproep naar terugbellen',
  beschrijving: 'Je schakelt je gsm door, WerQ neemt op, jij krijgt een melding en belt terug met één tik. Bekijk de vier stappen.',
  inhoud: `<section class="band twee onder"><h1 class="serif">Van gemiste oproep naar terugbellen</h1><p class="lood">Je stelt WerQ één keer in. Daarna krijg je bij elke gemiste oproep een duidelijke melding, met een knop om terug te bellen.</p></section>
${stap(1, 'Je schakelt je gsm door', 'Je vult je zaak, je vak en je werkuren in. WerQ geeft je de codes om door te schakelen als je niet opneemt. Reken op een drietal minuten.', '', app('activeren', 'Eerste stap van het instellen in de app: naam, zaak, gsm en vak'))}
<section class="band nacht twee boven"><div class="stapel klein"><h2 class="licht-kop"><span class="nummer">2.</span> WerQ neemt op</h2><p class="lood">Ze vraagt wat er scheelt en noteert naam en adres. Klinkt iets onduidelijk, dan vraagt ze het na.</p></div><blockquote class="groot-citaat">"${groet}"</blockquote></section>
${stap(3, 'Je krijgt een melding', 'Op je gsm staan vier vakken: Gevaar, Dringend, Terugbellen en Offertes. Bovenaan zie je wie je eerst moet bellen. Op een vergrendeld scherm staan nooit gegevens van je klant.', ' vlak-licht', app('vandaag', 'Het startscherm van de app met de vakken Gevaar, Dringend, Terugbellen en Offertes'), true)}
${stap(4, 'Je belt terug met één tik', 'Je weet al wie er belde, waar die persoon woont en wat er scheelt. Is het opgelost, dan tik je op Geregeld en verdwijnt de melding uit je lijst.', ' vlak-blauw', app('dringend', 'Een dringende melding met de knoppen Bel nu en Geregeld'))}
${slot}`,
};

// ---- Vakpagina's ----
const vakpagina = v => ({
  pad: `/${v.slug}/`, kop: 'donker', balk: true, titel: `WerQ voor ${v.meervoud}`,
  beschrijving: `${v.lood} Zie hoe WerQ oproepen voor ${v.meervoud} sorteert.`,
  inhoud: `<div class="hero-vak">${vakbeeld(v)}<div><h1 class="serif${v.meervoud.length > 15 ? ' lang' : ''}">WerQ voor ${v.meervoud}</h1><p>${v.lood}</p></div></div>
<section class="band stapel"><h2 class="licht-kop">Wat er scheelt, bepaalt wie je eerst belt</h2><table class="sorteer"><thead><tr><th scope="col">De klant zegt</th><th scope="col">Jij ziet</th><th scope="col">WerQ doet</th></tr></thead><tbody>${v.oproepen.map(([z, l, d]) => `<tr><td>"${z}"</td><td><span class="label ${l.toLowerCase()}">${l}</span></td><td>${d}</td></tr>`).join('')}</tbody></table></section>
<section class="band licht twee boven"><div class="stapel klein"><h2 class="licht-kop">${v.klus}</h2><ul class="vraaglijst">${v.vragen.map(q => `<li>${q}</li>`).join('')}</ul><p>Weet de klant iets niet, dan noteert WerQ dat en gaat ze verder. Ook voor ${v.ook} heeft ze vragen klaar.</p></div><div class="offerte"><h3>Je offerte staat al half klaar</h3><ul>${v.posten.map(([o, e]) => `<li><span>${o}</span><span>${e}</span></li>`).join('')}<li><span>Uren, materiaal en prijs</span><span>vul jij in</span></li></ul><p>Je kijkt alles na, kiest het btw-tarief en mailt de offerte zelf naar je klant.</p></div></section>
<section class="band stapel klein"><h2 class="licht-kop">Andere vakken</h2><ul class="andere">${vakken.filter(x => x !== v).map(x => `<li><a href="/${x.slug}/">${x.naam}</a></li>`).join('')}</ul></section>
${slot}`,
});

// ---- Demo ----
const demo = {
  pad: '/demo/', titel: 'Vraag een demo van WerQ',
  beschrijving: 'In tien minuten zie je hoe WerQ een gemiste oproep opvangt. Jij speelt de klant. Laat je gegevens achter en we bellen je.',
  inhoud: `<section class="demo"><div class="diep demo-intro"><h1 class="serif">Speel zelf eens de klant</h1><p class="lood">Een demo duurt tien minuten. Je vertelt WerQ een probleem uit jouw vak, en je ziet meteen wat er op je gsm verschijnt.</p></div>
<div class="demo-formulier"><form id="demo-formulier" method="post"><h2>Waar mogen we je bereiken?</h2>
<div class="veld"><label for="naam">Naam</label><input id="naam" name="naam" type="text" required maxlength="100" autocomplete="name"></div>
<div class="veld-paar"><div class="veld"><label for="gsm">Gsm-nummer</label><input id="gsm" name="gsm" type="tel" required maxlength="30" pattern="[+0-9][0-9 .\\/\\-]{7,}" title="Vul een geldig telefoonnummer in, bijvoorbeeld 0470 12 34 56" autocomplete="tel"></div><div class="veld"><label for="email">E-mailadres</label><input id="email" name="email" type="email" required maxlength="254" autocomplete="email"></div></div>
<div class="veld-paar"><div class="veld"><label for="vak">Je vak</label><select id="vak" name="vak" required><option value="">Kies je vak</option>${vakken.map(v => `<option>${v.naam}</option>`).join('')}<option>Ander vak</option></select></div><div class="veld"><label for="gemeente">Gemeente (mag leeg blijven)</label><input id="gemeente" name="gemeente" type="text" maxlength="80" autocomplete="address-level2"></div></div>
<p class="fout" id="demo-fout" role="alert"></p>
<button class="knop" type="submit">Vraag een demo</button>
<p class="klein-tekst">We gebruiken je gegevens alleen om de demo af te spreken. Lees meer in onze <a href="/privacy/">privacytekst</a>. Liever mailen? <a href="mailto:${MAIL}?subject=Demo%20WerQ">${MAIL}</a></p></form>
<div class="klaar" id="demo-klaar" role="status" tabindex="-1" hidden><h2>Je aanvraag is binnen</h2><p class="lood">We nemen contact met je op om een moment af te spreken.</p></div>
<noscript><p>Het formulier heeft JavaScript nodig. Mail ons gerust op <a href="mailto:${MAIL}">${MAIL}</a>.</p></noscript></div>
<div class="diep demo-meer"><ul class="regels"><li>Je probeert een gewone vraag en een dringende.</li><li>Je bekijkt hoe een offerte klaarstaat.</li><li>Je zegt ons wat er voor jou nog ontbreekt.</li></ul><p class="lood">We plannen nu de eerste demo's met vakmensen in Vlaanderen. Jouw mening telt dus mee voor wat we verder bouwen.</p></div></section>`,
};

// ---- Privacy ----
const privacy = {
  pad: '/privacy/', titel: 'Privacy op de website van WerQ',
  beschrijving: 'Welke gegevens deze website gebruikt, waarom, waar ze staan en hoelang we ze bewaren.',
  inhoud: `<article class="artikel"><h1 class="serif">Privacy</h1>
<p>Deze tekst gaat over de website werq.be. Laatst bijgewerkt op 26 december 2026.</p>
<h2>Wie is verantwoordelijk?</h2><p>Erlend Hollebosch, België. Voor al je vragen: <a href="mailto:${MAIL}">${MAIL}</a>.</p>
<h2>Als je een demo aanvraagt</h2><p>We bewaren je naam, gsm-nummer, e-mailadres, vak en gemeente, met het tijdstip van je aanvraag. We gebruiken die alleen om de demo af te spreken en voor te bereiden, omdat jij daarom vraagt (art. 6.1.b AVG). We wissen ze ten laatste 12 maanden na ons laatste contact, tenzij je klant wordt.</p>
<h2>Als je ons mailt</h2><p>We gebruiken je mail om je te antwoorden.</p>
<h2>Als je de site bezoekt</h2><p>De host verwerkt je IP-adres, het tijdstip, de pagina en gegevens over je browser om de site te tonen en te beveiligen (art. 6.1.f AVG). Wij hebben zelf geen toegang tot die logbestanden.</p>
<p>We plaatsen geen cookies en meten geen bezoekers. De lettertypes en beelden staan op deze site zelf, dus er gaat niets naar Google.</p>
<h2>Wie helpt ons daarbij?</h2><ul><li>GitHub host de website en kan gegevens buiten Europa verwerken, onder meer in de Verenigde Staten.</li><li>Supabase bewaart de demoaanvragen, op servers in Londen. De Europese Commissie heeft voor het Verenigd Koninkrijk een adequaatheidsbesluit genomen.</li><li>Onze mailprovider verwerkt de e-mails die je stuurt, en de mail die wij krijgen als je een demo aanvraagt. Daarin staan de gegevens uit je aanvraag.</li></ul><p>We verkopen je gegevens niet.</p>
<h2>Jouw rechten</h2><p>Je mag je gegevens inkijken, laten verbeteren of laten wissen. Je mag ook vragen om het gebruik te beperken, bezwaar maken of je gegevens meenemen. Mail naar <a href="mailto:${MAIL}">${MAIL}</a>, dan antwoorden we binnen een maand.</p><p>Ben je niet tevreden, dan kun je klacht indienen bij de Gegevensbeschermingsautoriteit, Drukpersstraat 35, 1000 Brussel, contact@apd-gba.be.</p>
<h2>En de app?</h2><p>De app van WerQ verwerkt andere gegevens, zoals gesprekken van klanten. Daarvoor geldt een eigen privacytekst, die je in de app vindt.</p></article>`,
};

const nietGevonden = {
  pad: '/404.html', verborgen: true, titel: 'Deze pagina bestaat niet | WerQ', beschrijving: 'Deze pagina bestaat niet of niet meer.',
  inhoud: `<section class="band stapel"><h1 class="serif">Deze pagina bestaat niet meer</h1><p class="lood">Op werq.be vind je WerQ, de digitale secretaresse voor vakmensen. De vroegere pagina's van Grow Faster staan niet meer online. Zocht je iets van daar, mail dan naar <a href="mailto:${MAIL}">${MAIL}</a>.</p><div class="acties"><a class="knop" href="/">Naar de startpagina</a></div></section>`,
};

const paginas = [start, werking, ...vakken.map(vakpagina), demo, privacy];
module.exports = { paginas, nietGevonden, pagina, menu, HOST, MAIL, gaszin };
