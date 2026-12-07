## Fictief diagnosevoorbeeld op actuele Diensten-routes · 6 december 2026

De eerdere kandidaat gebruikte alleen de oude HTML, terwijl de geïntegreerde build de Nederlandse route uit Gemini rendert. Behoud de contactroute en toon hetzelfde duidelijk fictieve voorbeeld in NL, FR en EN.

- Bouw met `npm run build:gemini`. Controleer in de gebouwde routes de kop, drie onderdelen en de bestaande lokale contactlink.
- Test de drie talen op 320, 390 en 1440 px, zonder horizontale overloop; controleer toetsenbordfocus en automatische toegankelijkheid van het nieuwe onderdeel. Bewaar voor- en nabeelden, en noteer fysieke toestellen en screenreaders als niet getest.
- Controleer inhoud en context onafhankelijk op de actuele revisie. De PO beoordeelt het resultaat; productie volgt uitsluitend de bestaande vrijgavepoorten.
- Behoud op de statische routes de controle op twee directe inleidende paragrafen én controleer het totale aantal paragrafen inclusief vier expliciete voorbeeldparagrafen op FR/EN. De statische NL-referentie heeft geen voorbeeld; de geïntegreerde Gemini-route telt drie voorbereidingsstappen, dertien paragrafen in de hele sectie en vier in het voorbeeld. Zo blijven onverwachte extra geneste paragrafen detecteerbaar.
