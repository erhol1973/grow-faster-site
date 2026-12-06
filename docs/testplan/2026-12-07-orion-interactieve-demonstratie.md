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

### Controle en bewijslimieten

- Baseline op websitebasis `81acd2f`: paginabrede horizontale overflow gemeten
  op 390 en 1440 px. De kandidaat begrenst de video en biedt een focusbaar,
  benoemd scrollgebied voor de vergelijkingstabel.
- Lokale browserproeven in Chromium desktop en mobiele emulatie controleren
  bronverval, menselijke allergenencontrole, lege en juridische antwoorden,
  wijziging/intrekking in het logboek, CSV-download, twee fictieve lijsten,
  gesimuleerde lokale bestandskeuze en fout- en succesafhandeling van het
  bestaande contactpad met onderschepte netwerkverzoeken.
- Automatische axe-controle loopt afzonderlijk op elk van de vier stappen.
  Dit vervangt geen handmatige schermlezer- of fysieke-apparaatcontrole.
- Firefox en WebKit konden lokaal niet starten omdat de overeenkomstige
  Playwright-browsers ontbraken. Laat de bestaande CI-browsermatrix deze
  profielen toetsen; beschouw ze niet als lokaal geslaagd.
- PR #212 behandelt bestaande Orion-paginapolish, waaronder video en tabel.
  Beide kandidaten moeten vóór eventuele vrijgave op één actuele basis worden
  gereconcilieerd. Het is geen bewijs dat de nieuwe demo onafhankelijk is
  geïntegreerd of geaccepteerd. Geen productie-GO voor deze kandidaat afleiden.
