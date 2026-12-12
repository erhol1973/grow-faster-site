## Content-editor voor de homepage (Pages CMS, NL/FR/EN)

Oorzaak: sponsorbesluit GF-011. De sponsor wil teksten en foto's zelf vervangen of verwijderen, zoals bij site123, zonder code.

Wijziging:
- Alle zichtbare teksten en de drie foto's van de homepage staan nu in `content/home/nl.json`, `fr.json` en `en.json`. `gemini/src/data/homepageLocales.ts` bevat alleen nog de structuur (links, routes, labels van knoppen) en voegt beide samen. De gepubliceerde HTML van `/`, `/fr/` en `/en/` is byte-identiek aan main (op React-commentaar en bestandshashes na).
- `.pages.yml` beschrijft de velden voor Pages CMS (gratis, https://app.pagescms.org). Uploads komen in `content/media`.
- `scripts/content-media.mjs` (via `sharp` 0.35.6, devDependency) zet elke gebruikte upload om naar `img/gemini/content-<naam>.webp`: maximaal 1600 px breed, WebP, zonder EXIF/GPS, maximaal 400 kB; een ontbrekende of te kleine foto (< 640 px) stopt de build met een Nederlandse foutmelding. Ongebruikte uploads worden niet gepubliceerd.
- De build stopt als de pagina naar een foto verwijst die niet bestaat.
- Een foto-veld leeg laten verwijdert de foto; het blok wordt dan één kolom.

Testen:
- Nieuw `tests/content-editor.test.cjs`: zelfde velden in de drie talen en in `.pages.yml`, geldige fotopaden en beschrijvingen, gelijke slug-regel in build en pagina, en de omzetting van uploads (verkleinen, WebP, geen EXIF, foutmeldingen voor ontbrekende of te kleine foto's).
- Homepagetests lezen de teksten uit `content/home/*.json` in plaats van ze te herhalen, zodat een inhoudswijziging van de sponsor geen test breekt. De browsertest controleert nu de structuur (geen tabs, kader of beslismodel; foto's laden met beschrijving; geen horizontale overloop) in plaats van een vast aantal zinnen.
- `gemini-preview.test.cjs`: elke foto blijft maximaal één keer gebruikt en uniek; het aantal mag tussen 24 (vaste foto's van de andere pagina's) en 27 liggen, omdat de sponsor homepagefoto's mag verwijderen.
- `sei-public-surface.test.cjs` laat `img/gemini/content-*.webp` toe als gepubliceerde uploads.
- Handmatig: een JPG van 2560×1440 met spaties in de naam als foto bij "Onze aanpak" en een lege foto bij "Over Grow Faster" gebouwd: `content-twee-mensen-overleg.webp` 1600×900 (73 kB) met breedte/hoogte in de HTML, "Over Grow Faster" in één kolom; daarna teruggezet.
