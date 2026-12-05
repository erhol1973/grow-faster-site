export interface MandateRoleItem {
  index: string;
  role: string;
  responsibility: string;
}

export interface TrialScenario {
  id: 'nulmeting' | 'proefdoel' | 'grens-overschreden';
  label: string;
  timelyCount: number;
  timelyLabel: string;
  reopeningsCount: number;
  reopeningsLabel: string;
  statusTag: string;
  verdictTitle: string;
  verdictDetail: string;
}

export interface DecisionOutcome {
  id: 'opschalen' | 'bijsturen' | 'stoppen';
  title: string;
  criterion: string;
  description: string;
  actionNote: string;
}

export interface ProductivityRow {
  label: string;
  cumulativeValue: number;
  cumulativeText: string;
  annualAverage: string;
  highlight?: boolean;
}

export const ERP_METRICS = [
  { label: 'Cycle time', detail: 'Doorlooptijd van opdracht tot oplevering per productonderdeel' },
  { label: 'Lead time', detail: 'Totale wachttijd van aanvraag door de business tot ingebruikname' },
  { label: 'Throughput', detail: 'Aantal afgewerkte productverbeteringen per vaste cyclus' },
  { label: 'Waarde vs. raming', detail: 'Geraamde tegenover effectief gerealiseerde bedrijfswaarde' },
];

export const MANDATE_ROLES: MandateRoleItem[] = [
  {
    index: '01',
    role: 'De sponsor',
    responsibility:
      'Bepaalt vooraf het gewenste bedrijfsresultaat en legt de harde grenzen van de proef vast.',
  },
  {
    index: '02',
    role: 'De proceseigenaar',
    responsibility:
      'Krijgt het mandaat om de afgesproken werkwijze te wijzigen en grijpt direct in bij ongewenste neveneffecten.',
  },
  {
    index: '03',
    role: 'Het proefteam',
    responsibility:
      'Voert de gewijzigde aanpak afgebakend uit, registreert alle uitzonderingen en controleert brondossiers.',
  },
  {
    index: '04',
    role: 'Het herbeslismoment',
    responsibility:
      'Vóór de start legt de directie vast op welke datum en op basis van welke objectieve metingen zij opnieuw beslist.',
  },
];

export const TRIAL_SCENARIOS: TrialScenario[] = [
  {
    id: 'nulmeting',
    label: 'Nulmeting (huidige werkwijze)',
    timelyCount: 60,
    timelyLabel: '60 / 100 dossiers binnen 5 werkdagen',
    reopeningsCount: 2,
    reopeningsLabel: 'Bestaande dubbele controle actief',
    statusTag: 'Referentiebasis',
    verdictTitle: 'Vertrekpunt vóór wijziging',
    verdictDetail:
      'Bij de nulmeting rondde de dienstverlener 60 van 100 vergelijkbare klantendossiers tijdig binnen vijf werkdagen af. Een controleteam blijft tijdens de proef volgens deze bestaande werkwijze werken.',
  },
  {
    id: 'proefdoel',
    label: 'Proefdoel gehaald',
    timelyCount: 75,
    timelyLabel: '≥ 75 / 100 dossiers binnen 5 werkdagen',
    reopeningsCount: 3,
    reopeningsLabel: '≤ 3 heropeningen per 100 binnen 14 dagen',
    statusTag: 'Voorlopig geslaagd · Opschalen',
    verdictTitle: 'Snelheid én kwaliteit binnen afgesproken grens',
    verdictDetail:
      'Eén team rondt gedurende vier weken standaarddossiers rechtstreeks af terwijl de tweede controle geldt voor uitzonderingen. Na 14 dagen wordt ook het herstelwerk meegeteld bij een vergelijkbare dossiermix.',
  },
  {
    id: 'grens-overschreden',
    label: 'Kwaliteitsgrens overschreden',
    timelyCount: 78,
    timelyLabel: '78 / 100 dossiers binnen 5 werkdagen',
    reopeningsCount: 5,
    reopeningsLabel: '5 heropeningen per 100 (limiet was 3)',
    statusTag: 'Actie vereist · Bijsturen',
    verdictTitle: 'Sneller gewerkt, maar te veel herstelwerk',
    verdictDetail:
      'Met 78 tijdige dossiers verbeterde de snelheid, maar vijf heropeningen overschrijden de kwaliteitsgrens. De directie beperkt het mandaat tot een scherper afgebakende dossiergroep en herhaalt de proef.',
  },
];

export const DECISION_OUTCOMES: DecisionOutcome[] = [
  {
    id: 'opschalen',
    title: 'Opschalen',
    criterion: 'Doel én kwaliteitsgrens behaald',
    description:
      'Zijn doel en kwaliteitsgrens gehaald en houdt het effect stand bij vergelijkbare dossiers? Breid uit naar één volgend team en meet opnieuw.',
    actionNote: 'Uitbreiden naar volgend team onder identieke meting',
  },
  {
    id: 'bijsturen',
    title: 'Bijsturen',
    criterion: '78 tijdig · 5 heropeningen (grens overschreden)',
    description:
      'Bij 78 tijdige dossiers en vijf heropeningen is de snelheid verbeterd, maar de kwaliteitsgrens overschreden. Beperk het mandaat tot een beter afgebakende groep dossiers en herhaal de proef.',
    actionNote: 'Scope vernauwen en gecontroleerde proef herhalen',
  },
  {
    id: 'stoppen',
    title: 'Stoppen',
    criterion: 'Klantimpact of herhaalde grensoverschrijding',
    description:
      'Keer terug naar de eerdere controle als de wijziging klanten schaadt of een aangepaste proef opnieuw buiten de grenzen valt. Leg vast welke aanname niet standhield.',
    actionNote: 'Terug naar eerdere controle · Aanname documenteren',
  },
];

export const VIVES_PRODUCTIVITY_METRICS: ProductivityRow[] = [
  {
    label: 'Arbeidsproductiviteit (2000–2022)',
    cumulativeValue: 18,
    cumulativeText: '+18%',
    annualAverage: 'gemiddeld 0,8% per jaar',
    highlight: true,
  },
  {
    label: 'Totale factorproductiviteit (2000–2022)',
    cumulativeValue: 8,
    cumulativeText: '+8%',
    annualAverage: 'gemiddeld 0,4% per jaar',
  },
];

export const SIMULATION_PILLARS = [
  {
    step: '01',
    title: 'Simulatie vóór de proef',
    text: 'Verken vooraf wat er gebeurt wanneer meer uitzonderingen tegelijk bij één beoordelaar terechtkomen.',
  },
  {
    step: '02',
    title: 'AI-groepering met broncontrole',
    text: 'Een AI-assistent groepeert afwijkende dossiers tijdens de proef voor gericht onderzoek. Het team controleert altijd zelf de bronnen.',
  },
  {
    step: '03',
    title: 'Bestuurlijk eigenaarschap',
    text: 'De proceseigenaar beoordeelt de uitkomsten en de sponsor beslist of uitbreiding naar andere teams verantwoord is.',
  },
];
