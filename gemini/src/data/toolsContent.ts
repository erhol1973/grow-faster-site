export type LevelValue = 1 | 2 | 3;

export interface CompassGoalInput {
  id: string;
  name: string;
  impact: LevelValue;
  delay: LevelValue;
}

export interface BottleneckTrialOption {
  id: '0' | '1' | '2' | '3';
  label: string;
  steps: string[];
}

export const LEVEL_LABELS: Record<LevelValue, string> = {
  1: 'Beperkt',
  2: 'Gemiddeld',
  3: 'Groot',
};

export const SAMPLE_GOALS: CompassGoalInput[] = [
  {
    id: 'goal-sample-1',
    name: 'Offertes binnen twee werkdagen bezorgen',
    impact: 3,
    delay: 3,
  },
  {
    id: 'goal-sample-2',
    name: 'ERP-rapportage voor maandafsluiting stabiliseren',
    impact: 3,
    delay: 2,
  },
  {
    id: 'goal-sample-3',
    name: 'Tijdige levering over verkoop en planning verhogen',
    impact: 2,
    delay: 3,
  },
];

export const BOTTLENECK_TRIALS: BottleneckTrialOption[] = [
  {
    id: '0',
    label: 'Te veel initiatieven vragen dezelfde mensen',
    steps: [
      'Breng in kaart welke initiatieven deze week dezelfde specialist nodig hebben. Noteer de wachttijd voor uw doel.',
      'Kies met de opdrachtgever één taak die twee weken voorrang krijgt. Spreek af welk ander werk mag wachten.',
      'Vergelijk de wachttijd en de voortgang na twee weken. Controleer wat de uitgestelde taak heeft gekost.',
    ],
  },
  {
    id: '1',
    label: 'Beslissingen blijven liggen',
    steps: [
      'Bekijk vijf recente dossiers en noteer hoe lang elke beslissing op goedkeuring wachtte.',
      'Geef één eigenaar voor twee weken het mandaat om een afgebakend type dossier af te handelen.',
      'Vergelijk wachttijd en aantal correcties met de vijf eerdere dossiers. Beslis of het mandaat kan blijven.',
    ],
  },
  {
    id: '2',
    label: 'Werk stokt tussen afdelingen',
    steps: [
      'Volg vijf dossiers over één overdracht en meet de tijd tussen klaarzetten en oppakken.',
      'Laat beide teams één acceptatiecriterium en één vast overdrachtsmoment testen.',
      'Vergelijk de wachttijd en het aantal teruggestuurde dossiers na twee weken.',
    ],
  },
  {
    id: '3',
    label: 'We weten nog niet waar het vastloopt',
    steps: [
      'Kies een meetbare uitkomst en noteer de huidige waarde en uw streefwaarde.',
      'Volg met de betrokken teams drie concrete dossiers. Noteer waar werk wacht, terugkeert of opnieuw moet.',
      'Bespreek het terugkerende patroon en kies één vermoedelijke oorzaak om als volgende proef te toetsen.',
    ],
  },
];

export const COMPASS_USAGE_PRINCIPLES = [
  {
    step: '01',
    title: 'Vergelijk maximaal drie doelen',
    description:
      'Meer dan drie prioriteiten tegelijk leidt vrijwel altijd tot verborgen belasting op dezelfde specialisten. Het kompas dwingt een scherpe vergelijking af tussen bedrijfsimpact en achterstand op plan.',
  },
  {
    step: '02',
    title: 'Koppel het doel aan wat uw team merkt',
    description:
      'Een score alleen verandert niets op de werkvloer. Selecteer welk patroon zichtbaar is — dubbele bezetting, uitgestelde beslissingen of stroeve overdrachten — om de juiste interventie te kiezen.',
  },
  {
    step: '03',
    title: 'Test twee weken vóór brede uitrol',
    description:
      'Elke uitkomst levert direct drie concrete stappen voor een afgebakende proef van twee weken, inclusief nulmeting en controle op neveneffecten.',
  },
];
