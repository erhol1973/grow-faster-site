# Teksten en foto's zelf aanpassen (content-editor)

Sponsorbesluit GF-011 (12-12-2026). Proef: de homepage in het Nederlands, Frans en Engels.

## Eenmalig instellen

1. Ga naar https://app.pagescms.org en meld je aan met je GitHub-account.
2. Geef de app toegang tot de repository `erhol1973/grow-faster-site` (alleen deze repository).
3. Open de repository in Pages CMS en kies links bovenaan de branch **`inhoud`**. Werk nooit op `main`: die branch is beschermd en publiceert naar productie.

## Een tekst aanpassen

1. Kies links **Homepage (Nederlands)**, **(Français)** of **(English)**.
2. Elk blok van de pagina heeft een eigen kader met velden (bovenaan, de drie blauwe blokken, "Elke afdeling haalt haar doel", "Onze aanpak", praktijkvoorbeeld, over Grow Faster, technieken, contact).
3. Pas de tekst aan en klik **Save**. Elke opslag is een wijziging op de branch `inhoud`.

## Een foto vervangen of verwijderen

- **Vervangen:** klik in het veld **Foto** op het beeld, upload een JPG, PNG of WebP (liggend, minstens 640 pixels breed) en vul **Beschrijving van de foto** in. De website verkleint de foto zelf en verwijdert camera- en locatiegegevens.
- **Verwijderen:** maak het veld **Foto** leeg. Het blok toont dan alleen de tekst.
- Gebruik dezelfde foto niet twee keer op de website.

## Publiceren

Meld in de chat dat de inhoud klaar is (of open zelf op GitHub een pull request van `inhoud` naar `main`). De tests controleren de pagina's in de drie talen; na jouw **Release-Go & Production-Go** staat de wijziging live.

## Wat (nog) niet kan in de editor

- Secties toevoegen, verschuiven of de opmaak wijzigen.
- Links, menu en knoppen naar andere pagina's.
- De bewegende video bovenaan.
- Andere pagina's dan de homepage (volgen na de proef).
