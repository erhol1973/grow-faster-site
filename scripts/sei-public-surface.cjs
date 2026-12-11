'use strict';

const fs = require('node:fs');
const path = require('node:path');

const blogPages = [
  'blog/index.html',
  'blog/welk-project-zet-u-stil/index.html',
  'blog/wie-mag-beslissen/index.html',
  'blog/wat-uw-procedure-niet-laat-zien/index.html',
  'fr/blog/index.html',
  'fr/blog/quel-projet-mettre-en-pause/index.html',
  'fr/blog/qui-peut-repondre-au-client/index.html',
  'fr/blog/ce-que-votre-procedure-ne-montre-pas/index.html',
  'en/blog/index.html',
  'en/blog/which-project-should-you-pause/index.html',
  'en/blog/who-can-give-the-customer-an-answer/index.html',
  'en/blog/what-your-procedure-leaves-out/index.html',
  'blog/marge-herstellen/index.html',
  'blog/ai-naar-operationeel-resultaat/index.html',
  'blog/opschalen-zonder-terugval/index.html',
  'fr/blog/retablir-la-marge/index.html',
  'fr/blog/ia-vers-resultats-operationnels/index.html',
  'fr/blog/deployer-sans-perdre-les-gains/index.html',
  'en/blog/recover-operating-margin/index.html',
  'en/blog/turn-ai-investment-into-results/index.html',
  'en/blog/scale-without-losing-gains/index.html',
];

const commercialPages = [
  'diensten/index.html',
  'expertise/index.html',
  'visie/index.html',
  'fr/services/index.html',
  'fr/expertise/index.html',
  'fr/vision/index.html',
  'en/services/index.html',
  'en/expertise/index.html',
  'en/vision/index.html',
  'fr/contact/index.html',
  'en/contact/index.html',
];

const approachDetails = [
  'framework/volledige-aanpak/index.html',
  'fr/framework/demarche-complete/index.html',
  'en/framework/full-approach/index.html',
];

const perspectivePages = [
  'inzichten/index.html',
  'fr/perspectives/index.html',
  'en/perspectives/index.html',
];

const toolPages = [
  'tools/index.html',
  'tools/prioriteitenkompas/index.html',
  'tools/kmo-ai-kompas/index.html',
  'tools/orion/index.html',
  'fr/outils/index.html',
  'fr/outils/boussole-des-priorites/index.html',
  'en/tools/index.html',
  'en/tools/priority-compass/index.html',
];

const orionToolAssets = [
  'assets/orion-demo.js',
  'assets/orion-demo.css',
  'assets/orion-film-controls.js',
  'img/og-orion-nl.jpg',
  'img/orion-demo-vragenlijsten-detail.webp',
  'img/orion-kwaliteit-vragenlijst-480.webp',
  'img/orion-kwaliteit-vragenlijst-960.webp',
  'img/orion-demo-bronnen-verlopen-detail.webp',
  'img/orion-demo-logboek-detail.webp',
  'img/orion-werking-nl.webp',
  'media/hero-home-1280.mp4',
  'media/hero-home-1920.mp4',
  'media/orion-werking-nl.mp4',
  'media/orion-werking-nl-stil.mp4',
  'media/orion-voiceover-nl.mp4',
  'media/orion-voiceover-fr.mp4',
  'media/orion-voiceover-nl.vtt',
  'media/orion-voiceover-fr.vtt',
  'img/orion-werking-fr.webp',
];

const kmoAiKompasAssets = [
  'tools/kmo-ai-kompas/assets/AiActTriageModal-BsdW6IGk.js',
  'tools/kmo-ai-kompas/assets/CharterExportModal-BCLZ1t52.js',
  'tools/kmo-ai-kompas/assets/check-iEh1tf9V.js',
  'tools/kmo-ai-kompas/assets/CompetenciesPrepSection-qHiwSebj.js',
  'tools/kmo-ai-kompas/assets/copy-DpJqbmkG.js',
  'tools/kmo-ai-kompas/assets/CurriculumSection-x52-nSz9.js',
  'tools/kmo-ai-kompas/assets/file-down-vuvw3W3j.js',
  'tools/kmo-ai-kompas/assets/grow-faster-logo-CLPcey_D.png',
  'tools/kmo-ai-kompas/assets/hero_flemish_sme_1796459559366-DFliZn2_.jpg',
  'tools/kmo-ai-kompas/assets/ImplementationRoadmapSection-B0uWXzYp.js',
  'tools/kmo-ai-kompas/assets/index-BmGo135v.js',
  'tools/kmo-ai-kompas/assets/index-qZUN84_7.css',
  'tools/kmo-ai-kompas/assets/NinetyDayLogModal-BFPRtPle.js',
  'tools/kmo-ai-kompas/assets/PlanBuilderSection-Bz3HHRL3.js',
  'tools/kmo-ai-kompas/assets/plus-Kd9y7Jq1.js',
  'tools/kmo-ai-kompas/assets/ProcessReadinessSection-BhcOHBJn.js',
  'tools/kmo-ai-kompas/assets/triangle-alert-EBdHzwfj.js',
  'tools/kmo-ai-kompas/assets/VendorChecklistModal-DRkE_4yE.js',
  'tools/kmo-ai-kompas/assets/workshop_team_training_1796459561027-DTLyBx1l.jpg',
];

const publicFiles = [
  ...kmoAiKompasAssets,
  ...toolPages,
  ...orionToolAssets,
  'assets/priority-compass.css', 'assets/priority-compass.js', 'img/grow-faster-kompas.webp',
  ...perspectivePages,
  'assets/sei-structure.css', 'assets/sei-structure.js',
  ...approachDetails,
  ...commercialPages,
  '.nojekyll', 'CNAME', '404.html', 'index.html', 'fr/index.html', 'en/index.html',
  'favicon.ico', 'img/favicon.svg', 'img/grow-faster-logo-light.svg', 'img/grow-faster-logo-dark.svg', 'img/grow-faster-officieel.webp',
  'assets/sei-route-actions.css', 'assets/sei-shell.css', 'assets/sei-navigation.js', 'assets/sei-homepage.css', 'assets/sei-home-language.js',
  'assets/gf-navigation.css', 'assets/gf-navigation.js',
  'assets/fonts/hanken-grotesk-latin.woff2', 'assets/fonts/hanken-grotesk-OFL.txt',
  'img/sei-strategie-atomium.webp', 'img/sei-strategie-atomium-760.webp',
  'img/sei-boardroom.webp', 'img/sei-review.webp', 'img/sei-discussion.webp',
  'img/sei-fr-boardroom.webp',
  'img/sei-fr-review.webp',
  'img/sei-fr-discussion.webp',
  'img/sei-en-boardroom.webp',
  'img/sei-en-review.webp',
  'img/sei-en-discussion.webp',
  'framework/index.html',
  'img/grow-faster-operating-model.webp',
  'img/grow-faster-operating-model-fr.webp',
  'img/grow-faster-operating-model-en.webp',
  'img/framework-nl-dialogue.webp',
  'img/framework-nl-evidence.webp',
  'img/framework-nl-decision.webp',
  'fr/framework/index.html',
  'img/framework-fr-dialogue.webp',
  'img/framework-fr-evidence.webp',
  'img/framework-fr-decision.webp',
  'en/framework/index.html',
  'img/framework-en-dialogue.webp',
  'img/framework-en-evidence.webp',
  'img/framework-en-decision.webp',
  'assets/sei-framework.css', 'assets/framework-decision-flow.css',
  'assets/sei-evidence.css',
  'assets/cms-config.js',
  'assets/sei-journal-edition.css',
  'assets/sei-journal-reader.css', 'assets/sei-journal-reader.js',
  'executive-journal/index.html',
  'executive-journal/issue-2026-11.html',
  'fr/executive-journal/index.html',
  'en/executive-journal/index.html',
  'img/executive-journal-2026-11-01.webp',
  'img/executive-journal-2026-11-02.webp',
  'img/executive-journal-2026-11-03.webp',
  'img/executive-journal-2026-11-04.webp',
  'img/executive-journal-2026-11-05.webp',
  'img/executive-journal-2026-11-06.webp',
  'img/executive-journal-2026-11-07.webp',
  'img/executive-journal-2026-11-08.webp',
  'img/executive-journal-2026-11-09.webp',
  'img/executive-journal-2026-11-10.webp',
  'img/executive-journal-2026-11-11.webp',
  'img/executive-journal-2026-11-12.webp',
  'img/journal-en-1.webp',
  'img/journal-en-2.webp',
  'img/journal-en-3.webp',
  'img/journal-fr-1.webp',
  'img/journal-fr-2.webp',
  'img/journal-fr-3.webp',
  'img/journal-nl-1.webp',
  'img/journal-nl-2.webp',
  'img/journal-nl-3.webp',
  'uitvoering-resultaat/index.html',
  'fr/uitvoering-resultaat/index.html',
  'en/uitvoering-resultaat/index.html',
  'img/result-nl-1.webp',
  'img/result-nl-2.webp',
  'img/result-nl-3.webp',
  'img/result-fr-1.webp',
  'img/result-fr-2.webp',
  'img/result-fr-3.webp',
  'img/result-en-1.webp',
  'img/result-en-2.webp',
  'img/result-en-3.webp',
  'process-mining/index.html',
  'fr/process-mining/index.html',
  'en/process-mining/index.html',
  'img/pm-nl-1.webp',
  'img/pm-nl-2.webp',
  'img/pm-nl-3.webp',
  'img/pm-fr-1.webp',
  'img/pm-fr-2.webp',
  'img/pm-fr-3.webp',
  'img/pm-en-1.webp',
  'img/pm-en-2.webp',
  'img/pm-en-3.webp',
  'diagnose/index.html',
  'over-grow-faster/index.html',
  'faq/index.html',
  'contact/index.html',
  'assets/sei-content.css',
  'assets/sei-challenges.css',
  'uitdagingen/index.html', 'fr/defis/index.html', 'en/challenges/index.html',
  'assets/sei-process-map.css',
  'assets/sei-contact.js',
  'img/sei-diagnose-1.webp',
  'img/sei-diagnose-2.webp',
  'img/sei-diagnose-3.webp',
  'img/sei-over-grow-faster-1.webp',
  'img/sei-over-grow-faster-2.webp',
  'img/sei-over-grow-faster-3.webp',
  'img/sei-faq-1.webp',
  'img/sei-faq-2.webp',
  'img/sei-faq-3.webp',
  'img/sei-contact-1.webp',
  'img/sei-contact-2.webp',
  'img/sei-contact-3.webp',
  'assets/sei-blog.css', ...blogPages,
  'img/blog-executive-nl-growth-capacity.webp',
  'img/blog-executive-nl-customer-answer.webp',
  'img/blog-executive-nl-delivery-handoff.webp',
  'img/blog-executive-nl-operating-margin.webp',
  'img/blog-executive-nl-ai-review.webp',
  'img/blog-executive-nl-scaling-trial.webp',
  'img/blog-executive-fr-growth-capacity.webp',
  'img/blog-executive-fr-customer-answer.webp',
  'img/blog-executive-fr-delivery-handoff.webp',
  'img/blog-executive-fr-operating-margin.webp',
  'img/blog-executive-fr-ai-review.webp',
  'img/blog-executive-fr-scaling-trial.webp',
  'img/blog-executive-en-growth-capacity.webp',
  'img/blog-executive-en-customer-answer.webp',
  'img/blog-executive-en-delivery-handoff.webp',
  'img/blog-executive-en-operating-margin.webp',
  'img/blog-executive-en-ai-review.webp',
  'img/blog-executive-en-scaling-trial.webp',
  'robots.txt', 'sitemap.xml',
];

const retiredRoutes = [
  '/sei-preview/', '/fr/sei-preview/', '/en/sei-preview/',
  '/home-archief.html', '/orion.html', '/fr/orion/', '/automatisering.html',
  '/oplossingen.html', '/coherence.html', '/training.html', '/journal.html',
  '/journal-fr.html', '/insights.html', '/insights-ai-pilot.html', '/afspraak.html',
  '/about.html', '/privacy.html', '/admin.html', '/admin-afspraken.html',
  '/workshop.html', '/books.html', '/boek/', '/executive-radar/', '/baies-dev/',
];

function hasRetiredPositioning(file, text) {
  const isExternal = href => {
    if (!URL.canParse(href)) return false;
    const {hostname, username, password, protocol} = new URL(href);
    return protocol === 'https:' && !username && !password && !/(?:^|\.)grow-faster\.be\.?$/i.test(hostname);
  };
  if (file.endsWith('.html')) {
    // Match editorial copy and site routes, independently of external citation URL paths.
    text = text.replace(/<a\b[^>]*>/gi, tag => tag.replace(
      /(\s+href\s*=\s*)(["'])(https?:\/\/[^"']+)\2/i,
      (attribute, prefix, quote, href) => {
        if (!URL.canParse(href)) return attribute;
        const {hostname, username, password} = new URL(href);
        return username || password || /(?:^|\.)grow-faster\.be\.?$/i.test(hostname)
          ? attribute : prefix + quote + quote;
      }
    ));
  }
  if (/^assets\/gemini\/[\w.-]+\.js$/.test(file)) {
    // The bundled citation data has the same external URL exception as HTML links.
    text = text.replace(/(\burl:)(["'`])(https:\/\/[^"'\x60\s]+)\2/g,
      (field, prefix, quote, href) => isExternal(href) ? prefix + quote + quote : field);
  }
  // Orion (incl. the term "vragenlijsten") was reactivated as a published Tools entry (GF Orion reactivation);
  // the rest of the retired product-positioning vocabulary stays banned from the public SEI surface.
  const retiredCopy = /\b(?:maandelijks magazine|workflow[- ]automatisering|bedrijfsontwikkeling|training|insights|pilotgesprek)\b/i;
  return retiredCopy.test(text);
}

function assertSeiPublicSurface(root, extraFiles = []) {
  if (extraFiles.some(file => !/^(?:assets\/gemini\/[\w.-]+\.(?:css|js)|img\/gemini\/[\w.-]+\.webp)$/.test(file))) {
    throw Error('Unexpected Gemini publication path');
  }
  const actual = fs.readdirSync(root, {recursive:true, withFileTypes:true})
    .filter(entry => !entry.isDirectory())
    .map(entry => path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'))
    .sort();
  const expected = [...publicFiles, ...extraFiles];
  if (JSON.stringify(actual) !== JSON.stringify(expected.sort())) {
    throw Error('Unexpected file set in SEI publication artifact');
  }

  for (const file of expected.filter(file => /\.(?:html|xml|css|js)$/.test(file))) {
    if (hasRetiredPositioning(file, fs.readFileSync(path.join(root, file), 'utf8'))) {
      throw Error('Retired positioning in SEI publication artifact: ' + file);
    }
  }
}

module.exports = {publicFiles, kmoAiKompasAssets, toolPages, blogPages, commercialPages, approachDetails, perspectivePages, retiredRoutes, assertSeiPublicSurface, hasRetiredPositioning};
