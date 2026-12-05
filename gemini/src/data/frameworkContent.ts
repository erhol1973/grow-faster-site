export interface FrameworkStage {
  id: string;
  step: string;
  title: string;
  summary: string;
  focus: string;
  output: string;
}

export interface GovernanceRole {
  index: string;
  role: string;
  responsibility: string;
}

export interface ContextScenario {
  id: 'trage-beslissingen' | 'concurrerende-projecten';
  label: string;
  headline: string;
  description: string;
  whatWeInspect: string;
}

export const GOVERNANCE_ROLES: GovernanceRole[] = [
  {
    index: '01',
    role: 'Directie',
    responsibility: 'Kiest het doel en beslist over ingreep en vervolg.',
  },
  {
    index: '02',
    role: 'Grow Faster',
    responsibility: 'Onderzoekt de oorzaak en meet het effect.',
  },
  {
    index: '03',
    role: 'Betrokken teams',
    responsibility: 'Duiden de praktijk en voeren de proef uit.',
  },
];

export const FRAMEWORK_STAGES: FrameworkStage[] = [
  {
    id: 'doel-scope',
    step: '01',
    title: 'Doel en scope',
    summary: 'Leg het doel, de waardestroom, de nulmeting en de eigenaar vast.',
    focus: 'Eenduidige afbakening rond één bedreigd bedrijfsresultaat voordat we data opvragen.',
    output: 'Vastgelegde doelwaarde, nulmeting en één aanspreekbare directie-eigenaar.',
  },
  {
    id: 'twee-sporen',
    step: '02',
    title: 'Diagnose in twee sporen',
    summary: 'Combineer data & process mining met strategie & governance in parallel.',
    focus: 'We meten zowel waar werk blijft liggen als welke prioriteiten en mandaten dat veroorzaken.',
    output: 'Objectieve wachttijdkaart naast een inventaris van beslisrechten en KPI-conflicten.',
  },
  {
    id: 'triangulatie',
    step: '03',
    title: 'Triangulatie',
    summary: 'Leg de bevindingen samen en toets de verklaring.',
    focus: 'Dossierbewijs en teamervaringen worden naast elkaar gelegd om schijnoorzaken uit te sluiten.',
    output: 'Gedeelde, feitelijk onderbouwde verklaring voor de opgelopen achterstand.',
  },
  {
    id: 'kies-ingreep',
    step: '04',
    title: 'Kies één ingreep',
    summary: 'De directie weegt verwachte waarde, kosten en risico af.',
    focus: 'Geen brede reorganisatie, maar één gerichte wijziging in prioriteit, mandaat of overdracht.',
    output: 'Afgebakend proefontwerp met vooraf bepaalde spelregels en streefnorm.',
  },
  {
    id: 'proef-besluit',
    step: '05',
    title: 'Pilot meten & beslissen',
    summary: 'Vergelijk met de nulmeting en bekijk het effect op andere teams.',
    focus: 'Zowel het hoofddoel als mogelijke neveneffecten elders in de keten worden gemeten.',
    output: 'Onderbouwd directiebesluit: opschalen, bijsturen (terug naar diagnose) of stoppen.',
  },
];

export const CONTEXT_SCENARIOS: ContextScenario[] = [
  {
    id: 'trage-beslissingen',
    label: 'Trage klantbeslissingen',
    headline: 'Wie mag binnen afgesproken grenzen zelf beslissen?',
    description:
      'We beginnen bij het strategische doel, de verwachtingen van uw klanten en de manier waarop werk en beslissingen vandaag tussen teams zijn verdeeld.',
    whatWeInspect:
      'Bij trage klantbeslissingen bekijken we wie uitzonderingen beoordeelt, waar offertes of dossiers wachten op goedkeuring en binnen welke marges een team zelf mag beslissen.',
  },
  {
    id: 'concurrerende-projecten',
    label: 'Concurrerende projecten',
    headline: 'Welke prioriteiten vragen dezelfde schaarse specialisten?',
    description:
      'De oorzaak bepaalt welke ingreep we onderzoeken. Zo bepalen we waar we moeten kijken en wie de dagelijkse praktijk kan toelichten.',
    whatWeInspect:
      'Bij concurrerende projecten onderzoeken we welke initiatieven op dezelfde schaarse mensen of middelen rekenen en welke afspraken ontbreken wanneer planningen botsen.',
  },
];

export const EUROSTAT_AI_ADOPTION = [
  { label: 'Klein (10–49 werknemers)', valueText: '28,8%', value: 28.8 },
  { label: 'Middelgroot (50–249 werknemers)', valueText: '54,5%', value: 54.5 },
  { label: 'Groot (250 of meer werknemers)', valueText: '76,4%', value: 76.4, highlight: true },
];
