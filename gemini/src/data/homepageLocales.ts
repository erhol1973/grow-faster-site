import { TECHNIQUES, type TechniqueItem } from './homepageContent';

export type HomeLocale = 'nl' | 'fr' | 'en';

export interface HomeCopy {
  home: string;
  nav: [string, string][];
  intake: string;
  hero: { kicker: string; title: string; lead: string; action: string; photoAlt: string; pause: string };
  pillars: [string, string][];
  questions: { kicker: string; title: string; text: string };
  approach: { kicker: string; title: string; text: string; photoAlt: string };
  stories: {
    caseAlt: string; caseKicker: string; caseTitle: string; caseText: string; caseLinks: [string, string][];
    readLabel: string; readLinks: [string, string][];
    aboutKicker: string; aboutTitle: string; aboutText: string; aboutPairs: [string, string][]; aboutAlt: string;
  };
  techniques: { kicker: string; title: string; technique: string; question: string; result: string };
  contact: {
    kicker: string; title: string; text: string; mailPrompt: string; audience: string; card: string; form: string;
    links: [string, string][];
  };
  footer: { label: string; extra: [string, string][] };
  methods: TechniqueItem[];
}

const nl: HomeCopy = {
  home: '/',
  nav: [['/', 'Home'], ['/uitdagingen/', 'Uitdagingen'], ['/diensten/', 'Diensten'], ['/framework/', 'Werkwijze'],
    ['/uitvoering-resultaat/', 'Resultaten'], ['/inzichten/', 'Inzichten'], ['/tools/', 'Tools']],
  intake: '/contact/#strategy-request',
  hero: {
    kicker: 'Strategy Execution Intelligence · België',
    title: 'Waarom blijft uw strategisch doel buiten bereik?',
    lead: 'Met uw directieteam volgen we één strategisch doel tot op de werkvloer. Ontdek waar afdelingsprioriteiten botsen, toets één gerichte ingreep en maak het effect meetbaar voor klant én resultaat.',
    action: 'Bespreek uw doelstelling',
    photoAlt: 'Directieleden overleggen aan een vergadertafel: ze leggen met hun handen uit, luisteren en maken notities.',
    pause: 'Beweging pauzeren',
  },
  pillars: [
    ['Enterprise Coherentie', 'Breng afdelingsdoelen op één lijn zodat teams elkaar versterken in plaats van afremmen.'],
    ['Procesanalyse & Process Mining', 'Maak wachttijden, herwerk en overdracht tussen systemen feitelijk zichtbaar.'],
    ['Beslismodellen & Gerichte AI', 'Leg uitzonderingsmandaten vast en schakel AI-ondersteuning in binnen duidelijke grenzen.'],
  ],
  questions: { kicker: 'De verborgen frictie', title: 'Elke afdeling haalt haar doel. Waarom wacht uw klant dan langer?', text: 'Een klant vraagt een offerte met een afwijkende levertermijn. Verkoop antwoordt snel, Finance bewaakt de marge en Operations bevestigt de planning. Elke afdeling haalt haar doel, en toch wacht de klant dagen op een toezegging. Vaak mag niemand tegelijk over prijs en levertermijn beslissen. Wij maken zichtbaar waar die wachttijd ontstaat en wie de klant sneller uitsluitsel kan geven.' },
  approach: { kicker: 'Onze aanpak', title: 'Van strategisch doel naar onderbouwd besluit', text: 'We vertrekken van één strategisch doel, bijvoorbeeld een offerte voor elke klant binnen twee dagen. Samen spreken we af hoe u het effect meet en wie uitzonderingen mag goedkeuren. Na een korte proef beslist de directie op basis van feiten: opschalen, bijsturen of stoppen.', photoAlt: 'Een man en een vrouw van het directieteam bespreken aan de vergadertafel een overzicht met cijfers; zij wijst een resultaat aan, hij maakt notities.' },
  stories: {
    caseAlt: 'Twee directieleden bekijken op een laptop de toewijzing van schaarse specialistencapaciteit.',
    caseKicker: 'Praktijkvoorbeeld',
    caseTitle: 'Welk initiatief krijgt de schaarse capaciteit?',
    caseText: 'Fictief voorbeeld. Drie programma’s rekenen op dezelfde specialisten. Elk programma ligt volgens de eigen planning op koers, maar de gezamenlijke mijlpaal schuift op. De directie test wat er verandert als één initiatief voorrang krijgt en meet vooraf de impact op de overige lopende projecten.',
    caseLinks: [['#approach', 'Bekijk hoe de directie dit toetst →'], ['#contact', 'Bespreek een gelijkaardig vraagstuk']],
    readLabel: 'Verder lezen',
    readLinks: [['/blog/', 'Zes directievraagstukken'], ['/executive-journal/', 'Lees de huidige editie']],
    aboutKicker: 'Over Grow Faster',
    aboutTitle: 'Hoe wij met directieteams werken',
    aboutText: 'Grow Faster brengt directie en betrokken teams samen rond één strategisch doel. Zonder dikke rapporten of vrijblijvende workshops onderzoeken we feitelijk welke keuzes de uitvoering bepalen en volgen we samen het effect van elke ingreep.',
    aboutPairs: [
      ['Geen theoretische blauwdrukken', 'We starten vanuit uw eigen dossiers, tijdstippen en concrete directiebesluiten.'],
      ['Meetbare doorwerking', 'Elke proef heeft vooraf een nulmeting, eigenaar en helder evaluatiemoment.'],
    ],
    aboutAlt: 'Een strategisch adviseur en operationeel directeur overleggen in een Brusselse kantoorruimte.',
  },
  techniques: { kicker: 'Instrumentarium', title: 'Welke techniek beantwoordt uw vraag?', technique: 'Techniek', question: 'Directievraag', result: 'Concreet resultaat' },
  contact: {
    kicker: 'Eerste directiegesprek',
    title: 'Welk doel schuift op, ondanks alle inspanningen?',
    text: 'Breng één doelstelling mee die achterblijft en één beslissing waarover uw directieteam twijfelt. In een vertrouwelijk gesprek bekijken we wat u al weet, welke verklaring nog onzeker is en of een SEI-diagnose u helpt om te kiezen.',
    mailPrompt: 'Liever rechtstreeks mailen?',
    audience: 'Discreet kennismakingsgesprek voor CEO, COO, CFO en directieteams · België',
    card: 'Vermeld het resultaat dat achterblijft en de beslissing die voorligt.',
    form: 'Open het contactformulier',
    links: [['/diensten/#diagnose-start', 'Diagnose uitgelegd'], ['/contact/#gegevens', 'Hoe we uw gegevens gebruiken']],
  },
  footer: {
    label: 'Voetnavigatie website',
    extra: [['/executive-journal/', 'Executive Journal'], ['/tools/prioriteitenkompas/', 'Prioriteitenkompas'], ['/contact/', 'Contact'], ['/contact/#gegevens', 'Privacy bij contact']],
  },
  methods: TECHNIQUES,
};

const fr: HomeCopy = {
  home: '/fr/',
  nav: [['/fr/', 'Accueil'], ['/fr/defis/', 'Défis'], ['/fr/services/', 'Services'], ['/fr/framework/', 'Démarche'],
    ['/fr/uitvoering-resultaat/', 'Résultats'], ['/fr/perspectives/', 'Perspectives'], ['/fr/outils/', 'Outils']],
  intake: '/fr/contact/#strategy-request',
  hero: {
    kicker: 'Strategy Execution Intelligence · Belgique',
    title: 'Pourquoi votre objectif stratégique reste-t-il hors de portée ?',
    lead: 'Avec votre comité de direction, nous suivons un objectif stratégique jusque sur le terrain. Repérez où les priorités des services se heurtent, testez une action ciblée et mesurez son effet pour le client comme pour le résultat.',
    action: 'Parlons de votre objectif',
    photoAlt: 'Des membres de la direction échangent autour d’une table de réunion : ils expliquent avec les mains, écoutent et prennent des notes.',
    pause: 'Mettre le mouvement en pause',
  },
  pillars: [
    ['Cohérence de l’entreprise', 'Alignez les objectifs des services pour que les équipes se renforcent au lieu de se freiner.'],
    ['Analyse des processus & process mining', 'Rendez visibles, faits à l’appui, les temps d’attente, les reprises et les transferts entre systèmes.'],
    ['Modèles de décision & IA ciblée', 'Définissez qui peut décider en cas d’exception et faites intervenir l’IA dans des limites claires.'],
  ],
  questions: { kicker: 'La friction cachée', title: 'Chaque service atteint son objectif. Pourquoi le client attend-il plus longtemps ?', text: 'Un client demande une offre avec un délai de livraison inhabituel. Les commerciaux répondent vite, la finance veille à la marge et les opérations confirment le planning. Chaque service atteint son objectif, et pourtant le client attend plusieurs jours un engagement. Souvent, personne ne peut trancher à la fois sur le prix et sur le délai. Nous montrons où naît cette attente et qui peut répondre plus vite au client.' },
  approach: { kicker: 'Notre approche', title: 'De l’objectif stratégique à une décision étayée', text: 'Nous partons d’un seul objectif stratégique, par exemple une offre pour chaque client en deux jours. Ensemble, nous convenons de la manière de mesurer l’effet et de qui peut approuver les exceptions. Après un court essai, la direction décide sur la base de faits : étendre, ajuster ou arrêter.', photoAlt: 'Un homme et une femme de la direction examinent un tableau de chiffres à la table de réunion ; elle montre un résultat, il prend des notes.' },
  stories: {
    caseAlt: 'Deux membres de la direction examinent sur un ordinateur portable l’affectation d’une capacité spécialisée limitée.',
    caseKicker: 'Cas illustratif',
    caseTitle: 'Quelle initiative bénéficie de la capacité limitée ?',
    caseText: 'Exemple fictif. Trois programmes comptent sur les mêmes spécialistes. Chaque programme respecte son propre calendrier, mais l’échéance commune recule. La direction teste ce qui change lorsqu’une seule initiative devient prioritaire et mesure d’abord l’impact sur les autres projets en cours.',
    caseLinks: [['#approach', 'Voir comment la direction le vérifie →'], ['#contact', 'Parler d’une question similaire']],
    readLabel: 'Pour aller plus loin',
    readLinks: [['/fr/blog/', 'Six défis pour la direction'], ['/fr/executive-journal/', 'Lire l’édition en cours']],
    aboutKicker: 'À propos de Grow Faster',
    aboutTitle: 'Notre manière de travailler avec les directions',
    aboutText: 'Grow Faster réunit la direction et les équipes concernées autour d’un objectif stratégique. Sans rapports volumineux ni ateliers sans suite, nous examinons, faits à l’appui, les choix qui déterminent l’exécution et suivons ensemble l’effet de chaque action.',
    aboutPairs: [
      ['Pas de modèles théoriques', 'Nous partons de vos propres dossiers, de vos dates et de décisions concrètes de la direction.'],
      ['Des effets mesurables', 'Chaque essai prévoit au départ une mesure de référence, un responsable et un moment d’évaluation clair.'],
    ],
    aboutAlt: 'Un conseiller stratégique et un directeur des opérations échangent dans un bureau bruxellois.',
  },
  techniques: { kicker: 'Nos méthodes', title: 'Quelle méthode pour quelle question ?', technique: 'Méthode', question: 'Question de la direction', result: 'Résultat concret' },
  contact: {
    kicker: 'Premier échange avec la direction',
    title: 'Quel objectif tarde à se concrétiser malgré vos efforts ?',
    text: 'Pour un premier échange, choisissez un objectif qui tarde à se concrétiser et une décision sur laquelle votre direction hésite. Lors d’un entretien confidentiel, nous examinerons ensemble ce que vous savez déjà, les explications à vérifier et l’intérêt d’un diagnostic SEI pour éclairer votre choix.',
    mailPrompt: 'Vous préférez écrire directement ?',
    audience: 'Premier entretien discret pour CEO, COO, CFO et comités de direction · Belgique',
    card: 'Indiquez le résultat qui tarde et la décision à prendre.',
    form: 'Ouvrir le formulaire de contact',
    links: [['/fr/services/#diagnose-start', 'Le diagnostic expliqué']],
  },
  footer: {
    label: 'Navigation de pied de page',
    extra: [['/fr/executive-journal/', 'Executive Journal'], ['/fr/outils/boussole-des-priorites/', 'Boussole des priorités'], ['/fr/contact/', 'Contact']],
  },
  methods: [
    { id: 'process-mining', index: '01', title: 'Process mining', lead: 'Une vue objective du parcours réel du travail entre équipes et systèmes.', description: 'Le process mining orienté objets relie dossiers, activités et décisions. La direction voit ainsi, à partir des dates réelles, où naissent l’attente et les reprises.', executiveQuestion: 'Où un dossier reste-t-il bloqué entre ventes, finance et opérations ?', outcome: 'Une reconstitution factuelle des délais et des transferts.', linkLabel: 'Découvrez comment le process mining repère les temps d’attente', href: '/fr/process-mining/#procesbeeld' },
    { id: 'systeemdenken', index: '02', title: 'Pensée systémique et modèles de décision', lead: 'Transformez des KPI contradictoires en compétences de décision claires.', description: 'Examinez quels objectifs de service se contredisent. Formalisez avec DMN (Decision Model and Notation) qui décide en cas d’exception et dans quelles limites.', executiveQuestion: 'Quel objectif local compromet sans le vouloir le résultat stratégique ?', outcome: 'Des règles de décision explicites et un mandat clair pour les équipes.' },
    { id: 'simulatie', index: '03', title: 'Simulation et mesure des effets', lead: 'Testez l’effet d’un choix de priorité avant de le généraliser.', description: 'Comparez les interventions au préalable par simulation. Testez ensuite l’action retenue dans un essai contrôlé et suivez aussi les effets sur les autres clients ou services.', executiveQuestion: 'Qu’advient-il de notre capacité limitée si une seule initiative devient prioritaire ?', outcome: 'Un risque de changement maîtrisé, avec une mesure avant et après.' },
    { id: 'ai-ml', index: '04', title: 'IA et apprentissage automatique', lead: 'Une automatisation ciblée, une fois le modèle de décision validé.', description: 'Un assistant rassemble les éléments du dossier. L’apprentissage automatique signale à temps les risques de retard. Un agent IA peut rechercher les informations manquantes dans les limites d’un mandat défini.', executiveQuestion: 'Où l’IA renforce-t-elle notre exécution sans que nous perdions le contrôle ?', outcome: 'Un appui fiable, fondé sur des règles de décision validées.' },
  ],
};

const en: HomeCopy = {
  home: '/en/',
  nav: [['/en/', 'Home'], ['/en/challenges/', 'Challenges'], ['/en/services/', 'Services'], ['/en/framework/', 'How we work'],
    ['/en/uitvoering-resultaat/', 'Results'], ['/en/perspectives/', 'Perspectives'], ['/en/tools/', 'Tools']],
  intake: '/en/contact/#strategy-request',
  hero: {
    kicker: 'Strategy Execution Intelligence · Belgium',
    title: 'Why does your strategic goal remain out of reach?',
    lead: 'With your leadership team, we follow one strategic goal all the way to the front line. See where departmental priorities clash, test one targeted change and make its effect measurable for both the customer and the bottom line.',
    action: 'Discuss your objective',
    photoAlt: 'Senior leaders confer at a meeting table: they explain with their hands, listen and take notes.',
    pause: 'Pause motion',
  },
  pillars: [
    ['Enterprise coherence', 'Align departmental goals so that teams reinforce rather than hold back one another.'],
    ['Process analysis & process mining', 'Make waiting times, rework and hand-offs between systems visible from the facts.'],
    ['Decision models & targeted AI', 'Set out who may decide on exceptions and bring in AI support within clear limits.'],
  ],
  questions: { kicker: 'The hidden friction', title: 'Every department meets its target. Why does the customer wait longer?', text: 'A customer asks for a quote with a non-standard delivery date. Sales responds promptly, Finance checks the margin and Operations confirms the schedule. Every department meets its target, yet the customer waits days for a firm answer. Often nobody has the authority to agree both the price and the delivery date. We show where the wait builds up and who can give the customer an answer sooner.' },
  approach: { kicker: 'Our approach', title: 'From strategic goal to a well-founded decision', text: 'We start from one strategic goal, for example a quote for every customer within two days. Together we agree how you measure the effect and who may approve exceptions. After a short pilot, leadership decides on the facts: scale, adjust or stop.', photoAlt: 'A man and a woman from the leadership team review a chart of figures at the meeting table; she points to a result while he takes notes.' },
  stories: {
    caseAlt: 'Two senior leaders review on a laptop how scarce specialist capacity is allocated.',
    caseKicker: 'Worked example',
    caseTitle: 'Which initiative should get your scarce capacity?',
    caseText: 'Illustrative example. Three programmes rely on the same specialists. Each programme is on track against its own plan, yet the shared milestone slips. The leadership team tests what changes when one initiative takes priority and measures the impact on the other running projects in advance.',
    caseLinks: [['#approach', 'See how leadership tests this →'], ['#contact', 'Discuss a similar question']],
    readLabel: 'Further reading',
    readLinks: [['/en/blog/', 'Six leadership challenges'], ['/en/executive-journal/', 'Read the current issue']],
    aboutKicker: 'About Grow Faster',
    aboutTitle: 'How we work with leadership teams',
    aboutText: 'Grow Faster brings leaders and the teams involved together around one strategic goal. Without thick reports or open-ended workshops, we examine from the facts which choices shape execution and track the effect of every intervention together.',
    aboutPairs: [
      ['No theoretical blueprints', 'We start from your own case records, timestamps and real leadership decisions.'],
      ['Measurable impact', 'Every pilot has a baseline, an owner and a clear review point agreed in advance.'],
    ],
    aboutAlt: 'A strategy adviser and an operations director confer in a Brussels office.',
  },
  techniques: { kicker: 'Toolkit', title: 'Which method answers your question?', technique: 'Method', question: 'Leadership question', result: 'Concrete result' },
  contact: {
    kicker: 'First leadership conversation',
    title: 'Which objective keeps slipping despite your team’s efforts?',
    text: 'Bring one objective that is falling behind and one decision your leadership team is weighing up. In a confidential conversation, we look at what you already know, which explanations still need testing and whether an SEI diagnosis would help you decide.',
    mailPrompt: 'Prefer to email directly?',
    audience: 'Discreet introductory conversation for CEOs, COOs, CFOs and leadership teams · Belgium',
    card: 'Mention the result that is falling behind and the decision you face.',
    form: 'Open the contact form',
    links: [['/en/services/#diagnose-start', 'The diagnosis explained']],
  },
  footer: {
    label: 'Footer navigation',
    extra: [['/en/executive-journal/', 'Executive Journal'], ['/en/tools/priority-compass/', 'Priority compass'], ['/en/contact/', 'Contact']],
  },
  methods: [
    { id: 'process-mining', index: '01', title: 'Process mining', lead: 'An objective view of how work really flows across teams and systems.', description: 'Object-centric process mining connects cases, activities and decisions. Leadership can then see from actual timestamps where waiting and rework arise.', executiveQuestion: 'Where does a case stall between Sales, Finance and Operations?', outcome: 'A factual reconstruction of lead times and hand-offs.', linkLabel: 'See how process mining reveals where customers wait', href: '/en/process-mining/#procesbeeld' },
    { id: 'systeemdenken', index: '02', title: 'Systems thinking and decision models', lead: 'Turn conflicting KPIs into clear decision rights.', description: 'Identify which departmental goals work against each other. Use DMN (Decision Model and Notation) to set out transparently who decides on an exception, and within which limits.', executiveQuestion: 'Which local target unintentionally undermines the strategic outcome?', outcome: 'Explicit decision rules with a clear mandate for teams.' },
    { id: 'simulatie', index: '03', title: 'Simulation and impact evaluation', lead: 'Test the effect of a priority choice before rolling it out widely.', description: 'Compare interventions in a simulation first. Then test the chosen change in a controlled pilot and track its effects on other customers or departments too.', executiveQuestion: 'What happens to our scarce capacity if one initiative takes priority?', outcome: 'Controlled change risk with measurable before-and-after results.' },
    { id: 'ai-ml', index: '04', title: 'AI and machine learning', lead: 'Targeted automation, once the decision model is right.', description: 'An assistant organises case evidence. Machine learning flags delay risks in good time. An AI agent can retrieve missing information within an agreed mandate.', executiveQuestion: 'Where does AI strengthen our execution without losing control?', outcome: 'Reliable support built on validated decision rules.' },
  ],
};

export const HOME_COPY: Record<HomeLocale, HomeCopy> = { nl, fr, en };
