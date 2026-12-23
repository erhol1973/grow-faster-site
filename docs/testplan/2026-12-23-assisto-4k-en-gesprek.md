## Scherpe 4K-beelden, zichtbare belknop en een gesprek dat zich afspeelt, 23 december 2026

Aanleiding: ontwerpronde van de sponsor na de livegang. De grote foto's op de vakpagina's waren 1.600 px breed en werden op 4K uitgerekt. De knop Bel nu viel buiten beeld in de app-schermen. Op de gsm was de startpagina bijna tien schermen lang.

**Wijzigingen**

- Zeven vakfoto's opnieuw berekend op 3.840 px, met een brede uitsnede voor grote schermen.
- App-schermen opnieuw opgenomen uit de echte app (commit `9f5608b`, verzonnen gegevens), 390 x 720 px op schaal 3. De hele gsm is zichtbaar.
- Het gesprek op de startpagina verschijnt zin per zin, daarna de melding. Er is een knop om het over te slaan of opnieuw te spelen. Wie beweging heeft uitgezet, ziet alles meteen.
- Op de gsm: compacter, met een meelopende demoknop.

- De titel "verwarmingsinstallateurs" viel op een gsm deels weg en liep op grote schermen uit het tekstvlak. De breedtetest meet nu ook de letters van elke titel.

**Dekking**

- Nieuw in `tests/browser/site.spec.cjs`: beeldscherpte op 3840 px en op 1920 px met schaal 2, het gesprek met en zonder beweging, overslaan, opnieuw spelen, wisselen, en de meelopende knop.
- De andere browsertests draaien met `reducedMotion: 'reduce'`, zodat ze niet midden in een beweging meten.
- `tests/site.test.cjs` bewaakt de grootte van de nieuwe beelden.

**Beperkingen.** Niet getest op een fysiek toestel of met een echte schermlezer.
