'use strict';

const menus = {
  "nl": [
    [
      "/uitdagingen/",
      "Uitdagingen"
    ],
    [
      "/diensten/",
      "Diensten"
    ],
    [
      "/framework/",
      "Werkwijze"
    ],
    [
      "/uitvoering-resultaat/",
      "Resultaten"
    ],
    [
      "/inzichten/",
      "Inzichten"
    ],
    [
      "/tools/",
      "Tools"
    ],
    [
      "/contact/",
      "Bespreek uw strategisch doel"
    ]
  ],
  "fr": [
    [
      "/fr/defis/",
      "Défis"
    ],
    [
      "/fr/services/",
      "Services"
    ],
    [
      "/fr/framework/",
      "Démarche"
    ],
    [
      "/fr/uitvoering-resultaat/",
      "Résultats"
    ],
    [
      "/fr/perspectives/",
      "Perspectives"
    ],
    [
      "/fr/outils/",
      "Outils"
    ],
    [
      "/fr/contact/",
      "Parlons de votre objectif"
    ]
  ],
  "en": [
    [
      "/en/challenges/",
      "Challenges"
    ],
    [
      "/en/services/",
      "Services"
    ],
    [
      "/en/framework/",
      "How we work"
    ],
    [
      "/en/uitvoering-resultaat/",
      "Results"
    ],
    [
      "/en/perspectives/",
      "Perspectives"
    ],
    [
      "/en/tools/",
      "Tools"
    ],
    [
      "/en/contact/",
      "Discuss your strategic goal"
    ]
  ]
};

function renderSiteMenu(html, file) {
  const locale = /^(fr|en)\//.exec(file)?.[1] ?? 'nl';
  const route = '/' + file.replace(/index\.html$/, '');
  const home = locale === 'nl' ? '/' : '/' + locale + '/';
  const localRoute = locale === 'nl' ? route : route.slice(3);
  const homeLink = [home, locale === 'fr' ? 'Accueil' : 'Home'];
  const links = menus[locale];
  // Section landing pages own their existing deeper destinations.
  const parents = [
    [links[1][0], ['/diagnose/', '/expertise/', '/process-mining/']],
    [links[2][0], ['/framework/']],
    [links[5][0], ['/tools/', '/outils/']],
    [links[4][0], ['/blog/', '/executive-journal/', '/visie/', '/vision/']],
  ];
  const parent = parents.find(([, paths]) => paths.some(path => localRoute.startsWith(path)))?.[0];
  const items = [homeLink, ...links].map(([href, label]) => {
    const current = route === href ? ' aria-current="page"' : parent === href ? ' aria-current="true"' : '';
    const action = href === links.at(-1)[0] ? ' class="action"' : '';
    return '<a' + action + ' href="' + href + '"' + current + '>' + label + '</a>';
  }).join('');
  return html.replace(/(<nav class="sections" aria-label="[^"]+">)[\s\S]*?(<\/nav>)/,
    (match, start, end) => start + items + end);
}

module.exports = {menus, renderSiteMenu};
