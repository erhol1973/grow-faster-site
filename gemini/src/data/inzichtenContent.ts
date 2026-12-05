export interface InsightPillar {
  href: string;
  title: string;
  description: string;
  meta: string;
}

export interface BlogArticle {
  index: string;
  slug: string;
  topic: string;
  title: string;
  summary: string;
  bottleneck: string;
  measurement: string;
  clusterId: 'capaciteit' | 'klantbeslissing' | 'ai-opschaling';
}

export interface JournalChapter {
  pages: string;
  title: string;
  description: string;
  anchorUrl: string;
}

export interface VisionPrinciple {
  step: string;
  title: string;
  description: string;
}

export interface NbbInvestmentRow {
  year: string;
  value: number;
  valueText: string;
  highlight?: boolean;
}

export const INSIGHT_PILLARS: InsightPillar[] = [
  {
    href: '/blog/',
    title: 'Blog · Zes directievraagstukken',
    description:
      'Zes situaties waarin een strategisch doel achterblijft, met concrete ingrepen en meetcriteria.',
    meta: '6 praktijkdossiers',
  },
  {
    href: '/executive-journal/',
    title: 'Executive Journal · Editie 2026-11',
    description:
      'Verdieping voor directieteams: de gevolgen van twee toezeggingen aan één schaarse specialist.',
    meta: 'Nummer 1 · 33 pagina’s',
  },
  {
    href: '/visie/',
    title: 'Onze visie · Enterprisecoherentie',
    description:
      'Hoe keuzes over strategie, processen, capaciteit en besluitvorming elkaar in het operating model beïnvloeden.',
    meta: 'Inclusief NBB-ramingen',
  },
];

export const BLOG_CLUSTER_PHOTOS: Record<
  'capaciteit' | 'klantbeslissing' | 'ai-opschaling',
  { src: string; alt: string; label: string }
> = {
  capaciteit: {
    src: '/img/gemini/inzichten_blog_growth_1796385616206.webp',
    alt: 'Programmadirecteur en specialistisch teamleider tussen 40 en 58 jaar bespreken schaarse capaciteit en projectplanningen.',
    label: 'Groeiprojecten & rendement',
  },
  klantbeslissing: {
    src: '/img/gemini/inzichten_blog_handoff_1796385616607.webp',
    alt: 'Drie afdelingsdirecteuren van Verkoop, Finance en Operations tussen 40 en 58 jaar stemmen een afwijkend klantdossier af.',
    label: 'Klantbeslissingen & leverbelofte',
  },
  'ai-opschaling': {
    src: '/img/gemini/inzichten_blog_ai_scaling_1796385617257.webp',
    alt: 'Directeur en operationeel manager tussen 40 en 58 jaar vergelijken prestatiegegevens over meerdere vestigingen.',
    label: 'AI-investeringen & opschaling',
  },
};

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    index: '01',
    slug: 'welk-project-zet-u-stil',
    topic: 'Groeiprojecten',
    title: 'Groeimijlpalen halen met schaarse capaciteit',
    summary:
      'De directie wil twee nieuwe diensten lanceren. Dezelfde specialisten staan op drie kritieke planningen. Elke planning lijkt haalbaar tot de teams hetzelfde werk in dezelfde week nodig hebben.',
    bottleneck:
      'Overlappende toezeggingen zonder gedeelde prioriteitsregel blokkeren kritieke klanttesten.',
    measurement:
      'Welk project voorrang krijgt, hoeveel uren vrijkomen en of de mijlpaal zonder herstelwerk wordt gehaald.',
    clusterId: 'capaciteit',
  },
  {
    index: '02',
    slug: 'wie-mag-beslissen',
    topic: 'Klantbeslissingen',
    title: 'Klanten sneller uitsluitsel geven',
    summary:
      'De directie wil offertes binnen twee werkdagen bevestigen. Standaardaanvragen lukken, maar bij afwijkende prijzen of levertermijnen blijft het dossier tussen Verkoop, Finance en Operations liggen.',
    bottleneck:
      'Onduidelijke mandaatgrenzen dwingen uitzonderingen door meerdere opeenvolgende goedkeuringsstappen.',
    measurement:
      'Doorlooptijd van afwijkende offertes en het aandeel dossiers dat na beslissing nog heropend wordt.',
    clusterId: 'klantbeslissing',
  },
  {
    index: '03',
    slug: 'wat-uw-procedure-niet-laat-zien',
    topic: 'Leverbetrouwbaarheid',
    title: 'De leverbelofte waarmaken over teams heen',
    summary:
      'De directie wil meer orders op tijd leveren. Afdelingen halen hun eigen norm, terwijl orders te laat vertrekken door ontbrekende informatie en herwerk tussen verkoop, planning en uitvoering.',
    bottleneck:
      'Lokale afdelingsnormen verbergen wachttijd en onvolledige overdrachten aan de teamgrenzen.',
    measurement:
      'Volledige ketendoorlooptijd van orderinvoer tot levering zonder tussentijdse terugkoppeling.',
    clusterId: 'klantbeslissing',
  },
  {
    index: '04',
    slug: 'marge-herstellen',
    topic: 'Rendement',
    title: 'De marge herstellen terwijl de omzet groeit',
    summary:
      'De directie wil de operationele marge verbeteren. De omzet stijgt, maar spoedwerk, kortingen en herstelkosten halen een deel van het verwachte rendement weg.',
    bottleneck:
      'Afzonderlijke omzetprikkels en late escalaties creëren verborgen herstelkosten in uitvoering.',
    measurement:
      'Aandeel spoedwerk, verleende uitzonderingskortingen en gerealiseerde marge per ordermix.',
    clusterId: 'capaciteit',
  },
  {
    index: '05',
    slug: 'ai-naar-operationeel-resultaat',
    topic: 'AI en uitvoering',
    title: 'AI-investeringen omzetten in resultaat op de werkvloer',
    summary:
      'De directie verwacht kortere dossierdoorlooptijden door AI. Een proef toont snellere verwerking van één taak, maar medewerkers controleren alles opnieuw en de totale doorlooptijd daalt nauwelijks.',
    bottleneck:
      'Losse taakautomatisering zonder aangepaste beslisregels verschuift wachttijd naar nabehandeling.',
    measurement:
      'End-to-end dossierdoorlooptijd en feitelijk aantal uren handmatige nacontrole per afgewerkt dossier.',
    clusterId: 'ai-opschaling',
  },
  {
    index: '06',
    slug: 'opschalen-zonder-terugval',
    topic: 'Opschaling',
    title: 'Een geslaagde proef opschalen met behoud van resultaat',
    summary:
      'De directie wil een verbetering naar meerdere vestigingen uitrollen. In de proef was het effect overtuigend, maar elders verschillen processen, datadefinities en beschikbare begeleiding.',
    bottleneck:
      'Uitbreiden zonder eenduidige definities en lokale proceseigenaars veroorzaakt snelle terugval.',
    measurement:
      'Stabiele prestaties bij uitbreiding naar het volgende team over dezelfde indicatoren en periode.',
    clusterId: 'ai-opschaling',
  },
];

export const JOURNAL_CHAPTERS: JournalChapter[] = [
  {
    pages: '04–10',
    title: 'De belofte aan de klant',
    description:
      'Hoe twee projecten op schema leken terwijl de klant zijn testdatum dreigde te verliezen.',
    anchorUrl: '/executive-journal/issue-2026-11.html#pagina-4',
  },
  {
    pages: '11–16',
    title: 'Wie mocht kiezen?',
    description:
      'De prijs van uitstel, het mandaat van de sponsors en een verklaring die de directie kan toetsen.',
    anchorUrl: '/executive-journal/issue-2026-11.html#pagina-11',
  },
  {
    pages: '17–23',
    title: 'Wat de procesdata vertellen',
    description:
      'Vind wachttijd en herstelwerk met process mining. Vergelijk ook de migraties die wél op tijd waren.',
    anchorUrl: '/executive-journal/issue-2026-11.html#pagina-17',
  },
  {
    pages: '24–30',
    title: 'Vier dagen tekort. Drie opties.',
    description:
      'Grow Faster begeleidt de afweging. Wat kunnen AI en automatisering voorbereiden, en wie neemt het besluit?',
    anchorUrl: '/executive-journal/issue-2026-11.html#pagina-24',
  },
  {
    pages: '31–33',
    title: 'Terug aan de directietafel',
    description:
      'Beoordeel de uitkomst voor de klant én voor Finance voordat u de proef uitbreidt.',
    anchorUrl: '/executive-journal/issue-2026-11.html#pagina-31',
  },
];

export const VISION_PRINCIPLES: VisionPrinciple[] = [
  {
    step: '01',
    title: 'Maak de prioriteit concreet',
    description:
      'Spreek af welke uitkomst telt en welk werk voorrang krijgt wanneer doelen om dezelfde middelen vragen. Zorg dat de teams die afweging in hun dagelijkse werk herkennen.',
  },
  {
    step: '02',
    title: 'Verbeter de samenhang over functies heen',
    description:
      'Beoordeel een beslissing op haar effect op het hele traject naar de klant of het eindresultaat. Bekijk daarbij hoe bevoegdheden, overdrachten en prestatieafspraken op elkaar inwerken.',
  },
  {
    step: '03',
    title: 'Veranker wat aantoonbaar werkt',
    description:
      'Meet het effect van een ingreep en leg de nieuwe afspraken vast zodra die ingreep werkt. Geef een eigenaar het mandaat om terugval te signaleren en tijdig bij te sturen.',
  },
];

export const NBB_INVESTMENTS: NbbInvestmentRow[] = [
  { year: '2025', value: 2.3, valueText: '2,3%' },
  { year: '2026 (raming)', value: 3.1, valueText: '3,1%', highlight: true },
  { year: '2027 (raming)', value: 2.5, valueText: '2,5%' },
  { year: '2028 (raming)', value: 2.6, valueText: '2,6%' },
];
