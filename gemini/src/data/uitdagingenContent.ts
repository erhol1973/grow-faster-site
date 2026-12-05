export interface ExecutiveRoute {
  id: string;
  label: string;
  sublabel: string;
  targetSection: string;
  targetBottleneckId?: string;
}

export interface SilentKiller {
  id: string;
  category: 'Richting' | 'Leren' | 'Uitvoering';
  title: string;
  signal: string;
  cause: string;
  portfolioCheck: string;
}

export interface ResearchFigure {
  stat: string;
  title: string;
  summary: string;
  citation: string;
  url: string;
}

export interface CapabilityPillar {
  id: 'sensing' | 'seizing' | 'transforming';
  tab: string;
  title: string;
  intro: string;
  metrics: { label: string; valueText: string; value: number; highlight?: boolean }[];
  sources: { label: string; url: string }[];
}

export interface PortfolioChallenge {
  id: string;
  index: string;
  shortTitle: string;
  title: string;
  symptoms: string;
  causes: string;
  portfolioCheck: string;
}

export const EXECUTIVE_ROUTES: ExecutiveRoute[] = [
  {
    id: 'marge',
    label: 'Marge onder druk',
    sublabel: 'Opschalen kost meer per dossier dan de proef',
    targetSection: '#stress-test',
  },
  {
    id: 'wachten',
    label: 'Klanten wachten te lang',
    sublabel: 'Afdelingen halen hun doel, de keten blijft liggen',
    targetSection: '#knelpunten',
    targetBottleneckId: 'afstemming',
  },
  {
    id: 'capaciteit',
    label: 'Capaciteit zit vast',
    sublabel: 'Schaarse specialisten zitten in te veel projecten',
    targetSection: '#knelpunten',
    targetBottleneckId: 'middelen',
  },
];

export const SILENT_KILLERS: SilentKiller[] = [
  {
    id: 'sk-1',
    category: 'Richting',
    title: 'Directie stuurt alles zelf of laat keuzes liggen',
    signal: 'Omstreden beslissingen komen telkens bij de CEO terecht of blijven openstaan.',
    cause: 'De directie beslist buiten het overleg of stelt een beslissing uit zodra belangen botsen.',
    portfolioCheck:
      'Bekijk het besluitenlogboek bij vertraagde mijlpalen. Wie had het mandaat en wie maakte de afweging in de praktijk?',
  },
  {
    id: 'sk-2',
    category: 'Richting',
    title: 'Onduidelijke strategie en concurrerende prioriteiten',
    signal: 'Teams verdelen dezelfde mensen over initiatieven die allemaal voorrang krijgen.',
    cause:
      'De directie heeft onvoldoende scherp gemaakt welk resultaat eerst moet worden gehaald en welk werk kan wachten.',
    portfolioCheck:
      'Vergelijk de businesscases, de verwachte bijdrage aan het doel en de gelijktijdige capaciteitsvraag.',
  },
  {
    id: 'sk-3',
    category: 'Richting',
    title: 'Directieteam maakt onvoldoende gezamenlijke keuzes',
    signal:
      'Directeuren verdedigen elk hun eigen resultaten terwijl een gedeeld doel achterblijft.',
    cause:
      'Afdelingsdoelen en beloning kunnen een keuze voor het gezamenlijke resultaat bemoeilijken.',
    portfolioCheck:
      'Leg de scorekaarten per afdeling naast gedeelde mijlpalen en besluiten over middelen. Zoek wie het gezamenlijke resultaat draagt.',
  },
  {
    id: 'sk-4',
    category: 'Leren',
    title: 'Knelpunten bereiken de directie te laat',
    signal: 'Het voortgangsrapport blijft groen tot een klantafspraak wordt gemist.',
    cause:
      'Medewerkers verwachten dat een vroeg risico gevolgen heeft voor de boodschapper, of zien dat eerdere meldingen zonder antwoord bleven.',
    portfolioCheck:
      'Volg één risico van eerste melding tot bespreking en besluit. Leg het risicologboek naast de gegevens uit het werk.',
  },
  {
    id: 'sk-5',
    category: 'Uitvoering',
    title: 'Onvoldoende afstemming tussen teams en bedrijfsonderdelen',
    signal:
      'Een team meldt zijn werk klaar, terwijl het volgende team wacht of werk moet herstellen.',
    cause:
      'De teams spreken onvoldoende af wat een overdracht moet bevatten en wie een afwijking oplost.',
    portfolioCheck:
      'Volg een gedeelde mijlpaal naar de overdrachten tussen projecten, afdelingen of vestigingen. Vergelijk geplande en werkelijke wachttijd.',
  },
  {
    id: 'sk-6',
    category: 'Uitvoering',
    title: 'Leidinggevenden dichter bij het werk krijgen te weinig steun',
    signal: 'Team- en projectleiders escaleren herhaaldelijk dezelfde uitzondering.',
    cause:
      'Hun mandaat, begeleiding of beschikbare vaardigheden kunnen tekortschieten voor de beslissingen die het werk vraagt.',
    portfolioCheck:
      'Kijk bij terugkerende escalaties naar het mandaat, de bezetting en de begeleiding van de verantwoordelijke. Bevestig de oorzaak met de betrokkenen.',
  },
];

export const RESEARCH_FIGURES: ResearchFigure[] = [
  {
    stat: '84% vs 9%',
    title: 'Verticale vs. horizontale betrouwbaarheid',
    summary:
      'Bij 7.600 managers in 262 bedrijven zei 84% op directe collega’s te kunnen rekenen, tegenover slechts 9% op andere afdelingen.',
    citation: 'Sull, Homkes & Sull · Harvard Business Review (2015)',
    url: 'https://hbr.org/2015/03/why-strategy-execution-unravelsand-what-to-do-about-it',
  },
  {
    stat: '1 op 3',
    title: 'Senior managers kennen de topprioriteiten',
    summary:
      'Slechts ongeveer één op drie senior managers (11.000 respondenten in 400+ bedrijven) kon de drie topprioriteiten correct benoemen.',
    citation: 'London Business School (2015)',
    url: 'https://www.london.edu/news/two-thirds-of-senior-managers-cant-name-their-firms-top-priorities',
  },
  {
    stat: '80–100%',
    title: 'Frequentie gerapporteerd op de werkvloer',
    summary:
      'Medewerkers lager in de organisatie haalden deze zes barrières in de onderzochte trajecten (twaalf profielen) structureel aan.',
    citation: 'Profiel Michael Beer · Scientia',
    url: 'https://www.scientia.global/wp-content/uploads/Michael_Beer/Michael-Beer.pdf',
  },
  {
    stat: '63%',
    title: 'Gerealiseerd van de financiële belofte',
    summary:
      'In een enquête bij 197 grote bedrijven haalden ondernemingen gemiddeld 63% van de vooropgestelde financiële strategieprestatie.',
    citation: 'Mankins & Steele · Harvard Business Review (2005)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/16028817/',
  },
];

export const CAPABILITY_PILLARS: CapabilityPillar[] = [
  {
    id: 'sensing',
    tab: 'Sensing · Risicoradar',
    title: 'Sensing · Verbreed de risicoradar',
    intro:
      'Volgens PwC wil 92% van de Belgische CEO’s cyberbeveiliging versterken, tegenover 84% wereldwijd. Bij geopolitieke en economische risico’s noemt 70% cyberbeveiliging en 12% aanpassing van de bevoorrading. Auditcommissieleden wijzen op het belang van afstemming tussen risico, strategie en uitvoering.',
    metrics: [
      {
        label: 'Belgische CEO’s die cyberbeveiliging willen versterken',
        valueText: '92%',
        value: 92,
        highlight: true,
      },
      { label: 'Wereldwijd gemiddelde', valueText: '84%', value: 84 },
      {
        label: 'Cyberbeveiliging tegen geopolitieke & economische risico’s',
        valueText: '70%',
        value: 70,
      },
      { label: 'Vertrouwen in de wereldeconomie', valueText: '68%', value: 68 },
      { label: 'Vertrouwen in de Belgische economie', valueText: '46%', value: 46 },
      {
        label: 'Aanpassing van de bevoorrading als maatregel',
        valueText: '12%',
        value: 12,
      },
    ],
    sources: [
      {
        label: 'PwC, 29th Global CEO Survey (2026)',
        url: 'https://www.pwc.be/en/news-publications/2026/ceo-survey-2026.html',
      },
      {
        label: 'KPMG, Audit Committee Survey (2025)',
        url: 'https://kpmg.com/be/en/insights/board-leadership-center-insights/2025-audit-committee-survey.html',
      },
    ],
  },
  {
    id: 'seizing',
    tab: 'Seizing · Uitvoeringsruimte',
    title: 'Seizing · Maak ruimte voor uitvoering',
    intro:
      'België stond in 2025 vierde in de EU voor AI-gebruik bij ondernemingen. Gebruik zegt op zichzelf weinig over welke investeringen doorstromen naar de klant. Terwijl 91% van grote organisaties digitalisering prioriteert, meldt 57% van de Belgische CFO’s een tekort aan capaciteiten.',
    metrics: [
      {
        label: 'Grote organisaties die digitalisering prioriteren',
        valueText: '91%',
        value: 91,
        highlight: true,
      },
      {
        label: 'Belgische CFO’s die een tekort aan capaciteiten melden',
        valueText: '57%',
        value: 57,
        highlight: true,
      },
      {
        label: 'Belgische CEO’s die AI in kernprocessen voorzien',
        valueText: '41%',
        value: 41,
      },
      { label: 'Belgische ondernemingen die AI gebruiken', valueText: '34,5%', value: 34.5 },
      { label: 'Wereldwijd: nieuwe AI-producten of -diensten', valueText: '30%', value: 30 },
      {
        label: 'Belgische CEO’s met plannen voor nieuwe AI-producten/-diensten',
        valueText: '28%',
        value: 28,
      },
      { label: 'EU-gemiddelde AI-gebruik', valueText: '20%', value: 20 },
    ],
    sources: [
      {
        label: 'Eurostat (2025)',
        url: 'https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Digital_economy_and_society_statistics_-_enterprises',
      },
      {
        label: 'Beltug ICT Market Study (2025)',
        url: 'https://www.beltug.be/library/beltug-b2b-market-study-ict-in-large-organisations/',
      },
      {
        label: 'KPMG Belgian CFO Survey (2025)',
        url: 'https://kpmg.com/be/en/insights/next-gen-finance-the-cfo-strategic-co-pilot-playbook.html',
      },
      {
        label: 'PwC 28th Global CEO Survey (2025)',
        url: 'https://press.pwc.be/belgian-ceos-see-global-economic-growth-but-stagnation-in-belgium',
      },
    ],
  },
  {
    id: 'transforming',
    tab: 'Transforming · Vertrouwen',
    title: 'Transforming · Bouw vertrouwen op in het werk',
    intro:
      'CFO’s raken internationaal steeds nauwer betrokken bij digitale transformatie (87%). In Belgisch PwC-onderzoek melden AI-gebruikers productiviteits- en kwaliteitswinst, terwijl 65% van de bevraagde werknemers met computerwerk ongemak meldt bij het overlaten van werkbeslissingen aan AI.',
    metrics: [
      {
        label: 'CFO’s nauwer betrokken bij digitale transformatie (internationaal)',
        valueText: '87%',
        value: 87,
        highlight: true,
      },
      {
        label: 'Belgische werknemers die werkbeslissingen liever niet aan AI overlaten',
        valueText: '65%',
        value: 65,
        highlight: true,
      },
      {
        label: 'Belgische AI-gebruikers die betere kwaliteit melden',
        valueText: '63%',
        value: 63,
      },
      {
        label: 'Belgische AI-gebruikers die productiviteitswinst melden',
        valueText: '61%',
        value: 61,
      },
    ],
    sources: [
      {
        label: 'TriFinance, AI in the boardroom (2026)',
        url: 'https://www.trifinance.com/en-be/insights/ai-in-the-boardroom-from-pilot-to-priority',
      },
      {
        label: 'PwC Belgium, AI Business Predictions (2026)',
        url: 'https://www.pwc.be/en/fy26/documents/AI-business-predictions-2026-belgium-and-european-context.pdf',
      },
      {
        label: 'PwC Belgium, Bridging the AI Gap (2025)',
        url: 'https://www.pwc.be/en/news-publications/2025/bridging-the-ai-gap.html',
      },
    ],
  },
];

export const BOARD_QUESTIONS = [
  'Welke signalen over leveranciers, talent en klanten volgen we naast cyberrisico?',
  'Wie krijgt tijd, budget en beslisrecht om één investering naar de werkvloer te brengen?',
  'Bij welke beslissing blijft een mens eindverantwoordelijk, en hoe meten we gebruik, correcties en resultaat?',
];

export const PORTFOLIO_CHALLENGES: PortfolioChallenge[] = [
  {
    id: 'prioriteiten',
    index: '01',
    shortTitle: 'Prioriteiten',
    title: 'Alles heeft voorrang',
    symptoms:
      'Nieuwe initiatieven starten terwijl bestaande projecten blijven schuiven. Teams leggen dezelfde strategische prioriteit anders uit.',
    causes:
      'De doelstelling veronderstelt capaciteit die er misschien niet is. Sponsors gebruiken verschillende criteria om projecten toe te voegen, pauzeren of stoppen.',
    portfolioCheck:
      'Open onder het doel de businesscases en de besluiten over toelating. Vergelijk per initiatief de verwachte bijdrage, tijdkritische afhankelijkheden en beschikbare capaciteit. Zoek uit welk werk volgens het laatste besluit moet wijken.',
  },
  {
    id: 'afstemming',
    index: '02',
    shortTitle: 'Afstemming',
    title: 'Afdelingen halen hun doel, de keten wacht',
    symptoms:
      'Teams rapporteren groen terwijl dossiers na een overdracht blijven liggen of terugkomen voor herstelwerk.',
    causes:
      'Teams kunnen sturen op verschillende deeldoelen. Ook kan onduidelijk zijn wat de ontvangende ploeg nodig heeft om verder te werken.',
    portfolioCheck:
      'Open onder de klantbelofte de gedeelde mijlpaal en de afhankelijkheden tussen projecten of afdelingen. Volg enkele dossiers van overdracht tot aanvaarding en vergelijk de werkelijke wachttijd met de afspraak.',
  },
  {
    id: 'besluitvorming',
    index: '03',
    shortTitle: 'Besluitvorming',
    title: 'Besluiten blijven openstaan',
    symptoms:
      'Dezelfde uitzondering komt in meerdere stuurgroepen terug. Een projectverantwoordelijke moet leveren maar kan een belangrijke afweging niet zelf maken.',
    causes:
      'Het beslismandaat is onduidelijk, goedkeuringslagen overlappen of de beslissing ligt bij iemand die de uitvoering nauwelijks ziet.',
    portfolioCheck:
      'Zoek het concrete besluit onder de bedreigde mijlpaal. Vergelijk het besluitenlogboek, mandaat en escalatiepad. Meet de tijd van de eerste vraag tot het besluit én tot de uitvoering ervan.',
  },
  {
    id: 'informatie',
    index: '04',
    shortTitle: 'Informatie en proces',
    title: 'Het dashboard is groen, de praktijk wijkt af',
    symptoms:
      'Risico’s verschijnen pas na een gemiste afspraak. Medewerkers houden uitzonderingen bij in eigen spreadsheets of via e-mail.',
    causes:
      'Het maandrapport kan achterlopen op het echte werk. De formele procedure laat mogelijk handmatige stappen of uitzonderingen buiten beeld.',
    portfolioCheck:
      'Open onder de beoogde verbetering de resultaatmeting en het bronproces. Leg recente dossiers, tijdstippen en de werkelijke werkwijze naast het dashboard. Vraag wie de cijfers ziet en tijdig kan ingrijpen.',
  },
  {
    id: 'middelen',
    index: '05',
    shortTitle: 'Middelen en beloning',
    title: 'De belangrijkste projecten missen mensen',
    symptoms:
      'Schaarse experten staan in meerdere planningen. Budget blijft vastzitten in werk met een lagere verwachte bijdrage.',
    causes:
      'Het jaarbudget kan herverdeling vertragen. Afdelingsdoelen kunnen lokale bezetting of output belonen terwijl de portefeuille een gezamenlijk klantresultaat vraagt.',
    portfolioCheck:
      'Volg de beoogde waarde naar de budgetten, capaciteitsplanning en gedeelde teams. Tel de gelijktijdige inzet per specialist op en bekijk welke toezegging bij een conflict voorrang krijgt.',
  },
];
