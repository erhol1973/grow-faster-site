## Hoofdmenu zonder Uitdagingen en zonder "Plan gesprek" (NL, FR, EN)

Sponsorvraag: verwijder in de drie talen "Uitdagingen" (Défis, Challenges) uit het hoofdmenu en de knop "Plan gesprek" (Prendre RDV, Book a call) naast de taalkeuze.

- De balk toont nu: logo, Home/Accueil, vier rubrieken (Diensten, Werkwijze, Resultaten, Inzichten en hun vertalingen) en NL · FR · EN. Het mobiele menu toont dezelfde vier rubrieken.
- Er is geen `.gf-cta` meer in de header; de bijhorende CSS is verwijderd.
- De pagina's /uitdagingen/, /fr/defis/ en /en/challenges/ blijven bestaan en bereikbaar via de homepage-footer en interne links; hun subnavigatie (ribbon) blijft werken.
- Contact blijft bereikbaar via de knoppen in de pagina-inhoud (o.a. "Bespreek uw doelstelling" in de hero).
- `tests/navigation-cases.json` `productionPrimary` volgt het nieuwe menu; `publicPrimary` blijft de lijst van pagina's voor de prestatie- en laadtesten, zodat die dekking niet daalt.
- Testen aangepast: browsertest telt nu 9 items in de balk (logo, Home, 4 rubrieken, 3 talen) en controleert dat er geen headerknop meer is; integratietest controleert hetzelfde in de HTML.
- Mobiel en tablet (smaller dan 70rem / 1120 px): "Home" staat niet meer naast het logo maar als eerste item in het hamburgermenu, samen met de vier rubrieken. De balk toont daar alleen logo, NL · FR · EN en het hamburgericoon. Desktop is ongewijzigd (Home naast het logo).
- Testen: Home-test opent op 320 px het hamburgermenu en volgt daar de Home-link; integratietest controleert dat het mobiele menu met Home begint.
- Productieverificatie: de Uitdagingen-route wordt nu via de footerlink van de homepage gevolgd (niet meer via het hoofdmenu). In de navigatietest hebben /uitdagingen/, /fr/defis/ en /en/challenges/ geen actief hoofdmenu-item meer.
