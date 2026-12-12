## Homepage: klantvoorbeeld in vijf zinnen, aanpak in drie zinnen met foto (NL, FR, EN)

Sponsorvraag 12-12-2026: "Elke afdeling haalt haar doel. Waarom wacht uw klant dan langer?" bestaat nog uit vijf zinnen, zonder kader. Het beslismodel wordt drie zinnen met een foto van twee zakenmensen (man en vrouw); het beslismodel zelf verdwijnt.

- `#questions`: kicker, titel en één alinea van precies vijf zinnen. Weg: afdelingstabs (Verkoop/Finance/Operations), de drie links, het kader "Diagnosekader" en de lagen Doel/Signalen/Bronnen.
- `#approach`: kicker "Onze aanpak" (FR "Notre approche", EN "Our approach"), dezelfde titel, één alinea van precies drie zinnen en een eigen foto `gemini/web-images/home_approach_leadership_review.webp` (man en vrouw aan de vergadertafel met een cijferoverzicht, 1280×720, aangeleverd door de sponsor, met alt-tekst). Weg: de vier stappen, de stappanelen, de drie uitkomsten, de terug-link naar stap 02 en de twee links.
- `home.js` verliest de code voor `#model-verify`; ongebruikte CSS van tabs, lagen, stappen en uitkomsten is verwijderd (homepage 4239/4850 gzip-bytes).
- Testen: nieuwe browsertest telt vijf en drie zinnen, controleert dat er geen knoppen, links of kader in het voorbeeld staan, geen model in de aanpak, en dat de foto laadt zonder horizontale overloop op 320 en 1440 px. De tabtest op de homepage gebruikt nu de technieken-sectie. De productieverificatie opent de ERP-praktijkcase rechtstreeks, en de bronnenlink naar de visiepagina wordt op de Inzichten/Perspectives-pagina gecontroleerd.

- Eerste CI-run: `gemini-preview.test.cjs` weigerde de hergebruikte Resultaten-foto (elke foto maximaal één keer). Daarom een eigen foto; de regel blijft ongewijzigd, het verwachte aantal foto's gaat van 26 naar 27.
- `tests/sei-public-surface.test.cjs` verwacht nu 27 foto's in het Gemini-manifest.
