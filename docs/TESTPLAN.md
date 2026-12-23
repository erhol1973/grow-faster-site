# Testplan en kwaliteitsbeleid

## Testplan-items: één bestand per wijziging

Elke wijziging met testimpact krijgt een eigen bestand in [docs/testplan/](testplan/) met de naam `JJJJ-MM-DD-<slug>.md`: de datum van de wijziging en een slug van kleine letters, cijfers en koppeltekens. Het bestand begint met een kop `## <titel>, <datum>` en beschrijft aanleiding, tests en bewijs. Voeg geen items meer toe aan dit bestand: parallelle pull requests raken dan dezelfde regels en conflicteren.

De map is de index, gesorteerd op bestandsnaam. `node scripts/testplan-index.cjs` toont een leesbare index, nieuwste eerst. `tests/testplan.test.cjs` bewaakt de bestandsnamen, de kop van elk item en dat dit bestand alleen het beleid hieronder bevat.

De 54 items tot en met 25 november 2026 zijn ongewijzigd uit dit bestand overgezet, één bestand per sectie. Secties zonder datum in de kop dragen de datum waarop ze in de Git-geschiedenis verschenen.

## Browsermatrix en rapportage

Alle vijf profielen (Firefox, WebKit, mobiel WebKit, Chromium en mobiel Chromium) draaien alle scenario's. Mobiel WebKit is emulatie, geen fysiek iPhone/Safari-bewijs.

Retries dienen voor diagnose. Eerst falen en daarna slagen blokkeert CI als instabiel. Ook .only en onverklaarde skips blokkeren. Rapporten onderscheiden geslaagd/gefaald/instabiel/overgeslagen en bewaren pogingen, redenen, screenshots en fouttraces. Desktop-only layouttests en de aparte tabletproef hebben expliciete skipredenen voor andere projecten. Geen stille quarantaine.

Echte screenreader-spraak en fysieke apparaten blijven aanvullende controles. Axe bewijst geen volledige WCAG-conformiteit. Lab-LCP/CLS/TBT zijn geen veldmetingen of INP; lokale load bewijst geen GitHub Pages-capaciteit.

## Uitvoering

1. `npm run build`
2. `npm test` (spec, JUnit en lokale rapportgeschiedenis)
3. `npm run security` en `pnpm audit --audit-level=high`
4. `npx playwright install --with-deps chromium firefox webkit`
5. `npm run test:e2e`
6. `npm run test:load`
7. `npm run test:performance`

In CI draaien deze stappen parallel: één job voor build, unit- en broncontroles, twee browsershards (`--shard=n/2`, samen alle profielen en scenario’s) en twee Lighthouse-jobs (mobiel met lokale load, desktop). Binnen elke Lighthouse-job blijven de metingen sequentieel. Elke job bouwt dezelfde commit en controleert met `scripts/dist-hash.cjs` dat dist/ byte-identiek is aan het voorbereide pakket; de verplichte check Website quality gate slaagt alleen als alle parallelle jobs slagen en publiceert dat pakket. CI bewaart reports/, playwright-report/ en test-results/, ook bij falen. browser-summary.json bevat pogingen en skipredenen; unit.xml de Node-resultaten. Lighthouse bewaart JSON en HTML. Lokale Edge via TEST_BROWSER_EXECUTABLE bewijst geen Firefox/WebKit-validatie.

Lighthouse vereist medianen van minimaal 90 voor de score, 95 voor toegankelijkheid en SEO, LCP maximaal 2.500ms, CLS maximaal 0,1 en TBT maximaal 200ms. Afgebroken metingen falen en bewaren tussentijdse resultaten. De build leest gecontroleerde open bestandsdescriptors; regressietests weigeren vervangen paden, symlinks en niet-bestanden.

Na deployment controleert `npm run verify:production` alle pagina's, de weg naar het demoformulier, scriptfouten en de 404 op vroegere adressen. Eén publieke mobiele Lighthouse-meting is aanvullend; de herhaalbare vrijgavecontroles draaien vooraf in CI.

## Grenzen en onderhoud

Behoud de bestandsbudgetten in `tests/site.test.cjs`: HTML 40 KB per pagina, CSS 30 KB, script 8 KB, gsm-beeld bovenaan 40 KB, 4K-beeld 160 KB. De site is alleen Nederlands.

Onderzoek fouten vóór een nieuwe run. De historische acht lokale loadfouten hebben geen bewezen oorzaak; een latere groene run verklaart ze niet. Loadrapporten registreren daarom fouttype, route, Node/OS/CPU/geheugen en event-loopvertraging. Ook lokale HTTP-verbindingsresets worden bewaard en onderzocht, zonder automatische retry die ze verbergt.

Verzwak geen vastgelegde grens om te publiceren. Bespreek wezenlijke model-, beveiligings- of vrijgavewijzigingen met de eigenaar. Geen scanner garandeert dat de site nooit gehackt wordt.

## Permanente grens voor interne Radar-sprintinhoud

De vroegere Radar-pagina's bestaan niet meer. De inhoudspolicy (`scripts/baies-dev-public-policy.cjs`) draait nog bij elke build en in `npm run security`, zodat die interne teksten nooit terugkomen.
