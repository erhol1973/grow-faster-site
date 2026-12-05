export interface DepartmentLens {
  id: 'verkoop' | 'finance' | 'operations';
  label: string;
  kpi: string;
  reality: string;
  friction: string;
}

export interface DecisionStep {
  step: string;
  title: string;
  summary: string;
  owner: string;
  boardQuestion: string;
  deliverable: string;
}

export interface TechniqueItem {
  id: string;
  index: string;
  title: string;
  lead: string;
  description: string;
  executiveQuestion: string;
  outcome: string;
  linkLabel?: string;
  href?: string;
}

export const DEPARTMENT_LENSES: DepartmentLens[] = [
  {
    id: 'verkoop',
    label: 'Verkoop',
    kpi: 'Responstijd < 4 uur',
    reality: 'Dient de offerte snel in bij Finance voor een afwijkende levertermijn.',
    friction: 'Mag geen uitzondering op prijs en levertermijn tegelijk bevestigen.',
  },
  {
    id: 'finance',
    label: 'Finance',
    kpi: 'Margebewaking ≥ 24%',
    reality: 'Controleert de afwijking en vraagt extra onderbouwing bij uitzonderingen.',
    friction: 'Mist operationeel zicht op de werkelijke doorlooptijd van deze aanvraag.',
  },
  {
    id: 'operations',
    label: 'Operations',
    kpi: 'Bezettingsgraad > 88%',
    reality: 'Bevestigt de planning pas nadat het financiële mandaat rond is.',
    friction: 'Wacht op een goedgekeurd dossier terwijl de klant nog steeds geen datum heeft.',
  },
];

export const DIAGNOSTIC_LAYERS = [
  {
    label: 'Doel',
    detail: 'Welke antwoordtermijn beloven we de klant en hoe vaak halen we die?',
  },
  {
    label: 'Signalen',
    detail: 'Bij welke aanvragen duurt de overdracht tussen teams het langst?',
  },
  {
    label: 'Bronnen',
    detail: 'Wat blijkt uit offertes, tijdstippen en gesprekken met de dossierbeheerders?',
  },
];

export const DECISION_STEPS: DecisionStep[] = [
  {
    step: '01',
    title: 'Doel bepalen',
    summary: 'Leg het gewenste bedrijfsresultaat, de nulmeting en de verantwoordelijke vast.',
    owner: 'Directieteam & Sponsor',
    boardQuestion: 'Welke klantuitkomst telt werkelijk en welke nulmeting hanteren we?',
    deliverable: 'Eenduidige doeldefinitie met afgebakende nulmeting',
  },
  {
    step: '02',
    title: 'Verklaring toetsen',
    summary:
      'Vergelijk procesgegevens met wat teams ervaren. Onderzoek welke beslissingen het patroon in stand houden.',
    owner: 'Proceseigenaren & Analyse',
    boardQuestion: 'Waar botsen afdelingsdoelen en wie houdt onbewust wachttijd in stand?',
    deliverable: 'Feitelijk bewijs uit tijdstippen, dossiers en teaminterviews',
  },
  {
    step: '03',
    title: 'Ingreep testen',
    summary: 'Verander één prioriteit of beslisregel in een afgebakende proef.',
    owner: 'Operationeel mandaat',
    boardQuestion: 'Welke ene beslisregel passen we tijdelijk aan zonder extra complexiteit?',
    deliverable: 'Afgebakende proef met heldere mandaatgrenzen',
  },
  {
    step: '04',
    title: 'Effect beoordelen',
    summary: 'Vergelijk met de nulmeting en kijk ook naar de gevolgen voor andere teams.',
    owner: 'CEO, COO & CFO',
    boardQuestion: 'Verbetert het resultaat voor de klant zonder neveneffecten op marge of capaciteit?',
    deliverable: 'Onderbouwd directiebesluit: opschalen, bijsturen of stoppen',
  },
];

export const TECHNIQUES: TechniqueItem[] = [
  {
    id: 'process-mining',
    index: '01',
    title: 'Process mining',
    lead: 'Objectief zicht op hoe werk werkelijk door teams en systemen loopt.',
    description:
      'Objectgerichte process mining verbindt dossiers, activiteiten en besluiten. Zo ziet de directie op basis van feitelijke tijdstippen waar wachttijd en herwerk ontstaan.',
    executiveQuestion: 'Waar blijft een dossier liggen tussen verkoop, finance en operatie?',
    outcome: 'Feitelijke reconstructie van doorlooptijden en overdrachtsmomenten.',
    linkLabel: 'Bekijk hoe process mining wachttijden zichtbaar maakt',
    href: '/process-mining/#procesbeeld',
  },
  {
    id: 'systeemdenken',
    index: '02',
    title: 'Systeemdenken en beslismodellen',
    lead: 'Breng botsende KPI’s samen in heldere beslisbevoegdheid.',
    description:
      'Onderzoek welke afdelingsdoelen elkaar tegenwerken. Leg met DMN (Decision Model and Notation) transparant vast wie bij een uitzondering beslist en binnen welke grenzen.',
    executiveQuestion: 'Welke lokale doelstelling ondermijnt onbedoeld het strategische resultaat?',
    outcome: 'Expliciete beslisregels met helder mandaat voor teams.',
  },
  {
    id: 'simulatie',
    index: '03',
    title: 'Simulatie en effectmeting',
    lead: 'Toets het effect van een prioriteitskeuze vóór u breed uitrolt.',
    description:
      'Vergelijk ingrepen vooraf in een simulatie. Toets daarna de gekozen ingreep in een gecontroleerde proef en volg ook de neveneffecten voor andere klanten of afdelingen.',
    executiveQuestion: 'Wat gebeurt er met onze schaarse capaciteit als één initiatief voorrang krijgt?',
    outcome: 'Beheerst veranderingsrisico met meetbare voor- en nameting.',
  },
  {
    id: 'ai-ml',
    index: '04',
    title: 'AI en machine learning',
    lead: 'Gerichte automatisering pas nadat het beslismodel klopt.',
    description:
      'Een assistent ordent dossierbewijs. Machine learning signaleert tijdig risico’s op vertraging. Een AI-agent kan ontbrekende informatie ophalen binnen een vooraf bepaald mandaat.',
    executiveQuestion: 'Waar versterkt AI onze uitvoering zonder de controle te verliezen?',
    outcome: 'Betrouwbare ondersteuning rond gevalideerde beslisregels.',
  },
];
