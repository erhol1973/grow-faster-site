'use strict';

// Route-specific sublinks. Relative fragments refer to the current page.
const topics = {
  "/tools/": [
    ["/tools/prioriteitenkompas/","Prioriteitenkompas"],
    ["/tools/kmo-ai-kompas/","KMO AI-Kompas"],
    ["/tools/orion/","Orion"]
  ],
  "/tools/prioriteitenkompas/": [
    ["#prioriteitenkompas","Het kompas"],
    ["#prioriteitenkaart","Prioriteitenkaart"],
    ["#proefplan","Proefplan"],
    ["#methodiek","Methodiek"]
  ],
  "/tools/orion/": [
    ["#probleem","Het probleem"],
    ["#werking","Zo werkt Orion"],
    ["#prototype","Interactieve demonstratie"],
    ["#regels","Vijf regels"],
    ["#vergelijking","Vergelijking"]
  ],
  "/fr/outils/": [
    ["/fr/outils/boussole-des-priorites/","Boussole des priorités"]
  ],
  "/en/tools/": [
    ["/en/tools/priority-compass/","Priority compass"]
  ],
  "/inzichten/": [
    ["/blog/","Blog"],
    ["/executive-journal/","Executive Journal"],
    ["/visie/","Onze visie"]
  ],
  "/fr/perspectives/": [
    ["/fr/blog/","Blog"],
    ["/fr/executive-journal/","Executive Journal"],
    ["/fr/vision/","Notre vision"]
  ],
  "/en/perspectives/": [
    ["/en/blog/","Blog"],
    ["/en/executive-journal/","Executive Journal"],
    ["/en/vision/","Our vision"]
  ],
  "/framework/volledige-aanpak/": [
    ["#dimensions","Onze werkwijze"],
    ["/diensten/#diagnose-start","Strategische diagnose"],
    ["/process-mining/","Process mining"],
    ["/framework/#evidence","Wat u krijgt"],
    ["/framework/#voorbeeldanalyse","Praktijkvoorbeeld"],
    ["/framework/#contact","Uw vraag bespreken"]
  ],
  "/fr/framework/demarche-complete/": [
    ["#dimensions","Notre démarche"],
    ["/fr/services/#diagnose-start","Diagnostic stratégique"],
    ["/fr/process-mining/","Process mining"],
    ["/fr/framework/#evidence","Ce que vous obtenez"],
    ["/fr/framework/#voorbeeldanalyse","Exemple pratique"],
    ["/fr/framework/#contact","Parlons de votre objectif"]
  ],
  "/en/framework/full-approach/": [
    ["#dimensions","How we work"],
    ["/en/services/#diagnose-start","Strategic diagnosis"],
    ["/en/process-mining/","Process mining"],
    ["/en/framework/#evidence","What you get"],
    ["/en/framework/#voorbeeldanalyse","Worked example"],
    ["/en/framework/#contact","Discuss your goal"]
  ],
  "/diensten/": [
    ["#dienst-diagnose","Strategische diagnose"],
    ["#dienst-processen","Processen verbeteren"],
    ["#dienst-operating-model","Operating model verbeteren"],
    ["#diagnose-start","Diagnosestart"],
    ["#diagnose-uitkomst","Opleveringen"],
    ["#voorbeeldbeslisnota","Voorbeeldbeslisnota"],
    ["#erp-praktijkcase","ERP-praktijkcase"],
    ["#diagnose-geschiktheid","Geschiktheid & leiding"]
  ],
  "/fr/services/": [
    ["#dienst-diagnose","Diagnostic stratégique"],
    ["#dienst-processen","Améliorer les processus"],
    ["#dienst-operating-model","Améliorer le modèle opérationnel"]
  ],
  "/en/services/": [
    ["#dienst-diagnose","Strategic diagnosis"],
    ["#dienst-processen","Improve processes"],
    ["#dienst-operating-model","Improve the operating model"]
  ],
  "/fr/contact/": [
    ["#address","Notre adresse e-mail"],
    ["#next","Après votre message"]
  ],
  "/en/contact/": [
    ["#address","Our email address"],
    ["#next","After you write to us"]
  ],
  "/": [
    ["#questions","Herken uw knelpunt"],
    ["#case","Schaarse capaciteit"],
    ["#techniques","Diagnose & AI"]
  ],
  "/fr/": [
    ["#questions","Repérer le blocage"],
    ["#case","Capacité limitée"],
    ["#techniques","Diagnostic & IA"]
  ],
  "/en/": [
    ["#questions","Find the bottleneck"],
    ["#case","Scarce capacity"],
    ["#techniques","Diagnosis & AI"]
  ],
  "/framework/": [
    ["#dimensions","Van strategie naar besluit"],
    ["#doel-scope","Doel en scope"],
    ["#twee-sporen","Diagnose in twee sporen"],
    ["#proef-besluit","Van proef naar besluit"],
    ["#evidence","Wat u krijgt"],
    ["#voorbeeldanalyse","Praktijkvoorbeeld"],
    ["#digitalisering-in-cijfers","Digitalisering in cijfers"]
  ],
  "/fr/framework/": [
    ["#doel-scope","Objectif et périmètre"],
    ["#twee-sporen","Diagnostic sur deux axes"],
    ["#proef-besluit","Du test à la décision"]
  ],
  "/en/framework/": [
    ["#doel-scope","Goal and scope"],
    ["#twee-sporen","Two diagnostic tracks"],
    ["#proef-besluit","From pilot to decision"]
  ],
  "/executive-journal/": [
    ["#cover","Voorpagina"],
    ["#inhoud","Inhoud"],
    ["#lezer","Blader door het nummer"],
    ["#contact","Contact"]
  ],
  "/fr/executive-journal/": [
    ["#cover","À la une"],
    ["#inhoud","Au sommaire"],
    ["/fr/framework/#dimensions","Cohérence organisationnelle"],
    ["/fr/process-mining/#procesbeeld","Analyse des processus"],
    ["/fr/uitvoering-resultaat/#trial","Décision de direction"]
  ],
  "/en/executive-journal/": [
    ["#cover","Front cover"],
    ["#inhoud","In this issue"],
    ["/en/framework/#dimensions","Organisational coherence"],
    ["/en/process-mining/#procesbeeld","Process analysis"],
    ["/en/uitvoering-resultaat/#trial","Executive decisions"]
  ],
  "/uitvoering-resultaat/": [
    ["#erp-resultaat","ERP-praktijkcase"],
    ["#mandate","Directiemandaat"],
    ["#outcome","Meetbaar resultaat"],
    ["#trial","Proef en besluit"],
    ["#productiviteit-in-cijfers","Productiviteit in cijfers"],
    ["#simulation","Simulatie"]
  ],
  "/fr/uitvoering-resultaat/": [
    ["#erp-resultaat","Cas ERP"],
    ["/fr/services/#voorbeeldbeslisnota","Exemple de note de décision"]
  ],
  "/en/uitvoering-resultaat/": [
    ["#erp-resultaat","ERP case study"],
    ["/en/services/#voorbeeldbeslisnota","Sample decision brief"]
  ],
  "/process-mining/": [
    ["#procesbeeld","Proceskaart"],
    ["#geschiktheid","Datavereisten"],
    ["#example","Rekenvoorbeeld"],
    ["#contact","Uw procesvraag"]
  ],
  "/fr/process-mining/": [
    ["#procesbeeld","Cartographie"],
    ["#geschiktheid","Données requises"],
    ["#example","Exemple chiffré"],
    ["#contact","Votre question"]
  ],
  "/en/process-mining/": [
    ["#procesbeeld","Process map"],
    ["#geschiktheid","Data requirements"],
    ["#example","Worked example"],
    ["#contact","Your process question"]
  ],
  "/diagnose/": [
    ["#voorbereiding","Voorbereiding"],
    ["#beslisdossier","Beslisdossier"],
    ["#ingreep","De eerste proef"]
  ],
  "/over-grow-faster/": [
    ["#expertise","De rol van Grow Faster"],
    ["#directie","De rol van uw directie"],
    ["/framework/#dimensions","Onze werkwijze"]
  ],
  "/faq/": [
    ["#voorbereiding","Voorbereiding"],
    ["#opvolging","Opdracht en opvolging"],
    ["/contact/","Contact"]
  ],
  "/contact/": [
    ["#adres","Ons e-mailadres"],
    ["#vervolg","Na uw bericht"],
    ["/faq/#voorbereiding","Uw gesprek voorbereiden"]
  ],
  "/uitdagingen/": [
    ["#haalbaarheid","Haalbaarheid"],
    ["#silent-killers","Zes silent killers"],
    ["#dynamic-capabilities","Dynamic capabilities"],
    ["#opschalen","Opschalen"],
    ["#knelpunten","Vijf portefeuilleknelpunten"],
    ["#diagnose-start","Diagnose starten"]
  ],
  "/fr/defis/": [
    ["#haalbaarheid","Faisabilité"],
    ["#silent-killers","Six freins silencieux"],
    ["#dynamic-capabilities","Dynamic capabilities"],
    ["#opschalen","Passage à l’échelle"],
    ["#knelpunten","Cinq goulots du portefeuille"],
    ["#diagnose-start","Lancer un diagnostic"]
  ],
  "/en/challenges/": [
    ["#haalbaarheid","Feasibility"],
    ["#silent-killers","Six silent killers"],
    ["#dynamic-capabilities","Dynamic capabilities"],
    ["#opschalen","Scaling"],
    ["#knelpunten","Five portfolio bottlenecks"],
    ["#diagnose-start","Start a diagnosis"]
  ],
};

// Keep destinations from the static fallback where the React page has different sections.
const staticTopics = {
  // The static reference build keeps the older FR/EN challenge pages and their shortcuts.
  '/fr/defis/': [
    ["/fr/blog/retablir-la-marge/","Marge sous pression"],
    ["/fr/blog/ce-que-votre-procedure-ne-montre-pas/","Les clients attendent trop"],
    ["/fr/blog/quel-projet-mettre-en-pause/","La capacité est saturée"],
    ["#haalbaarheid","Faisabilité"],
    ["#silent-killers","Six freins silencieux"],
    ["#dynamic-capabilities","Dynamic capabilities"],
    ["#opschalen","Passage à l’échelle"],
    ["#prioriteiten","Priorités"],
    ["#afstemming","Coordination"],
    ["#besluitvorming","Décisions"],
    ["#informatie","Information et processus"],
    ["#middelen","Moyens et incitants"]
  ],
  '/en/challenges/': [
    ["/en/blog/recover-operating-margin/","Margins under pressure"],
    ["/en/blog/what-your-procedure-leaves-out/","Customers wait too long"],
    ["/en/blog/which-project-should-you-pause/","Capacity is stretched"],
    ["#haalbaarheid","Feasibility"],
    ["#silent-killers","Six silent killers"],
    ["#dynamic-capabilities","Dynamic capabilities"],
    ["#opschalen","Scaling"],
    ["#prioriteiten","Priorities"],
    ["#afstemming","Coordination"],
    ["#besluitvorming","Decisions"],
    ["#informatie","Information and workflow"],
    ["#middelen","Resources and incentives"]
  ],
  '/': [
    ['#questions', 'Klantbelofte'], ['#approach', 'Besluitvorming'], ['#techniques', 'Technieken'],
    ['#case', 'Capaciteit'], ['#about', 'Werkwijze'],
  ],
  '/uitdagingen/': [
    ['/blog/marge-herstellen/', 'Marge onder druk'],
    ['/blog/wat-uw-procedure-niet-laat-zien/', 'Klanten wachten te lang'],
    ['/blog/welk-project-zet-u-stil/', 'Capaciteit zit vast'],
    ...topics['/uitdagingen/'].slice(0, 4),
    ['#prioriteiten', 'Prioriteiten'], ['#afstemming', 'Afstemming'], ['#besluitvorming', 'Besluitvorming'],
    ['#informatie', 'Informatie en proces'], ['#middelen', 'Middelen en beloning'],
  ],
  '/executive-journal/': [
    ['#cover', 'Voorpagina'], ['#inhoud', 'In dit nummer'],
    ['/framework/#dimensions', 'Organisatorische samenhang'], ['/process-mining/#procesbeeld', 'Procesanalyse'],
    ['/uitvoering-resultaat/#trial', 'Directiebesluit'],
  ],
  '/uitvoering-resultaat/': [
    ['#erp-resultaat', 'ERP-praktijkcase'], ['/diensten/#voorbeeldbeslisnota', 'Voorbeeldbeslisnota'],
  ],
  '/tools/prioriteitenkompas/': [['#compare', 'Vergelijk uw doelen']],
};

module.exports = {topics, staticTopics};
