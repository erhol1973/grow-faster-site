## Gedeelde sitenavigatie, 6 december 2026

De referentierevisie is `8f4eac4943ebfe840a9365e6f5603d6e2ea3098c`. De sponsor heeft de richting opgegeven voor een compacte hoofdbalk met een ijsblauw sublint. De volledige Website Architecture & Content Blueprint was lokaal niet beschikbaar. De wijziging volgt de bevestigde rubrieken, bestaande routes, het officiële logo en de contactbestemmingen.

| Pagina | Verhuisd naar het sublint |
|---|---|
| Startpagina | Directienavigatie in de Nederlandse hero en de bestaande onderwerplinks voor FR en EN. |
| Uitdagingen | Haalbaarheid, silent killers, dynamic capabilities, opschalen, portefeuilleknelpunten en diagnosestart. De twee statische onderwerpstroken in FR en EN vormen één lint. |
| Diensten | De drie dienstverleningstypen, diagnosestart, opleveringen, voorbeeldbeslisnota, ERP-praktijkcase en geschiktheid. |
| Werkwijze | De blokken over beslissen, doel en scope, diagnosesporen, proef, onderbouwing, praktijkvoorbeeld en digitaliseringscijfers. |
| Resultaten | ERP-praktijkcase en de links naar mandaat, resultaat, proef, productiviteitscijfers en simulatie. |
| Inzichten | Drie bestemmingen voor Blog, Executive Journal en Onze visie. |
| Executive Journal | Voorpagina, inhoud, lezer en contact op de Nederlandse landingspagina. De leesbediening blijft lokaal bij de uitgave. |
| Tools | De links naar de drie Nederlandse tools en het lokale Prioriteitenkompas in FR en EN. Bij het Nederlandse Prioriteitenkompas en Orion zijn de hoofdstuklinks opgenomen in hetzelfde lint. |

De gedeelde header vervangt de oude mastheads in de overige statische pagina’s. Bestaande `sei-topics`-navigatie wordt bij het bouwen verwijderd. De hoofdinhoud, functionele bediening en primaire acties blijven bereikbaar.

- Bouw met `npm run build:gemini`. De algemene publicatiecontrole en beveiligingsscan draaien op het gegenereerde artefact.
- Voer `npm run test:gemini` uit in Chromium, Firefox en WebKit. Controleer alle 70 uitgeleverde HTML-pagina’s en de statische bouwvariant op geldige hoofd- en sublinks in NL, FR en EN. Meet de balk op 320, 390, 1119, 1120 en 1440 px. Controleer aanraking, Escape, focusherstel, sectiemarkering, routewissels en de bestaande contactproef met gesimuleerde aanvragen.
- Controleer de homepage op de limiet van 4.400 gzip-bytes voor CSS en JavaScript samen. Vergelijk Lighthouse-medianen voor performance, toegankelijkheid en SEO, omdat de navigatie de eerste paint, focusvolgorde en crawlbare links beïnvloedt. Bestaande scores en drempels blijven leidend.
- Leg de voor- en na-weergave vast voor Uitdagingen en Tools in beide schermprofielen en voor de Franse toolshub. Fysieke apparaten en gesproken screenreaderuitvoer maken geen deel uit van de geautomatiseerde browserproeven.

Het lokale releaseartefact heeft SHA-256 `5b76858a3975bc2efae2b443291b5860564be6239d030b4107bd2c629c554cdd`. De geïntegreerde build telt 254 bestanden. De homepage gebruikt 4.375 van de toegestane 4.400 gzip-bytes. De Solution Architect heeft de bron, de tests en beide navigatievarianten onafhankelijk beoordeeld voor lokale overdracht.

De controle dekt 1.002 navigatielinks in de geïntegreerde versie en 1.004 in de statische variant. De screenshots staan in de werkmap `grow-faster-navigatie-bewijs`. Firefox en WebKit waren lokaal afwezig. De installatie van de Playwright-browsers stopte op certificaatverificatie.

De 13 gerichte integratie-, publicatie- en testplancontroles slaagden in Edge. De bredere Chromium-suite gaf 63 geslaagde scenario’s en twee tijdslimieten bij vier gelijktijdige workers. De productiesmoke en de fotoproef voor Resultaten slaagden vervolgens afzonderlijk met één worker en dezelfde testlimiet. TypeScript en de artefactscan slaagden eveneens. De volledige historische suite heeft lokale afwijkingen rond Windows en de geïnstalleerde Playwright-versie.

De lokale Lighthouse-medianen op de Nederlandse startpagina halen alle ingestelde grenzen. Mobiel is de performancescore 99, met 1.821 ms LCP, 0 CLS en 54 ms TBT. Desktop scoort 100, met 483 ms LCP, 0,0021 CLS en 0 ms TBT. De drie metingen per profiel staan in `reports/lighthouse/`.
