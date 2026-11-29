## Inkijkeditie en lezersbeveiliging, 29 november 2026

De maandeditie telt minstens dertig pagina’s. Het inkijkexemplaar bevat de eerste vijf. Een lezersaccount vraagt een tweede verificatiestap voordat de volledige editie beschikbaar komt.

Controleer de editie en de vijf inkijkpagina’s in NL, FR en EN. Blader tot de laatste publieke pagina op mobiel en desktop. Controleer aanmelden, registreren, het tonen en verbergen van het wachtwoord, wachtwoordherstel, de twee sociale aanmeldopties en verplichte verificatie met een authenticator. Controleer dat een geweigerd wachtwoord en een geweigerde code de editie gesloten houden.

De browsertests in tests/browser/sei-home-prototype.spec.cjs gebruiken geïsoleerde antwoorden voor authenticatie. Providerconfiguratie, e-mailbezorging en de regels die de databank zelf afdwingt vergen afzonderlijk bewijs op het testproject.

In het testproject bevat november 30 pagina’s per taal. De anonieme rol heeft geen leesrechten. Onder de lezersrol leverde de database bij nagebootste sessieclaims zonder tweede factor nul edities en met tweede factor drie edities op. Een vergelijking met de redactionele bron bevestigde dezelfde titels, paragrafen en beelden op de eerste vijf publieke pagina’s.
