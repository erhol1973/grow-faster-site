'use strict';

const {createHash} = require('node:crypto');
const {menus} = require('./sei-menu.cjs');
const {topics, staticTopics} = require('./site-navigation-topics.cjs');

const languages = {
  nl: {tag:'nl-BE', name:'Nederlands', home:'/', homeText:'Home', homeLabel:'Grow Faster startpagina', main:'Hoofdmenu', sections:'Rubrieken', sub:'Subnavigatie', switcher:'Talen'},
  fr: {tag:'fr-BE', name:'Français', home:'/fr/', homeText:'Accueil', homeLabel:'Accueil de Grow Faster', main:'Navigation principale', sections:'Rubriques', sub:'Navigation de rubrique', switcher:'Langues'},
  en: {tag:'en-GB', name:'English', home:'/en/', homeText:'Home', homeLabel:'Grow Faster home', main:'Main navigation', sections:'Sections', sub:'Section navigation', switcher:'Languages'},
};

// Challenges and the header call-to-action left the bar; contact stays reachable from page content.
const sections = ['services', 'approach', 'results', 'insights'];
const relatedRoutes = {
  services: ['/diagnose/', '/expertise/', '/process-mining/'],
  insights: ['/blog/', '/executive-journal/', '/vision/', '/visie/'],
};
// Tools no longer has a main-menu entry, but its own pages still cross-link to one another.
const toolsRoots = {nl: '/tools/', fr: '/fr/outils/', en: '/en/tools/'};
const toolsLabel = {nl: 'Tools', fr: 'Outils', en: 'Tools'};

const skipLabels = {nl:'Naar de inhoud', fr:'Aller au contenu', en:'Skip to content'};
const skip = (target = 'top', language = 'nl') => '<a class="gf-skip" href="#' + target + '">' + skipLabels[language] + '</a>';
const marker = '<!-- Shared site navigation -->';
const assets = ['assets/gf-navigation.css', 'assets/gf-navigation.js'];

const escape = value => value.replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[char]);

function assetTags(read) {
  const [css, js] = assets.map(asset => '/' + asset + '?v=' +
    createHash('sha256').update(read(asset)).digest('hex').slice(0, 12));
  return '<link rel="stylesheet" href="' + css + '">\n<script defer src="' + js + '"></script>';
}

function sectionIndex(items, route, language) {
  const localRoute = language === 'nl' ? route : route.slice(3);
  return items.findIndex(([href], index) => route.startsWith(href) ||
    relatedRoutes[sections[index]]?.some(prefix => localRoute.startsWith(prefix)));
}

function sectionLinks(route, parent, section, isStatic) {
  const linksFor = (path) => (isStatic ? staticTopics[path] : undefined) ?? topics[path] ?? [];
  const own = linksFor(route);
  // Insights and Tools keep sibling destinations visible on their child pages.
  const keepSiblings = (section === 'insights' || section === 'tools') && route !== '/tools/orion/';
  const inherited = parent && parent !== route && (keepSiblings || !own.length)
    ? linksFor(parent).map(([href, label]) => [href.startsWith('#') ? parent + href : href, label])
    : [];
  return [...new Map([...inherited, ...own].map(link => [link[0], link])).values()];
}

function routeTranslations(html) {
  const translations = {};
  for (const [, tag, href] of html.matchAll(/<link rel="alternate" hreflang="(nl|fr|en)(?:-[^"]+)?" href="([^"]+)"/g)) {
    const url = new URL(href);
    if (['grow-faster.be','www.grow-faster.be'].includes(url.hostname)) translations[tag] = url.pathname;
  }
  return translations;
}

function renderHeader(file, html, renderedContent) {
  const language = /^(fr|en)\//.exec(file)?.[1] ?? 'nl';
  const route = '/' + file.replace(/index\.html$/, '');
  const locale = languages[language];
  const items = menus[language].slice(0, -1);
  const index = sectionIndex(items, route, language);
  const toolsRoot = toolsRoots[language];
  const inTools = route.startsWith(toolsRoot);
  const parent = items[index]?.[0] ?? (inTools ? toolsRoot : undefined);
  const section = index === -1 && inTools ? 'tools' : sections[index];
  const translations = routeTranslations(html);
  if (route === '/tools/kmo-ai-kompas/') Object.assign(translations, {fr:'/fr/outils/', en:'/en/tools/'});
  const current = (value) => value ? ' aria-current="' + value + '"' : '';
  const link = (href, label, value = '') =>
    '<a href="' + escape(href) + '"' + current(value) + '>' + escape(label) + '</a>';
  const primary = items.map(([href, label]) =>
    link(href, label, href === route ? 'page' : href === parent ? 'true' : '')).join('');
  const homeCurrent = current(route === locale.home ? 'page' : '');
  const targets = new Set(Array.from((renderedContent ?? html).matchAll(/\bid="([^"]+)"/g), match => '#' + match[1]));
  const sublinks = sectionLinks(route, parent, section, renderedContent === undefined)
    .filter(([href]) => !href.startsWith('#') || targets.has(href));
  const pageLink = sublinks.find(([href]) => href === route)?.[0] ??
    sublinks.filter(([href]) => href.startsWith('/') && href.endsWith('/') && route.startsWith(href))
      .sort(([left], [right]) => right.length - left.length)[0]?.[0];
  const subtitle = index !== -1 ? locale.sub + ' · ' + items[index][1]
    : inTools ? locale.sub + ' · ' + toolsLabel[language] : locale.sub;
  const ribbon = sublinks.length
    ? '<div class="gf-ribbon"><nav class="gf-secondary" aria-label="' + escape(subtitle) + '">' +
      '<div class="gf-secondary-links">' + sublinks.map(([href, label]) =>
        link(href, label, href === pageLink ? href === route ? 'page' : 'true' : '')).join('') +
      '</div></nav></div>'
    : '';
  const switcher = Object.entries(languages).map(([code, target]) => {
    const href = code === language ? route : translations[code] ?? target.home;
    return '<a href="' + escape(href) + '" hreflang="' + target.tag + '" lang="' + target.tag +
      '" aria-label="' + target.name + '"' + (code === language ? ' aria-current="true"' : '') + '>' +
      code.toUpperCase() + '</a>';
  }).join('');

  return '<header class="gf-header">\n' +
    '<div class="gf-top"><div class="gf-bar"><div class="gf-leading">' +
    '<a class="gf-brand" href="' + locale.home + '" aria-label="' + locale.homeLabel + '">' +
    '<img src="/img/grow-faster-officieel.webp" alt="Grow Faster" width="216" height="43"></a>' +
    '<nav class="gf-primary" aria-label="' + locale.main + '">' +
    '<a class="gf-home" href="' + locale.home + '"' + homeCurrent + '>' + locale.homeText + '</a>' +
    primary + '</nav></div>' +
    '<div class="gf-actions">' +
    '<nav class="gf-languages" aria-label="' + locale.switcher + '">' + switcher + '</nav>' +
    '<details class="gf-drawer"><summary aria-label="Menu" aria-controls="gf-mobile-menu">' +
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M4 8h16m-16 8h16"/></svg></summary>' +
    '<nav id="gf-mobile-menu" aria-label="' + locale.sections + '">' +
    // On small screens Home sits in the menu with the sections instead of beside the logo.
    '<a href="' + locale.home + '"' + homeCurrent + '>' + locale.homeText + '</a>' + primary + '</nav></details>' +
    '</div></div></div>\n' + ribbon + '\n</header>';
}

function replaceNavigation(html, file, tags) {
  const header = renderHeader(file, html);
  const bodyHeader = /<header class="(?:top(?: sei-masthead)?|site-masthead)"[^>]*>[\s\S]*?<\/header>/;
  const legacyTopics = /<nav\b[^>]*class="[^"]*\bsei-topics\b[^"]*"[^>]*>[\s\S]*?<\/nav>/g;
  let result = html.replace(legacyTopics, '');
  if (bodyHeader.test(result)) {
    result = result.replace(bodyHeader, () => (file === 'tools/kmo-ai-kompas/index.html' ? skip('root') : '') + header);
  } else if (file === '404.html') {
    result = result.replace(/<body\b[^>]*>/, body => body + '\n' + skip() + header);
  } else if (file === 'executive-journal/issue-2026-11.html') {
    result = result.replace(/<body\b[^>]*>/, body => body + '\n' + skip('journal-spread') + header)
      .replace('id="journal-spread">', 'id="journal-spread" tabindex="-1">');
  } else {
    throw Error('Site header not found: ' + file);
  }
  return result.replace('</head>', () => marker + '\n' + tags + '\n</head>');
}

function integratedHeader(file, html, content) {
  const tags = html.split(marker + '\n')[1]?.split('\n</head>')[0];
  if (!tags) throw Error('Shared navigation assets missing: ' + file);
  const language = /^(fr|en)\//.exec(file)?.[1] ?? 'nl';
  return {tags, header: skip('top', language) + '\n' + renderHeader(file, html, content)};
}

module.exports = {assetTags, integratedHeader, replaceNavigation};
