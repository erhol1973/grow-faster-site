'use strict';
// De zeven vakpagina's. De vragen en de offerteregels komen uit de app (repo VakBij, offertevragen/catalogus.mjs, status: concept).
// De zinnen bij `oproepen` zijn op 23 december 2026 met de regels van de app gecontroleerd: elk vak klopt met wat de app toont.
const water = 'Vraagt of het water dicht bij elektriciteit komt.';
const boven = 'Noteert naam en adres en zet de oproep bovenaan.';
const noteert = 'Noteert de naam en de vraag.';
const prijs = 'Zet de aanvraag klaar, zonder een prijs te noemen.';
module.exports = [
  {
    slug: 'loodgieter', naam: 'Loodgieter', meervoud: 'loodgieters',
    lood: 'Jij ligt onder een gootsteen. Assisto AI vraagt intussen aan de volgende klant welke kraan er lekt.',
    beeld: 'Koperen leidingen tegen een donkerblauwe muur',
    oproepen: [
      ['Ik ruik gas in de keuken.', 'Gevaar', 'Zegt eerst wat de klant moet doen, vraagt daarna het adres.'],
      ['Er loopt water onder de lavabo.', 'Dringend', water],
      ['Kunt u mij terugbellen over de factuur?', 'Terugbellen', noteert],
      ['Ik wil een prijs voor een nieuwe badkamer.', 'Offertes', prijs],
    ],
    klus: 'Een lekkende kraan, drie vragen',
    vragen: ['Welke kraan gaat het over, bijvoorbeeld de keuken, badkamer of buiten?', 'Lekt de kraan de hele tijd, of enkel wanneer ze gebruikt wordt?', 'Hoe oud is de kraan ongeveer?'],
    ook: 'een verstopte afvoer',
    posten: [['Kraan demonteren en kraanelement of afdichting vervangen', 'per uur'], ['Testen op lekken', 'per uur']],
  },
  {
    slug: 'elektricien', naam: 'Elektricien', meervoud: 'elektriciens',
    lood: 'Jij staat met je hoofd in een verdeelkast. Assisto AI vraagt intussen of de stroom overal weg is of alleen in de keuken.',
    beeld: 'Gekleurde elektriciteitskabels van dichtbij',
    oproepen: [
      ['Er komen vonken uit het stopcontact.', 'Gevaar', 'Zegt eerst dat de klant bij onmiddellijk gevaar 112 belt.'],
      ['De stroom is overal uitgevallen.', 'Dringend', boven],
      ['Kunt u mij terugbellen over de keuring?', 'Terugbellen', noteert],
      ['Ik wil graag een offerte voor een laadpaal.', 'Offertes', prijs],
    ],
    klus: 'Een kapot stopcontact, drie vragen',
    vragen: ['In welke ruimte is het, bijvoorbeeld de keuken, woonkamer, badkamer of slaapkamer?', 'Gaat het om één stopcontact of schakelaar, of om meerdere?', 'Is de elektrische installatie origineel (oud), of al vernieuwd?'],
    ook: 'stroom die in een deel van het huis uitvalt',
    posten: [['Stopcontact of schakelaar vervangen', 'per stuk'], ['Aansluiting controleren', 'per uur']],
  },
  {
    slug: 'verwarming', naam: 'Verwarming', meervoud: 'verwarmingsinstallateurs',
    lood: 'Jij hangt een ketel op. Assisto AI vraagt intussen welke foutcode de ketel van de volgende klant toont.',
    beeld: 'Een witte radiator met thermostaatkraan',
    oproepen: [
      ['Mijn CO-melder gaat af.', 'Gevaar', 'Zegt eerst: ramen en deuren open, naar buiten en 112 bellen.'],
      ['Onze verwarming is uitgevallen.', 'Dringend', boven],
      ['Kunt u mij terugbellen over het onderhoud?', 'Terugbellen', noteert],
      ['Ik wil een prijs voor een nieuwe ketel.', 'Offertes', prijs],
    ],
    klus: 'Een ketel in storing, drie vragen',
    vragen: ['Welk merk en type is de ketel, indien gekend?', 'Toont de ketel een foutcode of lampje, en zo ja welke?', 'Hoe oud is de ketel ongeveer?'],
    ook: 'een radiator die koud blijft',
    posten: [['Ketel nakijken en storing opsporen', 'per uur'], ['Onderdeel vervangen indien nodig', 'per stuk']],
  },
  {
    slug: 'dakwerker', naam: 'Dakwerker', meervoud: 'dakwerkers',
    lood: 'Jij staat op het dak en laat je gsm beter zitten. Assisto AI vraagt intussen hoeveel pannen er bij de volgende klant los liggen.',
    beeld: 'Donkerblauwe dakpannen met één pan in terracotta',
    oproepen: [
      ['Het regent binnen langs het dak.', 'Dringend', water],
      ['Kunt u mij terugbellen over de planning?', 'Terugbellen', noteert],
      ['Ik wil een prijs om mijn dak te vernieuwen.', 'Offertes', prijs],
    ],
    klus: 'Losse dakpannen, drie vragen',
    vragen: ['Is dit zichtbaar vanaf de grond, of enkel vanaf het dak zelf?', 'Hoeveel pannen of leien zijn er ongeveer los of beschadigd?', 'Is er recent stormweer geweest toen dit begon?'],
    ook: 'een dakgoot die gereinigd moet worden',
    posten: [['Dakpannen of leien herstellen of vervangen', 'per stuk'], ['Bevestiging controleren', 'per uur']],
  },
  {
    slug: 'schrijnwerker', naam: 'Schrijnwerker', meervoud: 'schrijnwerkers',
    lood: 'Jij staat aan de zaag en hoort je gsm niet. Assisto AI vraagt intussen of het om een deur of een raam gaat.',
    beeld: 'Gestapelde houten balken, één ervan blauw geschilderd',
    oproepen: [
      ['De ruit is gebroken en het regent binnen.', 'Dringend', water],
      ['Kunt u mij terugbellen over de trap?', 'Terugbellen', noteert],
      ['Ik wil een prijs voor een nieuwe binnendeur.', 'Offertes', prijs],
    ],
    klus: 'Een deur die klemt, drie vragen',
    vragen: ['Gaat het om een deur of om een raam?', 'Sinds wanneer doet dit zich voor?', 'Is dit erger bij vochtig of warm weer?'],
    ook: 'een slot of scharnier dat stuk is',
    posten: [['Scharnieren of sluitwerk afstellen', 'per uur'], ['Hout bijschaven indien nodig', 'per uur']],
  },
  {
    slug: 'schilder', naam: 'Schilder', meervoud: 'schilders',
    lood: 'Jij hebt verf aan je handen. Assisto AI vraagt intussen hoeveel kamers de volgende klant wil laten schilderen.',
    beeld: 'Open verfpotten in blauw, wit en geel met een borstel',
    oproepen: [
      ['Er loopt water langs de muur die u pas geschilderd hebt.', 'Dringend', water],
      ['Kunt u mij terugbellen over de kleuren?', 'Terugbellen', noteert],
      ['Ik wil een prijs om de woonkamer te laten schilderen.', 'Offertes', prijs],
    ],
    klus: 'Een kamer schilderen, drie vragen',
    vragen: ['Hoeveel vierkante meter ongeveer, of hoeveel kamers?', 'Wat is de huidige kleur of toestand van de wand?', 'Welke kleur heeft u in gedachten?'],
    ook: 'een gevel of buitenhoutwerk',
    posten: [['Ondergrond voorbereiden (plamuren en schuren)', 'per uur'], ['Verf aanbrengen (grondlaag en afwerklagen)', 'per uur']],
  },
  {
    slug: 'tuinier', naam: 'Tuinier', meervoud: 'tuiniers',
    lood: 'Jij werkt met de haagschaar en gehoorbescherming. Assisto AI vraagt intussen hoe lang en hoe hoog de volgende haag is.',
    beeld: 'Gesnoeide struiken in het gras',
    oproepen: [
      ['Er ligt een boom op mijn oprit, het is dringend.', 'Dringend', boven],
      ['Kunt u mij terugbellen over de planning?', 'Terugbellen', noteert],
      ['Ik wil een prijs om mijn haag te laten snoeien.', 'Offertes', prijs],
    ],
    klus: 'Een haag snoeien, vijf vragen',
    vragen: ['Hoe lang is de haag ongeveer, in meter?', 'Hoe hoog is de haag ongeveer, in meter?', 'Welke soort haag is het, bijvoorbeeld beuk, conifeer of laurier?', 'Moet het snoeiafval worden meegenomen, of mag het blijven liggen?', 'Is de haag goed bereikbaar, of moet er met een ladder of op hoogte gewerkt worden?'],
    ook: 'gras maaien',
    posten: [['Haag knippen (zijkanten en bovenkant)', 'per uur'], ['Snoeiafval opruimen en afvoeren', 'per uur'], ['Afvalzakken of afvoer', 'per stuk']],
  },
];
