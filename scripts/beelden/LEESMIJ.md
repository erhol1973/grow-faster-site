# Beelden van de app op de site opnieuw maken

Deze scripts horen niet bij de bouw van de site. Je gebruikt ze alleen als het logo of het uiterlijk van de app verandert en de site moet volgen. De beelden in `site/img` staan gewoon in de repository.

Wat ze maken:

- het logo (`logo-*.webp`, `logo-wit-*.webp`) uit de bronbestanden van de app;
- vijf schermen van de app (`app-*.webp`), genomen uit de app zelf in demowerking;
- de gsm in de hero (`hero-*`, `hero-gsm-*`) en het deelbeeld `delen.jpg`: het scherm Vandaag wordt op het scherm van de gsm in de foto gelegd. De rest van de foto blijft pixel voor pixel gelijk.

Alle gegevens op de schermen zijn verzonnen (`kaarten.mjs`): dezelfde namen als in de voorbeeldgesprekken op de startpagina. Gebruik nooit een schermfoto uit productie.

## Nodig

Een kopie van `erhol1973/VakBij`, Node, Chrome, en Python met `pillow`, `numpy`, `opencv-python-headless` en `playwright`.

## Stappen

```sh
APP=/pad/naar/VakBij; T=$(mktemp -d); mkdir $T/oud $T/s
cp site/img/hero-* site/img/app-* site/img/delen.jpg $T/oud/           # de beelden die je vervangt
node scripts/beelden/kaarten.mjs $APP > $T/kaarten.json
python3 -I scripts/beelden/app_schermen.py $APP $T/kaarten.json $T/s
python3 -I scripts/beelden/hero_scherm.py $T/oud/hero-3840.webp breed 1.5 $T/s/vandaag-hero.png $T/s/hero-3840.png $T/controle-breed
python3 -I scripts/beelden/hero_scherm.py $T/oud/hero-gsm-1200.webp gsm 1 $T/s/vandaag-hero.png $T/s/hero-gsm-1200.png $T/controle-gsm
python3 -I scripts/beelden/exporteer.py $T/s site/img $T/oud
python3 -I scripts/beelden/logo.py $APP/docs/merk site/img
```

Bekijk daarna `$T/controle-*-nieuw.png` en de gebouwde site op een gsm en op een breed scherm. `hero_scherm.py` meldt waar het scherm ligt en hoeveel er buiten het scherm is gewijzigd; dat laatste moet 0 zijn.

## Grenzen

- `hero-vlakken.json` zegt waar het scherm in de twee foto's ligt. Komt er een andere foto, dan moet die ligging opnieuw gemeten worden.
- Elke ronde comprimeert de foto opnieuw. Na veel rondes wordt het hout rond de gsm minder scherp; begin dan opnieuw van de oorspronkelijke foto's in de Git-geschiedenis (commit `b2a80d2`).
- De schermen volgen de demo van de app. Verandert die demo van opbouw, dan moet `kaarten.mjs` mee.
