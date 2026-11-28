/* Accessible names and metadata follow the existing three-language selector. */
(function () {
  'use strict';
  const languages = {nl: 'nl_BE', fr: 'fr_BE', en: 'en_GB'};
  const names = {
  "Sections": [
    "Hoofdnavigatie",
    "Navigation principale"
  ],
  "Menu": [
    "Menu",
    "Menu"
  ],
  "Close menu": [
    "Menu sluiten",
    "Fermer le menu"
  ],
  "Skip to main content": [
    "Naar de hoofdinhoud",
    "Aller au contenu principal"
  ],
  "The Coherent Enterprise – home": [
    "The Coherent Enterprise – startpagina",
    "The Coherent Enterprise – accueil"
  ],
  "Next": [
    "Volgende",
    "Suivant"
  ],
  "Back to the start": [
    "Terug naar het begin",
    "Retour au début"
  ],
  "More information": [
    "Meer informatie",
    "Plus d’informations"
  ],
  "The value progression": [
    "Van taak naar bedrijfswaarde",
    "De la tâche à la valeur pour l’entreprise"
  ],
  "Example processes": [
    "Voorbeeldprocessen",
    "Exemples de processus"
  ],
  "Opportunity matrix": [
    "Kansenmatrix",
    "Matrice des opportunités"
  ],
  "Cost per approach": [
    "Kosten per aanpak",
    "Coût par approche"
  ],
  "AI pilot and enterprise coherence": [
    "AI-pilot en enterprise coherence",
    "Pilote IA et cohérence de l’entreprise"
  ],
  "Coherence flow simulation": [
    "Simulatie van coherente werkstromen",
    "Simulation des flux et de la cohérence"
  ],
  "Portrait of Erlend Hollebosch": [
    "Portret van Erlend Hollebosch",
    "Portrait d’Erlend Hollebosch"
  ],
  "Cover of the book The Coherent Enterprise by Erlend Hollebosch": [
    "Omslag van The Coherent Enterprise van Erlend Hollebosch",
    "Couverture de The Coherent Enterprise d’Erlend Hollebosch"
  ]
};
  const localeIndex = {nl: 0, fr: 1, en: 2};
  const descriptions = {
  "books.html": ["Lees de executive preview van Turning AI Potential into Enterprise Value en bestel het volledige boek als hardcover, softcover of e-book. Ontdek ook The Coherent Enterprise en de werksessie.", "Lisez l’aperçu de Turning AI Potential into Enterprise Value et commandez le livre complet en version reliée, brochée ou numérique. Découvrez aussi The Coherent Enterprise et l’atelier."],
  "transformation.html": [
    "Erlend Hollebosch onderzoekt hoe strategie, mensen, processen, structuur, infrastructuur en data op elkaar inwerken bij bedrijfstransformatie.",
    "Erlend Hollebosch examine les interactions entre stratégie, personnes, processus, structure, infrastructure et données dans la transformation des entreprises."
  ],
  "index.html": [
    "Erlend Hollebosch over fragmentatie, enterprise coherence en de voorwaarden voor duurzame AI-waarde.",
    "Erlend Hollebosch sur la fragmentation, la cohérence de l’entreprise et les conditions d’une valeur durable de l’IA."
  ],
  "coherence.html": [
    "Voor zaakvoerders en directie van kmo’s: breng samenhang tussen beslissingen, processen en systemen, zodat AI en automatisering echt tijd en geld opleveren.",
    "Pour les dirigeants de PME : alignez décisions, processus et systèmes, pour que l’IA et l’automatisation fassent vraiment gagner du temps et de l’argent."
  ],
  "value.html": [
    "Waar AI waarde kan creëren: taken, werkstromen en processen, met een kader voor kansen.",
    "Où l’IA peut créer de la valeur : tâches, flux de travail et processus, avec un cadre pour identifier les opportunités."
  ],
  "process.html": [
    "Procesherontwerp met AI-agents: vergelijking van een traditioneel en een agentondersteund proces.",
    "Repenser les processus avec des agents IA : comparaison entre un processus traditionnel et un processus assisté par des agents."
  ],
  "operating-model.html": [
    "Mensen en AI-agents: autonomieniveaus, beslisrechten, governance en organisatorische voorwaarden.",
    "Humains et agents IA : niveaux d’autonomie, droits de décision, gouvernance et conditions organisationnelles."
  ],
  "approach.html": [
    "Een roadmap, besliskader, samenhangsdiagnose en illustratieve simulator voor AI-transformatie.",
    "Une feuille de route, un cadre de décision, un diagnostic de cohérence et un simulateur illustratif pour la transformation par l’IA."
  ],
  "insights.html": [
    "Artikelen van Erlend Hollebosch over fragmentatie, enterprise coherence, procesherontwerp en AI.",
    "Articles d’Erlend Hollebosch sur la fragmentation, la cohérence de l’entreprise, la refonte des processus et l’IA."
  ],
  "about.html": [
    "Erlend Hollebosch, oprichter van Grow Faster, brengt de aanpak van grote bedrijven naar kmo’s: klein starten, meten en uitbreiden met AI en automatisering.",
    "Erlend Hollebosch, fondateur de Grow Faster, apporte l’approche des grandes entreprises aux PME : commencer petit, mesurer et élargir avec l’IA et l’automatisation."
  ],
  "accessibility.html": [
    "Toegankelijkheidsverklaring van grow-faster.be: voorzieningen, bekende beperkingen en feedback.",
    "Déclaration d’accessibilité de grow-faster.be : dispositifs, limites connues et retour d’information."
  ],
  "privacy.html": [
    "Privacy- en cookiebeleid van grow-faster.be: gegevensgebruik en instellingen.",
    "Politique de confidentialité et de cookies de grow-faster.be : utilisation des données et paramètres."
  ],
  "terms.html": [
    "Gebruiksvoorwaarden voor de inhoud en hulpmiddelen van grow-faster.be.",
    "Conditions d’utilisation des contenus et des outils de grow-faster.be."
  ],
  "404.html": [
    "Pagina niet gevonden.",
    "Page introuvable."
  ]
};
  const originals = [];
  document.querySelectorAll('[aria-label],img[alt],iframe[title]').forEach(function (element) {
    ['aria-label', 'alt', 'title'].forEach(function (attribute) {
      const value = element.getAttribute(attribute);
      if (value && (names[value] || (window.I18N || {})[value])) originals.push({element, attribute, value});
    });
  });
  const originalDescription = document.querySelector('meta[name="description"]')?.content || '';
  const originalOgDescription = document.querySelector('meta[property="og:description"]')?.content || originalDescription;
  const pageName = location.pathname.split('/').pop() || 'index.html';
  function translated(value, language) {
    const variants = window.GF_SEI_I18N?.[value] || names[value] || (window.I18N || {})[value];
    return variants?.[localeIndex[language]] || value;
  }
  function sync() {
    const language = document.documentElement.lang.slice(0, 2);
    if (!languages[language]) return;
    originals.forEach(function (record) {
      record.element.setAttribute(record.attribute, translated(record.value, language));
    });
    const skip = document.querySelector('.skip-link');
    if (skip) skip.textContent = translated('Skip to main content', language);
    const burger = document.getElementById('burger');
    if (burger) burger.setAttribute('aria-label', translated(burger.getAttribute('aria-expanded') === 'true' ? 'Close menu' : 'Menu', language));
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = ogTitle.dataset[language] || document.title;
    const description = document.querySelector('meta[name="description"]');
    const localizedDescription = description?.dataset[language] || window.GF_SEI_I18N?.[originalDescription]?.[localeIndex[language]] || descriptions[pageName]?.[localeIndex[language]];
    if (description) description.content = localizedDescription || translated(originalDescription, language);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.content = localizedDescription || translated(originalOgDescription, language);
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.content = languages[language];
    const alternateLocales = Object.keys(languages).filter(function (code) { return code !== language; });
    document.querySelectorAll('meta[property="og:locale:alternate"]').forEach(function (meta, index) {
      if (alternateLocales[index]) meta.content = languages[alternateLocales[index]];
    });
  }
  sync();
  new MutationObserver(sync).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  const burger = document.getElementById('burger');
  if (burger) new MutationObserver(function () {
    const language = document.documentElement.lang.slice(0, 2);
    burger.setAttribute('aria-label', translated(burger.getAttribute('aria-expanded') === 'true' ? 'Close menu' : 'Menu', language));
  }).observe(burger, {attributes: true, attributeFilter: ['aria-expanded']});
})();

(function(){
  const frame=document.getElementById('ec-sim');if(!frame||!frame.dataset.src)return;
  const load=()=>{frame.src=frame.dataset.src;delete frame.dataset.src};
  // WebKit and Firefox can lose a footer click when scrolling starts the iframe
  // and its height changes between pointer down and up. Load it with the document.
  if(!('IntersectionObserver'in window)||CSS.supports('-webkit-hyphens','none')||CSS.supports('-moz-appearance','none')){load();return}
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){load();observer.disconnect()}},{rootMargin:'400px'});observer.observe(frame);
})();
