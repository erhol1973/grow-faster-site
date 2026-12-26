# Releaseprocedure en verantwoordelijkheden

## Publieke website: WerQ

Sinds besluit GF-012 (23 december 2026) is `dist/` de website van WerQ: elf pagina's, een 404 en twee doorverwijzingen van vroegere adressen. `scripts/build.cjs` weigert elk bestand dat niet bij een vast patroon past. De nacontrole opent alle pagina's, test de voorbeeldoproepen en controleert dat vroegere adressen een 404 geven. Ze verstuurt nooit een demoaanvraag.

**Verhuis van grow-faster.be naar werq.be (GF-014).** Houd deze volgorde aan, anders gaan demoaanvragen verloren of faalt de nacontrole:
1. Release waarmee het formulier ook op werq.be naar productie schrijft.
2. werq.be bevestigen bij GitHub (Settings van het account, Pages, Verified domains).
3. Bij Kinamo de omleidingen van werq.be wissen en de records voor GitHub Pages zetten.
4. In de repository bij Settings, Pages het domein op werq.be zetten. Wachten tot het certificaat er is en Enforce HTTPS aanzetten. Het bestand `CNAME` doet dit niet, want de site wordt via Actions geplaatst.
5. Pas dan de release met het nieuwe adres. De nacontrole opent https://werq.be.
6. grow-faster.be laten doorverwijzen, mét https. De omleiding van Kinamo gaf op 26 december geen verbinding over https. De MX-records en `app` op grow-faster.be blijven staan.

**Terug naar de vorige site:** draai de merge van deze wijziging terug via een nieuwe pull request. De vorige versie staat ook op `archief/grow-faster-2026-12-23` (commit `9f5d514`).

**Beelden:** `sizes` rekent met een rem van 16 px, terwijl de site meegroeit tot 32 px op 4K. Gebruik daarom `groei()` in `site/paginas.cjs`. De browsertest "elk beeld is scherp op 4K" bewaakt dat.

**Demoaanvragen:** het formulier gebruikt de bestaande functie `submit_strategy_request` in Supabase. Aanvragen staan in Table Editor, schema `private`, tabel `strategy_requests`, en beginnen met "Demo Assisto AI". Staat de melding aan, dan krijgt de eigenaar bij elke aanvraag een mail; zie [DEMO-MELDING.md](DEMO-MELDING.md). Verwijder aanvragen ten laatste 12 maanden na het laatste contact, zoals de privacytekst belooft.

**Map `gemini`:** die is leeg en dient alleen voor de Cloudflare-voorvertoning. Zonder die map mislukte de bouw op 23 december, met die map lukte ze. De bouwopdracht in Cloudflare Pages verwacht ze dus nog. Zet die opdracht op `npm run build` en uitvoermap `dist`; daarna mogen de map en het script `build:gemini` weg.

Oudere secties hieronder over Radar, CMS en previews beschrijven de vroegere site.

## Rollen
- Product owner/orchestrator: scope, acceptatiecriteria, risicoafweging en vrijgave.
- Lead tester: scenario’s, regressies, negatieve paden en testbewijs.
- DevOps-specialist: reproduceerbaar publicatiepakket, CI en gecontroleerde deployment.
- Engineer: fouten herstellen; geen falende test verwijderen om een release groen te maken.

## Werkwijze
1. Wijzigingen gaan via een pull request.
2. De pipeline maakt een schoon publicatiepakket met uitsluitend publieke websitebestanden.
3. Broncontroles, unit/integratietests, browserregressies op vijf profielen, axe, securitycontroles, lokale loadchecks en herhaalde Lighthouse-metingen moeten slagen. Instabiele tests na retry blokkeren.
4. Bekijk rapporten en beoordeel nieuwe veiligheidsbevindingen. Geen generieke uitzonderingen voor een volledige scanner.
5. Publiceer alleen hetzelfde geteste pakket vanaf main. De controles lopen parallel over meerdere jobs; een hashcontrole bewijst dat elke job hetzelfde pakket testte.
6. De publieke smokecheck controleert alle pagina's, de weg naar het demoformulier en scriptfouten; bewaar ook de aanvullende publieke snelheidsmeting. Onderzoek mislukte nacontroles en herstel zo nodig de vorige goedgekeurde versie via dezelfde procedure.
7. Bij een defect: herstel de vorige goedgekeurde commit via een nieuwe wijziging en voer dezelfde controles opnieuw uit.

## Actieve vrijgaveblokkering
Gecontroleerd op 29 oktober 2026: GitHub Pages publiceert via GitHub Actions; main vereist een pull request en de drie statuscontroles Website quality gate, JavaScript security gate en Secrets history gate. De deployment gebruikt hetzelfde geteste pakket en start pas nadat deze controles slagen. De bestaande Pages-vrijgave is geactiveerd. Publiceer testbestanden en rapporten nooit als website-inhoud.

## Beveiliging
Deze website heeft geen eigen backend. Relevante risico’s zijn accountmisbruik, onbedoeld gepubliceerde bestanden, externe scripts, onveilige browsercode en kwetsbare ontwikkelafhankelijkheden. Scanners beperken risico’s en bewijzen niet dat een site niet gehackt kan worden. Gebruik voor het GitHub-account sterke meervoudige authenticatie en minimale toegangsrechten; wijzig accountinstellingen alleen met toestemming van de eigenaar.

Loadtests blijven lokaal. Ze meten het testpakket en de lokale server; ze voorspellen geen GitHub Pages/CDN-capaciteit. Productiescans blijven beperkt tot gewone, niet-destructieve leesverzoeken.

## Onderhoud
Beoordeel dependency-updates en pas lockfile en browserinstallatie samen aan. Leg prestatiedrempels en uitzonderingen met reden vast. Houd nieuwe pagina’s en gebruikerspaden in de tests bij. Onderzoek mislukte tests eerst; herstarten is geen oplossing voor instabiele tests.

Elke foutoplossing of nieuwe functionaliteit bevat passende blijvende regressietests. Werk de gedeelde navigatiegevallen en betrokken integratie-, end-to-end-, load- en prestatiecontroles in dezelfde pull request bij. Unit tests horen bij afzonderlijke logica; niet elk tekst- of layoutdetail heeft een unit test nodig. Behoud positieve en negatieve scenario’s. Breid de suite gericht uit en verwijder verouderde of dubbele tests alleen met onderbouwde reden. Zie TESTPLAN.md voor dekking en beperkingen. Leg het testplan-item vast als nieuw bestand `docs/testplan/JJJJ-MM-DD-<slug>.md`; voeg geen secties toe aan `docs/TESTPLAN.md` (zie daar de conventie).

## Intrekken van interne Executive Radar-inhoud

Een inhoudsintrekking is pas voltooid wanneer de huidige bron en het volledige geteste publicatiepakket vrij zijn van de interne About-/sprintpagina én eerder gedeelde onveilige previewdeployments zijn ingetrokken. De gedeelde inhoudspolicy wordt bij build en artifact-security uitgevoerd; de publieke nacontrole controleert beide Radar-routes in NL/FR, inclusief oude #about-ingangen. Een fout blokkeert publicatie. Normale bedrijfspagina’s Over Erlend en publiek toegestane sprintbesprekingen vallen buiten dit verbod.

Cloudflare-preview-URL’s zijn historische momentopnamen. Alleen nieuwe bron publiceren of een alias verleggen verwijdert zo’n oude URL niet. Bewaar een intrekkingsregister met exacte deployment-ID, oorspronkelijke URL/alias, inhoudsbewijs en verificatie na intrekking. Verwijder uitsluitend bevestigde onveilige previews van dit project; verander geen productie-DNS, toegangsinstellingen of andere projecten. Bron- en goedkeuringsprocedures blijven verplicht. De inhoudelijke en productie-Go/No-go voor de nieuwe CEO-pilot blijft een afzonderlijke sponsorbeslissing.

## Browserruntime publieke nacontrole, 13 november 2026

De publieke nacontrole gebruikt de vooraf geïnstalleerde Chromium-browser uit dezelfde vastgezette Playwright-image als de geteste release. Houd de imageversie gelijk aan de vergrendelde Playwright-packageversie. De netwerkvrije startproef draait zowel vóór vrijgave als in de nacontrole; daarna blijven de bestaande publieke functionele controles en mobiele Lighthouse-observatie verplicht. Geen APT/browserdownload, automatische retry, ruimere timeout of versoepelde assertie wordt toegevoegd. Een infrastructuurfout moet herkenbaar worden gerapporteerd en geldt niet als geslaagde publieke verificatie. Beoordeel de actuele PR-gates vóór samenvoegen en volg de eerste main-nacontrole tot de eindstatus. Deze wijziging wijzigt geen afzonderlijke sponsoracceptatie of productie-Go/No-go van onvrijgegeven productedities.
