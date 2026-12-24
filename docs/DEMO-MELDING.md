# Mail bij elke demoaanvraag

Een vakman verstuurt het demoformulier. De database bewaart de aanvraag en roept meteen de Edge Function `demo-melding` op. Die mailt naam, gsm, e-mail, vak en gemeente naar erlend@grow-faster.be, vanaf info@grow-faster.be. Antwoorden op de mail gaat naar de vakman.

- **Gemiste mail:** de database controleert elk uur of er nog aanvragen wachten.
- **Storing van de mailserver of een fout wachtwoord:** één poging, dan een pauze van 10 minuten, telkens het dubbele, hoogstens 6 uur. Er loopt altijd maar één ronde. Zo blokkeren veel oproepen de mailbox info@ niet.
- **Eén lastige aanvraag houdt de andere niet tegen:** wie het minst geprobeerd is, komt eerst.
- **Hoogstens ongeveer 30 mails per uur.** Bij een stroom valse aanvragen kan een echte melding daardoor uren later komen. De aanvraag zelf staat wel meteen in de tabel.
- **Weekbericht:** elke maandag vanaf 8 uur, met het aantal aanvragen. Blijft het weg, dan staat Supabase mogelijk op pauze.
- **Pauze op het gratis plan:** het uurwerk zorgt voor activiteit. Dat maakt een pauze minder waarschijnlijk, maar is geen garantie.
- **Een fout in de mail houdt nooit een aanvraag tegen.**

## Aanzetten, per project

Eerst `growfaster-test` (`gqsvoioccvklzfmdmexy`), daarna `growfaster-prod` (`dbooobckaqbkrmkpcuem`).

1. Voer `supabase/migrations/20261224_demo_melding.sql` uit. Dit installeert ook `pg_net` en `pg_cron`, maar zet nog niets aan.
2. Plaats de Edge Function `demo-melding` (map `supabase/functions/demo-melding`, startbestand `index.ts`), zonder JWT-controle (staat ook in `supabase/config.toml`). De functie krijgt geen gegevens binnen en geeft er geen terug.
3. Kijk na of het geheim `SMTP_PASS` bestaat. Het is hetzelfde als voor `booking`. `OWNER_EMAIL` is optioneel, voor een ander adres.
4. Zet de melding aan in de SQL Editor, met de code van het juiste project:

   ```sql
   select private.demo_melding_aanzetten('https://PROJECTCODE.supabase.co/functions/v1/demo-melding');
   ```

5. Kijk het na: verstuur een aanvraag met verzonnen gegevens en controleer de mail. Komt die niet, kijk dan hier en in de logs van de functie:

   ```sql
   select status_code, error_msg, created from net._http_response order by created desc limit 5;
   select storingen, pauze_tot, bezig_tot from private.demo_melding;
   ```

   Status 202 betekent dat de functie bezig is. Na een storing maakt opnieuw aanzetten (stap 4) de pauze leeg.

Aanvragen die al in de tabel staan en nog niet gemeld zijn, komen bij de eerste controle mee.

## Uitzetten

```sql
select private.demo_melding_uitzetten();
```

Aanvragen worden dan nog altijd bewaard.

## Bewaartermijn

De privacytekst belooft wissen ten laatste 12 maanden na het laatste contact. Dat geldt ook voor de mails. Wissen gebeurt met de hand.
