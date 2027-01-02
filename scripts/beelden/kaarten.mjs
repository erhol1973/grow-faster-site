// Verzonnen kaarten voor de schermfoto's van de website, in de vorm van de demokaarten van de app.
// Gebruik: node kaarten.mjs <map van erhol1973/VakBij> > kaarten.json
// Namen en zinnen zijn die van de voorbeeldgesprekken op de startpagina (site/paginas.cjs). Niets komt uit productie.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const app = path.resolve(process.argv[2] ?? '');
const { demoKaarten, demoActivatie } = await import(pathToFileURL(path.join(app, 'demo/regels.mjs')));
const { gevaarVoorvoegsel } = await import(pathToFileURL(path.join(app, 'telefonie/kaart.mjs')));
export const NU = '2027-01-11T08:40:20+01:00';   // maandag 11 januari, 's morgens
const nu = new Date(NU), min = 60000;
const nieuw = [
  { naam: 'Jan Peeters', adres: 'Kerkstraat 3, 9700 Oudenaarde', geleden: 4 * min + 20000, vraag: `${gevaarVoorvoegsel} Gaslek of gasgeur`,
    transcript: 'Hallo, met Jan Peeters, Kerkstraat 3 in 9700 Oudenaarde. Ik ruik gas in de keuken.' },
  { naam: 'Marie Claes', adres: 'Dorpsstraat 18, 9700 Oudenaarde', geleden: 11 * min + 20000, vraag: 'Waterlek of sanitair',
    transcript: 'Dag, met Marie Claes, Dorpsstraat 18 in 9700 Oudenaarde. Er loopt water onder de lavabo in de badkamer.' },
  { naam: 'Els Wouters', adres: 'Stationsstraat 41, 9600 Ronse', geleden: 95 * min, vraag: 'Ingesproken bericht',
    transcript: 'Goeiemorgen, met Els Wouters, Stationsstraat 41 in 9600 Ronse. Mijn kraan in de keuken druppelt. Het is niet dringend. Kunt u mij terugbellen?' },
  { naam: 'Sofie Maes', adres: 'Molenstraat 7, 9660 Brakel', geleden: 52 * min + 20000, vraag: 'Vraag naar een offerte',
    transcript: 'Goeiemorgen, met Sofie Maes, Molenstraat 7 in 9660 Brakel. Ik zou graag een offerte krijgen voor een nieuwe badkamer.' },
];
const basis = Object.values(demoKaarten(nu));
if (basis.length !== nieuw.length) throw new Error('de demo van de app heeft niet meer vier voorbeeldkaarten');
const records = {};
basis.forEach((k, i) => {
  const n = nieuw[i], op = new Date(nu.getTime() - n.geleden).toISOString();
  const kaart = JSON.parse(JSON.stringify(k).replaceAll(k.telefonie.transcript, n.transcript));
  kaart.details.name = n.naam; kaart.details.adres = n.adres; kaart.details.reason = n.vraag;
  kaart.ontvangenOp = op; kaart.telefonie.ontvangenOp = op; delete kaart.geopendOp;
  records[kaart.id] = kaart;
});
const a = demoActivatie({}, nu);
console.log(JSON.stringify({ nu: NU, records, activatie: { ...a, zaak: { ...a.zaak, voornaam: 'Tom', bedrijfsnaam: 'Loodgieterij Tom' } } }));
