## KMO AI-Kompas onder Tools, 5 december 2026

De Nederlandse Tools-pagina krijgt een tweede, zelfstandige tool op `/tools/kmo-ai-kompas/`. Het Prioriteitenkompas behoudt zijn eigen route. Het nieuwe pakket bevat uitsluitend de HTML en gebundelde publieke bestanden die de websitebuild expliciet toestaat.

- Ga via Tools naar het KMO AI-Kompas op een desktop en mobiel profiel en controleer rendering, horizontale reflow, navigatie en beide Tools-links.
- Deel een fictief plan en open de link opnieuw. Controleer veldherstel, afwezigheid van URL-querygegevens in nieuwe netwerkverzoeken, en de normalisering van oude links. Oude querylinks bevatten de invoer in hun eerste HTTP-verzoek.
- Controleer dat logboekgegevens lokaal worden opgeslagen en dat de applicatie geen externe font-, analyse- of AI-verzoeken doet. Het bestand met browserproeven staat op `tests/browser/kmo-ai-kompas.spec.cjs`.
- Draai de bestaande publicatie-, security-, regressie-, lokale belasting- en releasechecks. Publiceer pas na onafhankelijke beoordeling en de afzonderlijke sponsor-GO.
