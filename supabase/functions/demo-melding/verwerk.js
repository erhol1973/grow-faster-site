import { meldingMail, weekMail } from './bericht.js';

/** Eén ronde: alle wachtende aanvragen melden en op maandag het weekbericht. `rpc` en `verstuur` komen van buiten, zodat dit zonder netwerk testbaar is. */
export async function verwerk({ rpc, verstuur, log = () => {} }) {
  let gelukt = 0, mislukt = 0;
  for (const rij of (await rpc('demo_melding_ophalen')) ?? []) {
    let ok = false;
    try { await verstuur(meldingMail(rij)); ok = true; }
    catch (e) { log('mail', e.code || e.name); }
    if (ok) gelukt++; else mislukt++;
    await rpc('demo_melding_afronden', { aanvraag: rij.request_id, gelukt: ok });
  }
  const [week] = (await rpc('demo_melding_weekbericht')) ?? [];
  if (week) {
    try { await verstuur(weekMail(week)); }
    catch (e) { mislukt++; log('weekbericht', e.code || e.name); await rpc('demo_melding_weekbericht_terug', { vorig: week.vorig }); }
  }
  return { gelukt, mislukt };
}
