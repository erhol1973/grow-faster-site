// Stelt de mails op. Geen Deno-afhankelijkheden, zodat Node dit rechtstreeks kan testen.
const schoon = s => String(s ?? '').replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim();
const html = s => schoon(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Leest de vaste regels die het demoformulier verstuurt. De eerste regel met een naam telt, zodat ingevoerde tekst geen veld kan overschrijven. */
export function lees(vraag) {
  const velden = {};
  for (const regel of String(vraag).split('\n').slice(1)) {
    const m = regel.match(/^(Naam|Gsm|Vak|Gemeente): ?([^]*)$/);
    if (m && !(m[1] in velden)) velden[m[1]] = schoon(m[2]).slice(0, 200);
  }
  return { naam: velden.Naam || 'Onbekend', gsm: velden.Gsm || '', vak: velden.Vak || 'Onbekend vak', gemeente: velden.Gemeente || 'niet ingevuld' };
}

/** Een nummer dat een gsm kan bellen, of leeg als er iets anders dan een telefoonnummer staat. */
export function belnummer(gsm) {
  const n = schoon(gsm).replace(/\(0\)/g, '').replace(/[\s./()-]/g, '');
  return /^\+?\d{8,15}$/.test(n) ? n : '';
}

const tijd = d => new Intl.DateTimeFormat('nl-BE', { timeZone: 'Europe/Brussels', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(d));

export function meldingMail(rij) {
  const a = lees(rij.question), nummer = belnummer(a.gsm), email = schoon(rij.reply_email);
  const rijen = [['Naam', a.naam], ['Gsm', a.gsm], ['E-mail', email], ['Vak', a.vak], ['Gemeente', a.gemeente], ['Aangevraagd', tijd(rij.received_at)]];
  const slot = 'Antwoord op deze mail om rechtstreeks naar de vakman te schrijven. Wis zijn gegevens, ook deze mail, ten laatste 12 maanden na jullie laatste contact.';
  return {
    subject: `Demo gevraagd: ${a.naam}, ${a.vak.toLowerCase()}`.slice(0, 150),
    // Zonder een gewoon adres geen antwoordadres: een vreemde vorm kan de mailserver doen weigeren.
    ...(/^[A-Za-z0-9._%+'-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email) ? { replyTo: { name: a.naam.replace(/[<>"]/g, ''), address: email } } : {}),
    text: `Nieuwe demoaanvraag via grow-faster.be\n\n${rijen.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${slot}\n`,
    html: `<!doctype html><html lang="nl"><body style="margin:0;padding:24px;font:17px/1.5 Arial,sans-serif;color:#04101f"><h1 style="font-size:22px;margin:0 0 16px">Nieuwe demoaanvraag</h1>${nummer ? `<p style="margin:0 0 20px"><a href="tel:${nummer}" style="display:inline-block;background:#1f7596;color:#fff;padding:14px 22px;text-decoration:none;font-weight:bold">Bel ${html(a.naam)}</a></p>` : ''}<table style="border-collapse:collapse">${rijen.map(([k, v]) => `<tr><th style="text-align:left;padding:6px 20px 6px 0;font-weight:normal;color:#4a5a6a">${k}</th><td style="padding:6px 0">${html(v)}</td></tr>`).join('')}</table><p style="font-size:14px;color:#4a5a6a;margin:24px 0 0">${slot}</p></body></html>`,
  };
}

export function weekMail({ aanvragen, niet_gemeld }) {
  const n = Number(aanvragen), open = Number(niet_gemeld);
  const eerste = n === 0 ? 'Er kwam de voorbije 7 dagen geen demoaanvraag binnen.' : n === 1 ? 'Er kwam de voorbije 7 dagen 1 demoaanvraag binnen.' : `Er kwamen de voorbije 7 dagen ${n} demoaanvragen binnen.`;
  return {
    subject: open ? 'Let op: een demoaanvraag is nog niet gemeld' : `Demoformulier werkt: ${n} ${n === 1 ? 'aanvraag' : 'aanvragen'} deze week`,
    text: `${eerste}\n\n${open ? `Van ${open} ${open === 1 ? 'aanvraag' : 'aanvragen'} is de mail nog niet vertrokken. Kijk ze na in Supabase, schema private, tabel strategy_requests.` : 'De database en de meldingen werken.'}\n\nJe krijgt dit bericht elke maandag. Blijft het weg, dan staat Supabase misschien op pauze: open dan https://supabase.com/dashboard.\n`,
  };
}
