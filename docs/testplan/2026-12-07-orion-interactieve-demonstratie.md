## Orion-pagina: fictieve interactieve demonstratie

### Aanleiding en scope

Voeg aan de bestaande Nederlandstalige Orion-informatiepagina een fictieve,
browserlokale vierstapsdemonstratie toe: bronnen, vragenlijstselectie,
menselijke controle en CSV-export. Hergebruik het bestaande navigatie- en
contactpad. De demonstratie is geen koppeling met Orion en leest of verstuurt
geen geselecteerde bestandsinhoud. De definitieve productregel voor verlopen
bronnen vraagt nog afstemming; de demonstratie gebruikt daarom expliciet een
conservatieve blokkade totdat de voorbeeldbron opnieuw is gevalideerd.

Broncode staat in `gemini/orion-demo/` (React en TypeScript); Tailwind-utilities
zijn beperkt tot de demonstratie. `npm run build:orion-demo` genereert de
ingecheckte CSS en JavaScript met de bestaande Gemini-afhankelijkheden. De
standaard websitebuild neemt uitsluitend deze vaste output op. De React-bundel
is circa 74 kB gzip en wordt alleen op Orion geladen; meet de impact op de
productiebouw voor vrijgave.
De geïntegreerde build regenereert de output in geheugen en vergelijkt die met
de ingecheckte bestanden. De websitebuild versieert beide demo-assets met
een hash van hun inhoud voor cacheverversing.

### Controle en bewijslimieten

- Baseline op websitebasis `81acd2f`: paginabrede horizontale overflow gemeten
  op 390 en 1440 px. De kandidaat begrenst de video en biedt een focusbaar,
  benoemd scrollgebied voor de vergelijkingstabel.
- Lokale browserproeven in Chromium desktop en mobiele emulatie controleren
  bronverval, menselijke allergenencontrole, lege en juridische antwoorden,
  wijziging/intrekking in het logboek, CSV-download, twee fictieve lijsten,
  gesimuleerde lokale bestandskeuze en fout- en succesafhandeling van het
  bestaande contactpad met onderschepte netwerkverzoeken.
- Op de geïntegreerde Gemini-build slaagden 14 gerichte Playwright-proeven:
  zeven op Chromium desktop en zeven op mobiele Chromium-emulatie. De focusbare
  vergelijkingstabel reageert op de rechterpijl. Per proef zijn de vier
  demo-stappen met axe gecontroleerd. De geïntegreerde build en de
  artifact-/publicatiecontrole slaagden; de homepage-CSS/JS bleef met
  4.393 gzip-bytes binnen het bestaande budget van 4.400.
- Een lokale Chromium-meting van twaalf stapwissels per viewport registreerde
  maximaal 34,2 ms bij 390 px en 34,7 ms bij 1440 px, gemeten van klik tot twee
  animatieframes. Dit is een lokale indicatie, geen garantie op fysieke
  toestellen, velddata of andere netwerkcondities.
- Automatische axe-controle loopt afzonderlijk op elk van de vier stappen.
  Dit vervangt geen handmatige schermlezer- of fysieke-apparaatcontrole.
- Firefox en WebKit konden lokaal niet starten omdat de overeenkomstige
  Playwright-browsers ontbraken. Laat de bestaande CI-browsermatrix deze
  profielen toetsen; beschouw ze niet als lokaal geslaagd.
- De branch van PR #212 is in deze kandidaat geïntegreerd. Het conflict bij de
  vijf regels behoudt de demonstratielinks en de nieuwe, rustige opmaak; de
  tabel behoudt het benoemde schuifgebied en de Orion-kolom uit #212. De oudere
  #212-testplanbeschrijving van de lijst is een historische kandidaat. Herhaal
  review en CI op de integratierevisie. Geen productie-GO afleiden.
