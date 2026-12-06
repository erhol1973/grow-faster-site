## Orion-pagina: polish na publicatie (PR #209)

### Aanleiding

Op vraag van de Executive Sponsor is `/tools/orion/` na de publicatie van PR #209
grondig geverifieerd — met een live rendercontrole (Playwright, desktop en
mobiele viewport) in plaats van alleen de broncode te lezen. Drie reële
weergaveproblemen kwamen naar boven, alle drie bevestigd met before/after-
screenshots:

1. **Horizontale overflow op de hele pagina** (desktop én mobiel). De
   verklarende video in "Zo werkt Orion" (`width="1600" height="900"`) had geen
   responsieve CSS-regel. `img` had al jaren `max-width:100%`, maar `video` niet,
   dus de video forceerde de hele pagina breder dan de viewport.
2. **"Vijf regels" zonder visuele hiërarchie.** De `<dl>` had geen eigen
   stijlregel en viel terug op de kale browser-default (hangende inspringing),
   inconsistent met de genummerde stappenlijst net erboven.
3. **Vergelijkingstabel: geen enkele kolom sprong eruit.** De kolom "Orion" (de
   eigen oplossing) was visueel identiek aan de drie alternatieven — geen
   aanwijzing voor de lezer welke kolom de aanbevolen keuze is. Bovendien paste
   de tabel met vier kolommen niet op een smal scherm en liep ze gewoon van de
   pagina af, zonder enige aanduiding dat er meer te zien was.

### Wijzigingen

- `assets/sei-shell.css`: nieuwe generieke regel `video {display:block;width:100%;height:auto}`,
  naast de bestaande `img`-regel. Geldt voortaan sitebreed voor elke `<video>`,
  niet alleen voor Orion.
- `tools/orion/index.html`:
  - `<dl>` bij "Vijf regels" krijgt `class="result-case-summary"` — een
    bestaande, elders al goedgekeurde component (zie `uitvoering-resultaat/index.html`),
    geen nieuwe stijl.
  - De vergelijkingstabel krijgt `class="route-compare"` en wordt in een
    nieuwe `<div class="route-table-wrap">` gezet; het bijschrift "Vergelijking"
    wordt vervangen door een beschrijvend bijschrift.
- `assets/sei-content.css`:
  - `.route-compare th:last-child/td:last-child` en
    `.route-compare thead th:last-child` lichten de laatste kolom (Orion) op
    met het bestaande wit/blauw van het merk — geen nieuwe kleuren.
  - `.route-table-wrap {overflow-x:auto}` (hergebruikt het bestaande
    scroll-wrap-patroon van `.table-wrap`/`.lg-tw`/`.ec-tw` elders in de
    codebase) zodat een brede tabel binnen haar eigen kader scrolt in plaats
    van de hele pagina te verbreden. `.route-compare {min-width:38rem}` is
    bewust gescopet tot deze ene tabelklasse — niet tot `.route-band table` in
    het algemeen — om de bestaande tweekoloms-tabel op `diagnose/index.html`
    niet te raken.

### Vervolg: Ontdek Orion opent in nieuw tabblad

Op expliciet verzoek van de Executive Sponsor opent de knop "Ontdek Orion" op
`tools/index.html` voortaan in een nieuw tabblad (`target="_blank"
rel="noopener"`), zodat de Orion-pagina losstaat van de grow-faster.be-sessie.
Enkel deze ene knop is aangepast — niet de subnav-link naar Orion in de
Tools-topbar, en niet de andere twee tool-kaarten (Prioriteitenkompas,
KMO AI-Kompas blijven interne navigatie binnen hetzelfde tabblad). Een nieuwe,
herbruikbare `.sr-only`-utility-klasse is toegevoegd aan `sei-shell.css` zodat
een screenreader-gebruiker expliciet hoort dat de link een nieuw tabblad
opent — hetzelfde patroon dat al elders op de site bestaat voor externe links
(`boek/index.html`, de LinkedIn-link op de Over-pagina), nu ook beschikbaar
voor de SEI-sjabloonpagina's.

### Regressiecontrole

- `diagnose/index.html` (enige andere pagina met een `.route-band`-tabel) is
  met dezelfde Playwright-check getest op mobiele breedte (390px):
  `scrollWidth - clientWidth = 0`, geen regressie.
- `/tools/orion/` zelf: `0` px overflow op zowel 820px (desktop) als 390px
  (mobiel) ná de fix, tegenover een gemeten overflow vóór de fix.
- De vergelijkingstabel blijft op mobiel volledig bruikbaar: horizontaal
  scrollen binnen de tabelwrapper toont de Orion-kolom, duidelijk gemarkeerd.

### Testcommando's en resultaat

- `node scripts/build.cjs` — geslaagd, 222 bestanden, public-content policy
  geslaagd.
- `node scripts/build.cjs --reference` — geslaagd, 509 bestanden.
- `node --test tests/sei-public-surface.test.cjs tests/testplan.test.cjs tests/content-quality.test.cjs tests/site.test.cjs` — 18/18 geslaagd.
- Visuele verificatie: eigen Playwright-script (desktop 820×1000, mobiel
  390×844) tegen de lokale `dist/`-build, screenshots per sectie, plus
  `document.documentElement.scrollWidth - clientWidth` als overflow-meting.
  Niet in de repo opgenomen (wegwerpscript); de bevindingen staan hierboven.

### Resterend werk

- Onafhankelijke Premium Design-review (nieuwe sessie, heeft deze wijziging
  niet zelf gemaakt) — nog te doen.
- Sponsor-GO en label `release-queue` — nog te doen.
- Merge naar `main` door de release-agent, nooit door deze sessie (GF-010).
