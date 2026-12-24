## Mail bij elke demoaanvraag, 24 december 2026

Aanleiding: de eigenaar kreeg geen bericht bij een demoaanvraag. Op het gratis plan kan Supabase het project ook pauzeren bij weinig gebruik.

**Dekking** in `tests/demo-melding.test.cjs`, met een echte Postgres in het geheugen (PGlite):

- zonder aanzetten gebeurt er niets; daarna wordt elke demoaanvraag meteen doorgegeven, andere vragen niet;
- een fout bij het verwittigen houdt geen aanvraag tegen;
- elke aanvraag wordt één keer gemeld, ook bij twee controles tegelijk;
- mislukte mails komen later opnieuw, met een grens van een dag;
- het weekbericht komt één keer per maandag;
- bezoekers kunnen niets lezen, reserveren of aanzetten;
- ingevoerde tekst kan geen extra kop of opmaak in de mail zetten.

**Niet automatisch getest:** `pg_net`, `pg_cron`, de Edge Function zelf en het echte versturen. Dat gebeurt eerst op `growfaster-test`, vóór productie.
