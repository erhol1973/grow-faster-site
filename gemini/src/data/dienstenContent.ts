export interface ServiceOption {
  id: 'diagnose' | 'processen' | 'operating-model';
  index: string;
  signal: string;
  title: string;
  summary: string;
  deliverableHint: string;
  ctaLabel: string;
  targetHref: string;
}

export interface DiagnosticDeliverable {
  index: string;
  title: string;
  description: string;
}

export interface ErpMetric {
  index: string;
  name: string;
  definition: string;
}

export interface DecisionNoteStage {
  index: string;
  label: string;
  content: string;
}

export const SERVICE_OPTIONS: ServiceOption[] = [
  {
    id: 'diagnose',
    index: '01',
    signal: 'Een strategisch doel blijft achter',
    title: 'Strategische diagnose',
    summary:
      'U krijgt een beslisnota met de onderbouwde bevindingen, de aanbevolen ingreep en de concrete meetcriteria.',
    deliverableHint: 'Ideaal als oorzaken betwist zijn tussen afdelingen.',
    ctaLabel: 'Zo start u een diagnose',
    targetHref: '#diagnose-start',
  },
  {
    id: 'processen',
    index: '02',
    signal: 'Uw klant wacht te lang',
    title: 'Processen verbeteren',
    summary:
      'Onderzoek waar wachttijd en herstelwerk ontstaan. Test één aangepaste overdracht of procesregel in een afgebakende proef.',
    deliverableHint: 'Maakt verborgen doorlooptijden in dossiers feitelijk zichtbaar.',
    ctaLabel: 'Bekijk de voorbeeldbeslisnota',
    targetHref: '#voorbeeldbeslisnota',
  },
  {
    id: 'operating-model',
    index: '03',
    signal: 'Besluiten wachten op mandaat',
    title: 'Operating model verbeteren',
    summary:
      'Stem prioriteiten, eigenaarschap en beslissingsrechten rechtstreeks af op het strategische doel.',
    deliverableHint: 'Brengt productvisie en directe sturing samen.',
    ctaLabel: 'Bekijk de ERP-praktijkcase',
    targetHref: '#erp-praktijkcase',
  },
];

export const DIAGNOSIS_STEPS = [
  {
    step: '01',
    title: 'Breng één achterblijvend doel mee',
    detail:
      'Selecteer één strategische doelstelling die achterblijft en één concrete beslissing waarover uw directie twijfelt.',
  },
  {
    step: '02',
    title: 'Verkennend directiegesprek',
    detail:
      'In een eerste gesprek toetsen we samen wat al vaststaat en of een gerichte diagnose nu de juiste stap is.',
  },
  {
    step: '03',
    title: 'Helder onderzoeksvoorstel',
    detail:
      'Zo ja, dan ontvangt u een voorstel met onderzoeksvraag, vaste prijs, gevraagde teaminzet en opleverdatum. Over een proef beslist u apart.',
  },
];

export const DIAGNOSIS_DELIVERABLES: DiagnosticDeliverable[] = [
  {
    index: '01',
    title: 'Een onderbouwde verklaring',
    description:
      'U krijgt de nulmeting, de verklaring die het best bij de feiten past en de onzekerheden die nog openblijven.',
  },
  {
    index: '02',
    title: 'Een voorstel voor een ingreep',
    description:
      'U ziet welke wijziging mogelijk is, wat ze vraagt van de organisatie en welke gevolgen uw directie moet afwegen.',
  },
  {
    index: '03',
    title: 'Afspraken voor een afgebakende proef',
    description:
      'U weet vooraf wie de proef uitvoert, welke indicatoren we meten en wanneer uw directie over het vervolg beslist.',
  },
];

export const DECISION_NOTE_STAGES: DecisionNoteStage[] = [
  {
    index: '01',
    label: 'Bevinding',
    content:
      'De onderzochte dossiers wijzen op wachttijd tussen planning en verkoop. De beschikbare capaciteit verandert intussen.',
  },
  {
    index: '02',
    label: 'Proefvoorstel',
    content:
      'Laat de planner twee weken lang leverdata rechtstreeks bevestigen binnen de beschikbare capaciteit. Volg de tijd tot bevestiging én het aantal gemiste leverbeloften.',
  },
  {
    index: '03',
    label: 'Beslismoment',
    content:
      'Na twee weken beslist de directie op basis van de meetwaarden of ze de afspraak uitbreidt, bijstuurt of stopt.',
  },
];

export const ERP_CASE_METRICS: ErpMetric[] = [
  {
    index: '01',
    name: 'Cycle time',
    definition: 'Tijd vanaf de start van het werk tot de afronding.',
  },
  {
    index: '02',
    name: 'Lead time',
    definition: 'Tijd vanaf de aanvraag tot de uiteindelijke oplevering.',
  },
  {
    index: '03',
    name: 'Throughput',
    definition: 'Hoeveel werkitems per periode succesvol werden afgerond.',
  },
  {
    index: '04',
    name: 'Bedrijfswaarde',
    definition: 'Vergelijking van de vooraf geraamde en de werkelijk gerealiseerde waarde.',
  },
];
