## Logo en schermen van de app naar de nieuwste versie, 2 januari 2027

Aanleiding: vraag van de sponsor op 2 januari 2027 (issue erhol1973/VakBij#412). De site toonde nog het uiterlijk van de app van vóór 29 december 2026: een lichtblauw logo met een groot woord, een blauwe avatar en een grijze pagina.

Wat wijzigt:

- **Logo.** Het woord WerQ is 35% kleiner en de vakman even groot, zoals in de app. Op een lichte kop zijn woord en cirkel inktblauw `#1b3540`. Op donker (hero, voet, vakpagina's) blijft het woord wit en de cirkel merkblauw, anders valt het logo weg. Het beeld is 460 bij 174 px in plaats van 660 bij 173; op het scherm is het logo even hoog (52 px) en smaller (137 in plaats van 198 px). Nieuwe bestandsnamen, zodat niemand een oud logo met nieuwe maten te zien krijgt.
- **De gsm in de hero** (zeven maten, webp en avif) en het deelbeeld `delen.jpg`: het scherm toont het startscherm Vandaag van de huidige app. De foto rond het scherm is ongewijzigd: gemeten verschil buiten het scherm en zijn zwarte rand is 0 vóór het comprimeren.
- **Vijf schermen verder op de site** (`app-vandaag`, `-gevaar`, `-dringend`, `-offerte`, `-activeren`): opnieuw genomen uit de app in demowerking, commit `591a9f1` van erhol1973/VakBij.

Gegevens: alleen verzonnen namen, dezelfde als in de voorbeeldgesprekken (Jan Peeters, Marie Claes, Sofie Maes). De vakman heet Tom, zoals in de tekst van de site; het scherm groet dus met "Goedemorgen, Tom". Geen schermfoto uit productie. De veiligheidszin op het gevaarscherm komt uit de app en is letterlijk de goedgekeurde zin.

Niet gewijzigd: teksten, opbouw, stijlblad, formulier en opslag. De beschrijvingen bij de beelden kloppen nog en zijn niet aangepast.

Hoe de beelden gemaakt zijn, staat in `scripts/beelden/LEESMIJ.md`. Die scripts horen niet bij de bouw.

**Dekking.** `tests/site.test.cjs` leest het gebouwde pakket: elke pagina gebruikt het nieuwe logo met de juiste maten, de oude logobestanden bestaan niet meer, en in elk van de vier logobestanden vult de vakman de hoogte, is het woord ongeveer half zo hoog (tussen 0,40 en 0,56; in het oude logo meer dan drie kwart), staat het woord naast het midden van de vakman en heeft het de juiste kleur. `tests/browser/site.spec.cjs`, in alle browserprojecten: het logo in de kop en in de voet laadt, is niet vervormd en is het juiste van de twee (wit op de startpagina, inktblauw op Privacy). De bestaande tests bewaken verder dat elk beeld laadt, scherp is op 4K, dat niets zijwaarts schuift en dat de bestanden klein genoeg blijven.

**Gemeten.** Bestanden: de foto's zijn 2 tot 6% zwaarder dan voorheen, de app-schermen 6 tot 10%; alle grenzen uit de test "bestanden blijven klein genoeg" zijn gehaald (`hero-3840.avif` 126 KB van 160, `hero-1600.avif` 41 van 60, `hero-gsm-800.avif` 23 van 40, `app-dringend-1170.webp` 72 van 90). Bekeken in Chrome op de gebouwde site: startpagina op 375, 820, 1440 en 2560 px, Privacy op 375 en 1440 px, de zes toestellen op de startpagina en op Zo werkt het.

**Grenzen.** Of het scherm in de foto er echt uitziet, is met het oog beoordeeld, niet gemeten. Geen test bewaakt dat de schermen gelijk blijven aan de app: verandert de app, dan moeten de beelden opnieuw gemaakt worden. Niet getest op een echt toestel. De foto is een tweede keer gecomprimeerd: links van de gsm verschilt een pixel gemiddeld 1 tot 3 stappen op 255 van het vorige bestand (`hero-3840.webp` 1,1; `hero-3840.avif` 1,9; `hero-gsm-800.avif` 2,8). Dat is met het oog niet te zien.
