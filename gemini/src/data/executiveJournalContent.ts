export interface JournalChapterMeta {
  id: 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5';
  range: string;
  startPage: number;
  endPage: number;
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
}

export interface JournalPageEntry {
  page: number;
  id: string;
  chapterId: 'cover' | 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5';
  chapter: string;
  title: string;
  paragraphs: string[];
}

export const JOURNAL_COVER_IMAGE = '/img/gemini/journal_cover_monday_1796386063240.webp';

export const JOURNAL_CHAPTERS: JournalChapterMeta[] = [
  {
    "id": "ch1",
    "range": "04–10",
    "startPage": 4,
    "endPage": 10,
    "title": "De belofte aan de klant",
    "summary": "Hoe twee projecten op schema leken terwijl de klant zijn testdatum dreigde te verliezen.",
    "image": "/img/gemini/journal_ch1_promise_1796386064007.webp",
    "imageAlt": "Integratieverantwoordelijke en leveringsdirecteur tussen 40 en 58 jaar bespreken het aanvaardingstestschema van vrijdagochtend."
  },
  {
    "id": "ch2",
    "range": "11–16",
    "startPage": 11,
    "endPage": 16,
    "title": "Wie mocht kiezen?",
    "summary": "De prijs van uitstel, het mandaat van de sponsors en een verklaring die de directie kan toetsen.",
    "image": "/img/gemini/journal_ch2_mandate_1796386064066.webp",
    "imageAlt": "Twee sponsors en een specialist tussen 40 en 58 jaar reconstrueren mailverkeer en dubbele agendatoezeggingen."
  },
  {
    "id": "ch3",
    "range": "17–23",
    "startPage": 17,
    "endPage": 23,
    "title": "Wat de procesdata vertellen",
    "summary": "Vind wachttijd en herstelwerk met process mining. Vergelijk ook de migraties die wél op tijd waren.",
    "image": "/img/gemini/journal_ch3_processdata_1796386064413.webp",
    "imageAlt": "Procesanalist en financieel controller tussen 40 en 58 jaar analyseren wachttijden en herstelwerk in migratielogs."
  },
  {
    "id": "ch4",
    "range": "24–30",
    "startPage": 24,
    "endPage": 30,
    "title": "Vier dagen tekort. Drie opties.",
    "summary": "Grow Faster begeleidt de afweging. Wat kunnen AI en automatisering voorbereiden, en wie neemt het besluit?",
    "image": "/img/gemini/journal_ch4_options_1796386064464.webp",
    "imageAlt": "Drie managers tussen 40 en 58 jaar wegen drie opties af op een beslisblad met AI-ondersteunde dossierdata."
  },
  {
    "id": "ch5",
    "range": "31–33",
    "startPage": 31,
    "endPage": 33,
    "title": "Terug aan de directietafel",
    "summary": "Beoordeel de uitkomst voor de klant én voor Finance voordat u de proef uitbreidt.",
    "image": "/img/gemini/journal_ch5_boardroom_1796386065961.webp",
    "imageAlt": "Voorzitter en operationeel directeur tussen 40 en 58 jaar beoordelen klantherstel en maandafsluiting op de maandag na de test."
  }
];

export const JOURNAL_PAGES: JournalPageEntry[] = [
  {
    "page": 1,
    "id": "pagina-1",
    "chapterId": "cover",
    "chapter": "Voorpagina & Redactie",
    "title": "Veertien dagen gevraagd. Tien beschikbaar.",
    "paragraphs": [
      "Executive Journal · November 2026 · Nummer 1",
      "Twee directies doen dezelfde klantbelofte. Welke keuze maakt het verschil op de dag dat de klant komt testen?"
    ]
  },
  {
    "page": 2,
    "id": "pagina-2",
    "chapterId": "cover",
    "chapter": "Van de redactie",
    "title": "Wie beslist wanneer twee beloften botsen?",
    "paragraphs": [
      "De klant reserveert drie medewerkers om op vrijdag te testen. Finance rekent op een nieuw dashboard voor de volgende afsluiting. Beide toezeggingen hangen af van dezelfde specialist. Wie legt beide agenda’s naast elkaar terwijl de directie nog kan kiezen?",
      "In deze editie vergelijken we twee fictieve bedrijven. Eén directie besluit op maandag welk werk wacht. De andere laat de afweging elke ochtend opnieuw bij de specialist terechtkomen. We volgen wat de klant en Finance van die keuzes merken.",
      "Neem tijdens het lezen één doel uit uw eigen portefeuille in gedachten. Wie zou vandaag kunnen beslissen welke toezegging wijkt als twee teams dezelfde expertise nodig hebben?"
    ]
  },
  {
    "page": 3,
    "id": "pagina-3",
    "chapterId": "cover",
    "chapter": "Voorpagina & Redactie",
    "title": "Inhoud",
    "paragraphs": [
      "Van de belofte aan de klant tot het besluit over de volgende migratie. Vijf hoofdstukken volgen dezelfde keuze door de organisatie."
    ]
  },
  {
    "page": 4,
    "id": "pagina-4",
    "chapterId": "ch1",
    "chapter": "De belofte aan de klant",
    "title": "Vrijdag om negen uur",
    "paragraphs": [
      "Vrijdag om negen uur begint de klant zijn aanvaardingstests. Bij bedrijf A liggen de testgegevens klaar en werkt de laatste koppeling. Bij bedrijf B belt de programmadirecteur met een vraag. Kan de klant zijn testploeg een week later vrijmaken?",
      "Beide bedrijven hadden twee weken, dezelfde expertise en de financiële afdeling die op nieuwe cijfers wachtte. In dit novemberdossier reconstrueren we twee fictieve trajecten. De vraag voor de directie is eenvoudig. Op welk moment kon zij het verschil nog maken?"
    ]
  },
  {
    "page": 5,
    "id": "pagina-5",
    "chapterId": "ch1",
    "chapter": "De belofte aan de klant",
    "title": "Wat de klant werkelijk koopt",
    "paragraphs": [
      "De afspraak luidt dat de klant de migratie op de laatste vrijdag kan aanvaarden. Daarvoor reserveert hij drie medewerkers die de transacties kennen. Hij kan hun tijd maar één keer vrijmaken zonder ander werk te verplaatsen.",
      "De directeur vraagt zijn team daarom welke handeling de belofte voltooit. Een opgeleverde koppeling is een tussenstap. De klant moet een representatieve transactie kunnen uitvoeren, de uitkomst herkennen en beslissen of hij met het nieuwe systeem verder kan."
    ]
  },
  {
    "page": 6,
    "id": "pagina-6",
    "chapterId": "ch1",
    "chapter": "De belofte aan de klant",
    "title": "Twee redelijke vragen, één agenda",
    "paragraphs": [
      "De migratie vraagt acht dagen van de integratiespecialist. Finance begroot zes dagen voor een dashboard dat de manuele maandrapportering moet vervangen. Samen is dat veertien dagen werk in een periode met tien beschikbare werkdagen.",
      "Beide ramingen kunnen kloppen. Het tekort ontstaat zodra twee sponsors ieder hun eigen planning goedkeuren. Leg de agenda van de specialist naast beide projectplannen. De vier ontbrekende dagen worden zichtbaar vóór iemand met de uitvoering begint."
    ]
  },
  {
    "page": 7,
    "id": "pagina-7",
    "chapterId": "ch1",
    "chapter": "De belofte aan de klant",
    "title": "Bij A valt de keuze op maandag",
    "paragraphs": [
      "Aan het begin van de eerste week vraagt de CFO wat één maand uitstel voor Finance betekent. De bestaande controles kunnen nog een cyclus mee. De klant kan zijn gereserveerde testploeg moeilijker verplaatsen. De directie kent de migratie acht dagen toe.",
      "De overige twee dagen gaan naar de overdracht en herplanning van het dashboard. Finance bevestigt wie de manuele rapportering uitvoert. De klant test op de afgesproken vrijdag. De keuze heeft een prijs, en de directie weet wie die draagt."
    ]
  },
  {
    "page": 8,
    "id": "pagina-8",
    "chapterId": "ch1",
    "chapter": "De belofte aan de klant",
    "title": "Bij B wordt de keuze elke dag heropend",
    "paragraphs": [
      "Beide sponsors houden hun datum. Wanneer een omzetcijfer verschilt van het vorige rapport, vraagt Finance de specialist om het verschil uit te zoeken. De vraag is terecht. Niemand beslist welk ander werk daardoor opschuift.",
      "Na twee weken kreeg Finance vier dagen en de migratie zes. Beide teams kunnen uitgevoerde taken tonen. Toch moet de klant een nieuwe testdatum zoeken en is ook het dashboard onvoltooid. Lees verder voor de diagnose en een proef die een directieteam zelf kan uitvoeren."
    ]
  },
  {
    "page": 9,
    "id": "pagina-9",
    "chapterId": "ch1",
    "chapter": "De belofte aan de klant",
    "title": "Waarom beide rapporten groen bleven",
    "paragraphs": [
      "De migratieleider rapporteerde dat zes van de acht voorziene dagen waren besteed. Finance meldde vooruitgang op de gegevenskoppeling. Elk projectverslag beschreef werkelijk uitgevoerd werk. Geen enkel verslag toonde wat er nog vóór vrijdag in dezelfde agenda moest passen.",
      "Vraag op donderdag naar het resterende werk en naar de uren die de juiste persoon nog beschikbaar heeft. Zodra die twee cijfers uiteenlopen, heeft de directie een besluit te nemen. Een percentage voltooiing alleen levert dat gesprek zelden op."
    ]
  },
  {
    "page": 10,
    "id": "pagina-10",
    "chapterId": "ch1",
    "chapter": "De belofte aan de klant",
    "title": "Het eerste signaal kwam van buiten",
    "paragraphs": [
      "De klant vroeg op woensdag wie de testomgeving zou vrijgeven. De projectgroep antwoordde met de naam van de specialist. Ze kon nog geen tijdstip bevestigen. Voor de klant was dat het eerste bruikbare signaal dat zijn afspraak risico liep.",
      "Een team kan dit signaal eerder oppikken. Registreer bij het vastleggen van de klantdatum ook de laatste aanvaardbare vrijgave. Laat de eigenaar van de vrijgave expliciet bevestigen dat de resterende tijd volstaat. Een onbeantwoorde vraag verdient een beslisser en een datum."
    ]
  },
  {
    "page": 11,
    "id": "pagina-11",
    "chapterId": "ch2",
    "chapter": "Wie mocht kiezen?",
    "title": "De rekening voor een nieuwe testdatum",
    "paragraphs": [
      "Een week vertraging is voor de klant geen week passief wachten. Hij moet drie agenda’s opnieuw afstemmen, de referentiegegevens verversen en de teams laten weten dat de oude werkwijze langer geldt. Welke kosten dat meebrengt, hangt af van hun andere verplichtingen.",
      "Vraag de klant om de concrete gevolgen vóór het volgende portefeuilleoverleg. Noteer afzonderlijk welke kosten al gemaakt zijn, welke nog te vermijden zijn en welke gevolgen voorlopig onzeker blijven. Zo kan de directie de echte afweging bespreken."
    ]
  },
  {
    "page": 12,
    "id": "pagina-12",
    "chapterId": "ch2",
    "chapter": "Wie mocht kiezen?",
    "title": "Wie mag een belofte verplaatsen?",
    "paragraphs": [
      "Bij B mag de migratiesponsor zijn eigen planning bijsturen en mag Finance capaciteit aanvragen. Geen van beiden heeft het mandaat om een toezegging van de ander te wijzigen. De specialist wordt zo degene die het conflict in de praktijk oplost.",
      "Leg één vraag voor aan beide sponsors, afzonderlijk. Wie had op maandag een van de twee einddata mogen verplaatsen? Verschillende antwoorden zijn een concrete aanwijzing voor onduidelijk eigenaarschap. Controleer daarna welk mandaat werkelijk is vastgelegd."
    ]
  },
  {
    "page": 13,
    "id": "pagina-13",
    "chapterId": "ch2",
    "chapter": "Wie mocht kiezen?",
    "title": "Een oorzaak die kan worden weerlegd",
    "paragraphs": [
      "Onze eerste hypothese luidt dat de dubbele toezegging bleef bestaan omdat niemand over de twee projecten samen kon beslissen. Ze voorspelt dat de oorspronkelijke planningen dezelfde specialist gelijktijdig inplanden en dat een tijdig besluit over verdeling ontbreekt.",
      "Spreekt het besluitenregister dat tegen, zoek dan verder. Misschien koos de directie wél op maandag voor de migratie, maar bereikte de keuze Finance nooit. Dan vraagt de volgende proef een betere overdracht van besluiten. Een extra comité zou het verkeerde probleem aanpakken."
    ]
  },
  {
    "page": 14,
    "id": "pagina-14",
    "chapterId": "ch2",
    "chapter": "Wie mocht kiezen?",
    "title": "Het verhaal van de specialist",
    "paragraphs": [
      "Begin het gesprek bij één concrete ochtend. Welke taak stond in de agenda? Wie belde? Wat wist de specialist op dat ogenblik over de afspraak met de klant? Laat de medewerker het oorspronkelijke bericht erbij halen en de volgorde reconstrueren.",
      "Vraag daarna welke keuze haalbaar voelde. Een specialist die een financieel verschil ziet, kan goede redenen hebben om meteen te helpen. Leg vast naar wie zo’n vraag voortaan kan worden doorverwezen en binnen welke termijn die persoon moet antwoorden."
    ]
  },
  {
    "page": 15,
    "id": "pagina-15",
    "chapterId": "ch2",
    "chapter": "Wie mocht kiezen?",
    "title": "De alternatieve verklaring",
    "paragraphs": [
      "Stel dat de klant de noodzakelijke gegevens pas vrijdagavond aanleverde. Zelfs acht beschermde specialistendagen hadden de vrijdagtest dan niet gered. Een tweede hypothese verdient evenveel aandacht als de verklaring die de directie het beste uitkomt.",
      "Vergelijk de afgesproken leverdatum van de gegevens met de werkelijke ontvangst, de controle op volledigheid en het eerste bruikbare bestand. Een ontvangen bestand kan nog onbruikbaar zijn. Vraag de klant te bevestigen vanaf welk ogenblik testen werkelijk mogelijk werd."
    ]
  },
  {
    "page": 16,
    "id": "pagina-16",
    "chapterId": "ch2",
    "chapter": "Wie mocht kiezen?",
    "title": "Systeemdenken aan de directietafel",
    "paragraphs": [
      "Finance vraagt hulp om de rapportering te versnellen. Daardoor vertraagt de migratie. De nieuwe testdatum vraagt extra voorbereiding en maakt dezelfde specialist later opnieuw schaars. Een begrijpelijke lokale keuze kan de volgende planningsronde extra belasten.",
      "Teken de keten op één blad en laat Finance, migratieleider en specialist elk één ontbrekende schakel aangeven. Markeer welke verbanden zijn waargenomen en welke nog veronderstellingen zijn. Het gesprek levert een onderzoeksvraag op zodra iemand kan zeggen welke waarneming een pijl zou ontkrachten."
    ]
  },
  {
    "page": 17,
    "id": "pagina-17",
    "chapterId": "ch3",
    "chapter": "Wat de procesdata vertellen",
    "title": "De drie versies van een proces",
    "paragraphs": [
      "Op papier volgt vrijgave op technische controle. In het team leeft het beeld dat er soms een extra goedkeuring nodig is. In geregistreerde dossiers kan blijken dat dezelfde wijziging meerdere keren terugkeert voor controle. Die drie beelden beantwoorden verschillende vragen.",
      "Leg één dossier open tijdens het overleg. Laat de proceseigenaar de bedoelde route tonen en het team de verwachte afwijking beschrijven. Volg vervolgens de geregistreerde gebeurtenissen. Vraag bij het eerste verschil wie de reden ervan kan bevestigen."
    ]
  },
  {
    "page": 18,
    "id": "pagina-18",
    "chapterId": "ch3",
    "chapter": "Wat de procesdata vertellen",
    "title": "Welke gegevens vertellen het verhaal?",
    "paragraphs": [
      "Om een migratie te volgen, heeft elke gebeurtenis een dossierkenmerk, een activiteit en een betrouwbaar tijdstip nodig. Een vrijgave uit het wijzigingssysteem moet aantoonbaar bij dezelfde migratie horen als de aanvaarding in het klantdossier.",
      "Neem enkele dossiers en controleer de koppeling handmatig. Noteer dubbele registraties, ontbrekende tijdstippen en batchupdates die pas ’s nachts verschijnen. Als een nachtelijke update overdag verricht werk lijkt te vertragen, is de eerste verbetering een betere registratie."
    ]
  },
  {
    "page": 19,
    "id": "pagina-19",
    "chapterId": "ch3",
    "chapter": "Wat de procesdata vertellen",
    "title": "Wanneer wachten tot een knelpunt wordt",
    "paragraphs": [
      "Vier uur tussen aanvraag en goedkeuring kan normaal zijn wanneer een controle dezelfde dag gepland staat. Dezelfde vier uur kunnen een hele week kosten als daardoor het enige testvenster sluit. Rangschik knelpunten naar hun effect op de klantbelofte.",
      "Splits wachttijden naar dossiers die hun venster haalden en dossiers die het misten. Bekijk daarna de dossiers dicht bij de grens één voor één. Welke wachttijd kon de eigenaar beïnvloeden en waar zou een snellere goedkeuring de uitkomst werkelijk veranderen?"
    ]
  },
  {
    "page": 20,
    "id": "pagina-20",
    "chapterId": "ch3",
    "chapter": "Wat de procesdata vertellen",
    "title": "Wat de proceskaart openlaat",
    "paragraphs": [
      "Een terugkerende lus tussen controle en aanpassing maakt herstelwerk zichtbaar. Ze vertelt nog weinig over de aanleiding. Een terechte kwaliteitscontrole, een onduidelijke aanvraag en een technisch defect kunnen dezelfde reeks gebeurtenissen opleveren.",
      "Laat een kwaliteitsverantwoordelijke en een uitvoerder onafhankelijk enkele teruggestuurde dossiers beoordelen. Vergelijk hun redenen en bekijk de oorspronkelijke stukken wanneer ze verschillen. Schrap een controle pas wanneer duidelijk is welk risico ze afdekt en hoe dat vervolgens wordt beheerst."
    ]
  },
  {
    "page": 21,
    "id": "pagina-21",
    "chapterId": "ch3",
    "chapter": "Wat de procesdata vertellen",
    "title": "Kijk ook naar dossiers die slagen",
    "paragraphs": [
      "Alleen gemiste tests onderzoeken kan een verkeerd beeld geven. Sommige tijdige migraties hadden eveneens een uitstap naar Finance. Misschien was daar meer marge ingebouwd of leverde de klant zijn gegevens vroeger aan.",
      "Kies een geslaagde en een gemiste migratie met een vergelijkbare omvang en deadline. Noteer de belangrijkste verschillen vóór u de tijdlijn verklaart. Wat in beide gevallen voorkomt, kan nog steeds relevant zijn, maar verklaart op zichzelf het verschil in uitkomst onvoldoende."
    ]
  },
  {
    "page": 22,
    "id": "pagina-22",
    "chapterId": "ch3",
    "chapter": "Wat de procesdata vertellen",
    "title": "De nulmeting voor de proef",
    "paragraphs": [
      "Neem de laatste vergelijkbare migraties waarvoor de oorspronkelijke klantafspraak bewaard is. Tel hoeveel klanten binnen dat venster konden aanvaarden. Toon teller en noemer, de onderzochte periode en de dossiers die wegens onvolledige gegevens buiten de vergelijking vallen.",
      "Bewaar de oorspronkelijke datum ook als de klant later instemt met uitstel. Een overschreven planning kan alle migraties tijdig doen lijken. Registreer de gewijzigde afspraak afzonderlijk, samen met de reden en de partij die de wijziging vroeg."
    ]
  },
  {
    "page": 23,
    "id": "pagina-23",
    "chapterId": "ch3",
    "chapter": "Wat de procesdata vertellen",
    "title": "De maatstaf die Finance beschermt",
    "paragraphs": [
      "Een hogere aanvaardingsgraad bij klanten is een twijfelachtige winst wanneer de financiële afdeling haar maandafsluiting mist. Vraag de CFO welke controle minstens moet doorgaan en wie de uitkomst onafhankelijk kan nakijken. Koppel daar een concreet tijdstip aan.",
      "Volg tijdens de proef of het verslag op tijd is opgeleverd, of de controle is uitgevoerd en hoeveel extra uren dat kostte. Leg vóór de start vast wie ingrijpt als de rapportering in gevaar komt. Zo krijgt ook de uitgestelde investering een stem."
    ]
  },
  {
    "page": 24,
    "id": "pagina-24",
    "chapterId": "ch4",
    "chapter": "Vier dagen tekort. Drie opties.",
    "title": "Drie opties voor dezelfde vier dagen",
    "paragraphs": [
      "De directie kan het dashboard uitstellen, met de klant een latere aanvaarding afspreken of tijdelijk iemand anders inzetten. De derde optie lijkt het conflict op te lossen, tot blijkt hoeveel inwerktijd de specialist aan een vervanger moet besteden.",
      "Vergelijk per optie de eerstvolgende onomkeerbare afspraak, de uitvoerbaarheid en het effect op beide sponsors. Laat de eigenaar één aanname benoemen die de voorkeur zou doen omslaan. Bij beschikbaarheid van een ervaren vervanger kan een ander besluit juist worden."
    ]
  },
  {
    "page": 25,
    "id": "pagina-25",
    "chapterId": "ch4",
    "chapter": "Vier dagen tekort. Drie opties.",
    "title": "Het besluit past op één blad",
    "paragraphs": [
      "Schrijf op wie de acht migratiedagen krijgt, wat Finance in de twee resterende dagen kan afronden en welk werk bewust wacht. Vermeld ook wie de klant informeert en wanneer Finance zijn uitgestelde vraag opnieuw kan voorleggen.",
      "Laat beide sponsors in eigen woorden beschrijven wat het besluit morgen verandert. Wanneer de een een gereserveerde dag ziet en de ander slechts een voorkeur, is de afspraak nog onvolledig. Werk precies dat verschil weg voordat de vergadering sluit."
    ]
  },
  {
    "page": 26,
    "id": "pagina-26",
    "chapterId": "ch4",
    "chapter": "Vier dagen tekort. Drie opties.",
    "title": "Een uitzondering zonder achterdeur",
    "paragraphs": [
      "Een verschil in de omzetcijfers kan een dringende interventie rechtvaardigen. Bepaal vooraf wie de ernst beoordeelt en welke drempel overleg met de portefeuillehouder vereist. De medewerker die het probleem vindt, moet weten hoe die persoon bereikbaar is.",
      "Vergelijk twee meldingen. Een fout in een intern ontwerp kan misschien wachten. Een afwijking in een verslag dat vandaag naar de raad gaat, vraagt een snellere afweging. Registreer bij een uitzondering ook welke activiteit daardoor opschuift en wie daarvan bericht krijgt."
    ]
  },
  {
    "page": 27,
    "id": "pagina-27",
    "chapterId": "ch4",
    "chapter": "Vier dagen tekort. Drie opties.",
    "title": "Wat Grow Faster doet in de eerste werksessie",
    "paragraphs": [
      "De sponsor brengt één klantbelofte mee. De portefeuillehouder brengt de twee goedgekeurde plannen. Finance en de specialist leggen hun werkelijke tijdsbesteding ernaast. Grow Faster begeleidt de reconstructie en vraagt door waar twee bronnen elkaar tegenspreken.",
      "Aan het einde liggen er drie zaken op tafel. De uitkomst die het team wil herstellen, een verklaring die met gegevens kan worden getoetst en een eigenaar die binnen het bestaande mandaat een proef kan starten. Ontbreekt er één, spreek dan af wie die leemte sluit."
    ]
  },
  {
    "page": 28,
    "id": "pagina-28",
    "chapterId": "ch4",
    "chapter": "Vier dagen tekort. Drie opties.",
    "title": "AI als tweede lezer van het dossier",
    "paragraphs": [
      "Een AI-assistent kan uit goedgekeurde verslagen de data, besluiten en genoemde eigenaars verzamelen. Laat elk voorgesteld gegeven verwijzen naar de passage waar het vandaan komt. Een medewerker controleert of “gepland” niet per vergissing als “goedgekeurd” verschijnt.",
      "Probeer dit eerst op een klein aantal dossiers waarvoor al een menselijke reconstructie bestaat. Vergelijk gemiste besluiten, onjuiste toeschrijvingen en de tijd voor correctie. Pas als de totale controlelast daalt, heeft verdere inzet in deze werkwijze zin."
    ]
  },
  {
    "page": 29,
    "id": "pagina-29",
    "chapterId": "ch4",
    "chapter": "Vier dagen tekort. Drie opties.",
    "title": "Hoe ver mag automatisering gaan?",
    "paragraphs": [
      "Een systeem kan een signaal geven wanneer twee goedgekeurde boekingen de beschikbare dagen overschrijden. Een agent kan de relevante dossiers ophalen en een ontwerp van de afweging voorbereiden. De sponsor ziet de aannames en beslist welk werk voorrang krijgt.",
      "Begin met alleen signaleren. Tel hoeveel waarschuwingen tot een nuttig gesprek leidden en hoeveel berustten op een verouderde agenda. Laat de agent pas een volgende stap uitvoeren wanneer de eigenaar het resultaat kan controleren en een verkeerde actie kan herstellen."
    ]
  },
  {
    "page": 30,
    "id": "pagina-30",
    "chapterId": "ch4",
    "chapter": "Vier dagen tekort. Drie opties.",
    "title": "Voorspellen wanneer er genoeg dossiers zijn",
    "paragraphs": [
      "Bij herhaalde migraties kan een model onderzoeken welke kenmerken die al vroeg beschikbaar zijn samenhangen met een gemist testvenster. Gebruik daarvoor enkel gegevens die beschikbaar waren toen de directie nog kon handelen. Een achteraf ingevulde reden voor vertraging zou een misleidend goede voorspeller zijn.",
      "Vergelijk het model op latere dossiers met een eenvoudige regel, bijvoorbeeld een waarschuwing zodra de benodigde dagen de capaciteit overschrijden. Meet bij beide hoeveel gemiste vensters ze tijdig signaleerden en hoeveel onnodige onderbrekingen ze veroorzaakten."
    ]
  },
  {
    "page": 31,
    "id": "pagina-31",
    "chapterId": "ch5",
    "chapter": "Terug aan de directietafel",
    "title": "Wat gebeurt er op de maandag nadien?",
    "paragraphs": [
      "Na het testvenster bekijkt de directie de aanvaarding van de klant én de rapportering van Finance. Vraag of de volgende zes dashboarddagen werkelijk beschikbaar zijn. Is dat zo, dan kan Finance herstarten met een nieuwe, geloofwaardige einddatum.",
      "Blijft er herstelwerk aan de migratie, maak de afweging opnieuw. Toon welk defect openstaat, of het gebruik belemmert en hoeveel specialistentijd het vraagt. Zo wordt een tijdelijk uitstel van het dashboard geen stilzwijgende annulering."
    ]
  },
  {
    "page": 32,
    "id": "pagina-32",
    "chapterId": "ch5",
    "chapter": "Terug aan de directietafel",
    "title": "Wanneer de proef mag groeien",
    "paragraphs": [
      "Eén geslaagde migratie geeft de directie reden om de afspraak nogmaals te testen. Vraag eerst wat tijdens de proef uitzonderlijk gunstig was. Misschien waren de klantgegevens ongewoon vroeg klaar of viel de maandafsluiting buiten het testvenster.",
      "Herhaal de proef bij een vergelijkbare migratie met een ander team. Controleer of de uitkomst standhoudt, of Finance zijn verplichtingen kon nakomen en of de besluitvorming minder tijd kostte dan het oorspronkelijke probleem. Leg daarna pas vast waar de regel standaard wordt."
    ]
  },
  {
    "page": 33,
    "id": "pagina-33",
    "chapterId": "ch5",
    "chapter": "Terug aan de directietafel",
    "title": "De vraag voor uw volgende vergadering",
    "paragraphs": [
      "Vraag elke sponsor één nog geldende klantbelofte te noemen die afhangt van expertise die elders al is toegezegd. Kies één overlap. Laat de betrokkenen de resterende dagen, de oorspronkelijke afspraak en het alternatief voor hun eigen team tonen.",
      "Sluit af met een besluit dat de volgende werkdag zichtbaar is in beide agenda’s. Noteer wie de klant belt, wanneer Finance opnieuw aan tafel komt en welk resultaat u op de afgesproken dag samen beoordeelt. Dáár begint het verschil tussen een strategisch doel aankondigen en het bereiken."
    ]
  }
];
