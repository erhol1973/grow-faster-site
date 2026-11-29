## Open novembereditie van het Executive Journal, 29 november 2026

**Aanleiding.** De novembereditie kan tijdens de redactieronde volledig worden gelezen. De bezoeker moet de cover en de vijf hoofdstukken rechtstreeks kunnen openen zonder registratie.

**Regressie.** Controleer het gebouwde portaal en de editie in het Nederlands, Engels en Frans. Volg de homepagelink en de leeslink op de cover. Controleer de volgorde en inhoud van alle 33 bladzijden, met cover, voorwoord en inhoudstafel vooraan. De vijf hoofdstuklinks en elke verwijzing naar een gedrukte bladzijde moeten naar een bestaand anker in dezelfde taal wijzen. Het leesgedeelte moet rechtstreeks in de geleverde HTML staan en toegankelijk zijn zonder inlogformulier.

**Uitvoering.** Bouw eerst de website. Voer daarna `node --test tests/journal-review.test.cjs` uit. Controleer aanvullend in een browser de directe paginalinks, de bladerpijlen en de vaste A4-verhouding op mobiel en desktop.
