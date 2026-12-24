## Mail bij elke demoaanvraag, 24 december 2026

Aanleiding: de eigenaar kreeg geen bericht bij een demoaanvraag. Op het gratis plan kan Supabase het project ook pauzeren bij weinig gebruik.

**Dekking** in `tests/demo-melding.test.cjs`, met een echte Postgres in het geheugen (PGlite):

- zonder aanzetten gebeurt er niets; daarna wordt elke demoaanvraag meteen doorgegeven, andere vragen niet;
- een fout bij het verwittigen houdt geen aanvraag tegen;
- elke aanvraag wordt één keer gemeld, ook bij twee controles tegelijk;
- een geweigerde mail komt later opnieuw en houdt de andere niet tegen;
- een storing geeft één poging en dan een pauze, ook bij 60 oproepen; hoogstens 30 mails per uur;
- het weekbericht komt één keer per maandag;
- bezoekers kunnen niets lezen, reserveren of aanzetten;
- ingevoerde tekst kan geen extra kop of opmaak in de mail zetten.

**Onafhankelijke review, ronde 1:** nee, met twee blokkerende punten: de extensies konden niet vanuit de functie geïnstalleerd worden, en bij een storing kon iedereen onbeperkt aanmeldpogingen uitlokken. Herwerkt tot één ronde tegelijk met een algemene pauze.

**Ronde 2:** nog één blokkerend punt: een aanvraag waarop de mailserver telkens afhaakt, hield alle andere tegen. Opgelost met een andere volgorde en een wachttijd vanaf de derde poging. Ook de telling per uur, de rem bij algemene weigering en een tijdslimiet op de database zijn aangepast.

**Ronde 3:** GO voor de test op `growfaster-test`, daarna productie.

**Echte test op `growfaster-test`, 24 december:** de aanvraag via het formulier van de voorvertoning kwam binnen en de mail vertrok. De ronde sloot eerst niet af: Supabase weigert via de API elke update zonder `where`. Hersteld en bewaakt met een test. Daarna opnieuw getest: twee aanvragen tegelijk gaven elk één verzending, een aanvraag zonder directe melding werd door de uurcontrole om 14:07 UTC opgehaald, en het weekbericht vertrok (voor de test eenmalig buiten maandag). De aankomst in de mailbox moet de sponsor bevestigen.

**Niet automatisch getest:** `pg_net`, `pg_cron`, de Edge Function zelf en het echte versturen. Dat gebeurt eerst op `growfaster-test`, vóór productie.
