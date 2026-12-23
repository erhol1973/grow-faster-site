## Assisto AI vervangt de Grow Faster-site, 23 december 2026

Aanleiding: sponsorbesluit GF-012. grow-faster.be wordt de marketingwebsite van Assisto AI, volgens de mockups van 23 december. De vroegere pagina's gaan offline.

**Waarom oude tests verdwijnen.** De verwijderde tests bewaakten pagina's die niet meer bestaan (SEI-home, Radar, boeken, CMS, Orion, training, Franse en Engelse versies). Algemene controles blijven: testplan, dist-hash, security, inhoudspolicy, browserruntime, aanvraagfunctie in de database en boekingsregels.

**Nieuwe dekking**

- `tests/site.test.cjs`: exacte paginalijst, links, ankers en beelden, titel en beschrijving, geen externe bronnen, geen invulplekken, prijzen of garanties, eerlijke status, de letterlijke veiligheidszin bij gas, zeven vakken, bestandsgrootte en een build die onverwachte bestanden weigert.
- `tests/server.test.cjs`: types, map-doorverwijzing, 404 op vroegere adressen, alleen lezen, padbeveiliging.
- `tests/browser/site.spec.cjs`, op vijf profielen: elke pagina zonder fouten, zonder horizontale balk en met axe WCAG 2.2 AA; menu op desktop en gsm; tabbladen met muis en toetsenbord; vaktegels; breedtes van 320 tot 3840 px; demoformulier (gelukt, mislukt en opnieuw, ongeldig).
- `tests/browser/nacontrole.spec.cjs`: het script voor de publieke nacontrole draait ook vóór de release.
- Lighthouse meet Home, Zo werkt het, Loodgieter en Demo. Nieuw zijn drempels van 95 voor toegankelijkheid en SEO.

**Baseline.** Commit `9f5d514`, bewaard op `archief/grow-faster-2026-12-23`.

**Beperkingen.** Het formulier is alleen met nagebootste antwoorden getest; er is geen echte aanvraag naar productie gestuurd. Geen test op een fysiek toestel of met een echte schermlezer. De teksten over privacy zijn niet juridisch nagelezen.
