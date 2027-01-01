## Demopagina: leeg vak en formulier hoger op de gsm, 1 januari 2027

Aanleiding: nazicht van werq.be op 1 januari 2027 (issue erhol1973/VakBij#400). Twee punten op de demopagina:

- "Je vak" stond vooraf op Loodgieter. Wie het veld oversloeg, kwam als loodgieter binnen. Het veld begint nu leeg ("Kies je vak") en is verplicht. "Ander vak" blijft een keuze.
- Op een gsm stond het eerste veld ruim één scherm naar beneden (gemeten in Chrome op 375 bij 667: bovenkant op 1043 px). De volgorde is nu kop, formulier, uitleg. De uitleg is verplaatst, niet weggelaten. Op een breed scherm staat het formulier zoals voorheen rechts.

Gevolg voor schermen tussen 960 en 1024 px breed: daar stond het formulier naast de kop en staat het nu eronder, zoals op elk scherm tot 1024 px.

Ook anders tot 1024 px breed: de kop van het formulier is 32 px in plaats van 40 px en de blauwe kop heeft minder witruimte, zodat het eerste veld hoger staat.

Gevonden door de onafhankelijke review op de eerste versie (`44a1608`): het blauwe vlak links bestaat nu uit twee blokken, en bij een schermschaal die geen geheel getal is (125% of 150% in Windows, of browserzoom) tekende Chrome een lichte lijn van één pixel op de grens. Hersteld: de uitleg schuift 1 px onder de kop.

Los van de pagina: het testhulpmiddel `ws` (komt mee met Lighthouse, zit niet in de website) ging in het lockbestand van 8.23.0 naar 8.23.4. Drie nieuwe meldingen "hoog" blokkeerden de controle op kwetsbaarheden voor elke pull request.

Niet gewijzigd: het e-mailadres blijft verplicht. De opslag eist een geldig adres en telt aanvragen per adres als rem tegen misbruik. Teksten, opslag en de mail bij een aanvraag zijn niet aangeraakt.

**Dekking.** `tests/site.test.cjs` leest het gebouwde pakket: leeg eerste vak, geen vak vooraf gekozen, verplicht veld, volgorde in de bron en de twee zinnen van de uitleg. `tests/browser/site.spec.cjs`, in alle browserprojecten: zonder vakkeuze vertrekt er geen aanvraag, met "Ander vak" gaat dat vak mee en nooit "Loodgieter"; op 375 bij 667 en 390 bij 664 staat het veld Naam volledig op het eerste scherm en staat de uitleg onder de knop, zonder zijwaarts schuiven; op 1280 bij 800 staat het formulier rechts en eindigt het even laag als de uitleg; in Chromium op 1521 px bij schaal 1,25, 1440 px bij schaal 1,1 en 1707 px bij schaal 1,5 heeft de strook tussen alinea en lijst één kleur. Die laatste test faalt op de versie zonder herstel (kleurverschil 38 tot 60 stappen).

**Gemeten in Chrome op de gebouwde pagina, voor en na.** Onderkant van het veld Naam: 375 bij 667 van 1103 naar 581 px; 390 bij 664 van 1078 naar 585 px; 360 bij 640 van 1127 naar 606 px. Op 1440 bij 900 en 2560 bij 1440 staan veld en knop op dezelfde plaats als voorheen en is de pagina even hoog.

Na het herstel, in Chrome: geen lijn op 602 combinaties van breedte (1025 tot 2560 px) en schaal (0,9, 1, 1,1, 1,25, 1,5, 1,75 en 2). Op schaal 1 is de pagina op 375, 820 en 1440 px pixelgelijk aan de versie vóór het herstel.

**Grenzen.** De lijn is alleen in Chrome gemeten, niet in Firefox of Safari en niet op een echt Windows-toestel. Niet getest op een echt toestel of met een schermlezer. Op een echte gsm is het zichtbare scherm kleiner dan 667 px door de balken van de browser; het veld eindigt op 581 px. Of dit meer aanvragen oplevert, is niet gemeten: de site meet niets.
