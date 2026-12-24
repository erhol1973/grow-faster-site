import { meldingMail, weekMail } from './bericht.js';

// Alleen een blijvende weigering van de inhoud hoort bij één mail. Al de rest (wachtwoord, verbinding, ontvanger, limiet) is een storing.
const geweigerd = e => e.code === 'EMESSAGE' && e.responseCode >= 500;

/** Meldt alle wachtende aanvragen en op maandag het weekbericht. `rpc` en `verstuur` komen van buiten, zodat dit zonder netwerk testbaar is. */
export async function verwerk({ rpc, verstuur, log = () => {}, klok = Date.now, maxMs = 60000 }) {
  const uit = { gelukt: 0, geweigerd: 0, storing: false }, stop = klok() + maxMs;
  // Is de mail weg, dan moet dat ook genoteerd zijn. Daarom proberen we dat een paar keer, anders volgt een dubbele mail.
  const zeker = async (naam, args) => { for (let i = 0; ; i++) try { return await rpc(naam, args); } catch (e) { if (i === 2) throw e; } };
  let opnieuw = true, opRij = 0;
  while (opnieuw && !uit.storing && klok() < stop) {
    if (await rpc('demo_melding_begin') !== true) break;
    let verstuurd = false;
    try {
      while (klok() < stop) {
        const [rij] = (await rpc('demo_melding_volgende')) ?? [];
        if (!rij) break;
        let uitslag = 'gelukt', mail;
        try { mail = meldingMail(rij); }
        catch (e) { uitslag = 'geweigerd'; log('opmaak', e.name); }
        if (mail) try { await verstuur(mail); }
        catch (e) { uitslag = geweigerd(e) ? 'geweigerd' : 'storing'; log('melding', e.code || e.name); }
        await zeker('demo_melding_afronden', { aanvraag: rij.request_id, uitslag });
        // Weigert de server alles, dan is het geen kwestie van één mail.
        opRij = uitslag === 'geweigerd' ? opRij + 1 : 0;
        if (opRij === 3) { uit.geweigerd++; uit.storing = true; break; }
        if (uitslag === 'gelukt') verstuurd = true;
        if (uitslag === 'storing') { uit.storing = true; break; }
        uit[uitslag]++;
      }
      const [week] = uit.storing ? [] : (await rpc('demo_melding_weekbericht')) ?? [];
      if (week) {
        let ok = false;
        try { await verstuur(weekMail(week)); ok = true; }
        catch (e) { uit.storing = true; log('weekbericht', e.code || e.name); }
        if (ok) await zeker('demo_melding_weekbericht_verstuurd');
      }
    } catch (e) { uit.storing = true; log('database', e.message); }
    opnieuw = await zeker('demo_melding_einde', { storing: uit.storing, verstuurd });
  }
  return uit;
}
