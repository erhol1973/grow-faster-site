# Mail bij elke demoaanvraag

Een vakman verstuurt het demoformulier. De database bewaart de aanvraag en roept meteen de Edge Function `demo-melding` op. Die mailt naam, gsm, e-mail, vak en gemeente naar erlend@grow-faster.be, vanaf info@grow-faster.be. Antwoorden op de mail gaat naar de vakman.

- **Gemiste mail:** de database controleert elk uur of er nog aanvragen wachten. Een mislukte mail wordt opnieuw geprobeerd, met telkens meer tijd ertussen, hoogstens een dag.
- **Weekbericht:** elke maandag vanaf 8 uur, met het aantal aanvragen. Blijft het weg, dan staat Supabase mogelijk op pauze.
- **Pauze op het gratis plan:** het uurwerk zorgt voor activiteit. Dat maakt een pauze minder waarschijnlijk, maar is geen garantie.
- **Een fout in de mail houdt nooit een aanvraag tegen.**

## Aanzetten, per project

Eerst `growfaster-test` (`gqsvoioccvklzfmdmexy`), daarna `growfaster-prod` (`dbooobckaqbkrmkpcuem`).

1. Voer `supabase/migrations/20261224_demo_melding.sql` uit. Dit zet nog niets aan.
2. Plaats de Edge Function `demo-melding` (map `supabase/functions/demo-melding`, startbestand `index.ts`), zonder JWT-controle. De functie krijgt geen gegevens binnen en geeft er geen terug.
3. Kijk na of het geheim `SMTP_PASS` bestaat. Het is hetzelfde als voor `booking`. `OWNER_EMAIL` is optioneel, voor een ander adres.
4. Zet de melding aan in de SQL Editor, met de code van het juiste project:

   ```sql
   select private.demo_melding_aanzetten('https://PROJECTCODE.supabase.co/functions/v1/demo-melding');
   ```

Aanvragen die al in de tabel staan en nog niet gemeld zijn, komen bij de eerste controle mee.

## Uitzetten

```sql
select private.demo_melding_uitzetten();
```

Aanvragen worden dan nog altijd bewaard.

## Bewaartermijn

De privacytekst belooft wissen ten laatste 12 maanden na het laatste contact. Dat geldt ook voor de mails. Wissen gebeurt met de hand.
