## Accounttaken en webteksten, 29 november 2026

**Aanleiding.** Een lezer die van aanmelden naar registreren of wachtwoordherstel wisselde, moest opnieuw beginnen. De redactie heeft ook de introducties en toelichtingen bij de hoofd- en subonderwerpen herwerkt.

**Tests.** De mobiele browsertest wisselt in het Nederlands, Frans en Engels tussen aanmelden, registratie en herstel. Hij controleert of het e-mailadres behouden blijft, het wachtwoord wordt gewist en opnieuw gemaskeerd, de invoervelden de juiste autofill-hints hebben en het magazine gesloten blijft tijdens het wisselen. Bestaande scenario’s bewaken onder meer e-mailbevestiging, reset, sociale aanmelding en foutsituaties, verificatie in twee stappen, de zeven voorbeeldpagina’s en de navigatie naar diagnose, FAQ en contact.

**Bewijs.** De browsertests staan in `tests/browser/sei-home-prototype.spec.cjs`. Externe authenticatiediensten zijn in de lokale tests vervangen door vaste antwoorden. Persoonlijke accounts, mailbezorging en de configuratie bij Google en LinkedIn vragen een aparte livecontrole.
