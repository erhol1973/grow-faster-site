// Homepage copy. The texts and photos live in content/home/<language>.json so the sponsor can change them
// in the content editor (Pages CMS, see .pages.yml). This file only holds the structure: links, routes and
// labels for controls. Sponsor decision 12 Dec 2026.
import nlContent from '../../../content/home/nl.json';
import frContent from '../../../content/home/fr.json';
import enContent from '../../../content/home/en.json';

export type HomeLocale = 'nl' | 'fr' | 'en';

interface TitleText { title: string; text: string }
interface Section { kicker: string; title: string; text: string }
interface PhotoSection extends Section { photo?: string; photoAlt?: string }
interface Method { title: string; lead: string; description: string; question: string; outcome: string; linkLabel?: string }

export interface HomeContent {
  hero: { kicker: string; title: string; lead: string; action: string; photoAlt: string };
  pillars: TitleText[];
  questions: Section;
  approach: PhotoSection;
  case: PhotoSection;
  about: PhotoSection & { points: TitleText[] };
  techniques: { kicker: string; title: string; methods: Method[] };
  contact: Section & { mailPrompt: string; audience: string; card: string; form: string };
}

interface HomeStructure {
  home: string;
  nav: [string, string][];
  intake: string;
  pause: string;
  caseLinks: [string, string][];
  readLabel: string;
  readLinks: [string, string][];
  labels: { technique: string; question: string; result: string };
  contactLinks: [string, string][];
  footer: { label: string; extra: [string, string][] };
  processMining: string;
}

export type HomeCopy = HomeStructure & HomeContent & {
  methods: (Method & { id: string; index: string; href?: string })[];
};

const METHOD_IDS = ['process-mining', 'systeemdenken', 'simulatie', 'ai-ml'];

const structure: Record<HomeLocale, HomeStructure> = {
  nl: {
    home: '/',
    nav: [['/', 'Home'], ['/uitdagingen/', 'Uitdagingen'], ['/diensten/', 'Diensten'], ['/framework/', 'Werkwijze'],
      ['/uitvoering-resultaat/', 'Resultaten'], ['/inzichten/', 'Inzichten'], ['/tools/', 'Tools']],
    intake: '/contact/#strategy-request',
    pause: 'Beweging pauzeren',
    caseLinks: [['#approach', 'Bekijk hoe de directie dit toetst →'], ['#contact', 'Bespreek een gelijkaardig vraagstuk']],
    readLabel: 'Verder lezen',
    readLinks: [['/blog/', 'Zes directievraagstukken'], ['/executive-journal/', 'Lees de huidige editie']],
    labels: { technique: 'Techniek', question: 'Directievraag', result: 'Concreet resultaat' },
    contactLinks: [['/diensten/#diagnose-start', 'Diagnose uitgelegd'], ['/contact/#gegevens', 'Hoe we uw gegevens gebruiken']],
    footer: {
      label: 'Voetnavigatie website',
      extra: [['/executive-journal/', 'Executive Journal'], ['/tools/prioriteitenkompas/', 'Prioriteitenkompas'], ['/contact/', 'Contact'], ['/contact/#gegevens', 'Privacy bij contact']],
    },
    processMining: '/process-mining/#procesbeeld',
  },
  fr: {
    home: '/fr/',
    nav: [['/fr/', 'Accueil'], ['/fr/defis/', 'Défis'], ['/fr/services/', 'Services'], ['/fr/framework/', 'Démarche'],
      ['/fr/uitvoering-resultaat/', 'Résultats'], ['/fr/perspectives/', 'Perspectives'], ['/fr/outils/', 'Outils']],
    intake: '/fr/contact/#strategy-request',
    pause: 'Mettre le mouvement en pause',
    caseLinks: [['#approach', 'Voir comment la direction le vérifie →'], ['#contact', 'Parler d’une question similaire']],
    readLabel: 'Pour aller plus loin',
    readLinks: [['/fr/blog/', 'Six défis pour la direction'], ['/fr/executive-journal/', 'Lire l’édition en cours']],
    labels: { technique: 'Méthode', question: 'Question de la direction', result: 'Résultat concret' },
    contactLinks: [['/fr/services/#diagnose-start', 'Le diagnostic expliqué']],
    footer: {
      label: 'Navigation de pied de page',
      extra: [['/fr/executive-journal/', 'Executive Journal'], ['/fr/outils/boussole-des-priorites/', 'Boussole des priorités'], ['/fr/contact/', 'Contact']],
    },
    processMining: '/fr/process-mining/#procesbeeld',
  },
  en: {
    home: '/en/',
    nav: [['/en/', 'Home'], ['/en/challenges/', 'Challenges'], ['/en/services/', 'Services'], ['/en/framework/', 'How we work'],
      ['/en/uitvoering-resultaat/', 'Results'], ['/en/perspectives/', 'Perspectives'], ['/en/tools/', 'Tools']],
    intake: '/en/contact/#strategy-request',
    pause: 'Pause motion',
    caseLinks: [['#approach', 'See how leadership tests this →'], ['#contact', 'Discuss a similar question']],
    readLabel: 'Further reading',
    readLinks: [['/en/blog/', 'Six leadership challenges'], ['/en/executive-journal/', 'Read the current issue']],
    labels: { technique: 'Method', question: 'Leadership question', result: 'Concrete result' },
    contactLinks: [['/en/services/#diagnose-start', 'The diagnosis explained']],
    footer: {
      label: 'Footer navigation',
      extra: [['/en/executive-journal/', 'Executive Journal'], ['/en/tools/priority-compass/', 'Priority compass'], ['/en/contact/', 'Contact']],
    },
    processMining: '/en/process-mining/#procesbeeld',
  },
};

/**
 * Turns a photo path from the content editor into the published file name under /img/gemini/.
 * Existing site photos keep their name; uploads in content/media are converted to content-<name>.webp at build time.
 */
export function photoFile(photo?: string): string {
  const value = (photo ?? '').trim().replace(/^\/+/, '');
  if (!value) return '';
  if (/^img\/gemini\/[\w.-]+\.webp$/.test(value)) return value.slice('img/gemini/'.length);
  const upload = /^content\/media\/(.+)\.(?:jpe?g|png|webp)$/i.exec(value);
  if (upload) return 'content-' + mediaSlug(upload[1]) + '.webp';
  throw new Error('Onbekend fotopad in de homepage-inhoud: ' + photo);
}

/** Same slug rule as scripts/content-media.mjs. */
export function mediaSlug(name: string): string {
  return name.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'foto';
}

function build(locale: HomeLocale, content: HomeContent): HomeCopy {
  const base = structure[locale];
  if (content.techniques.methods.length !== METHOD_IDS.length) {
    throw new Error('De homepage (' + locale + ') moet precies ' + METHOD_IDS.length + ' technieken hebben');
  }
  return {
    ...base,
    ...content,
    methods: content.techniques.methods.map((method, index) => ({
      ...method,
      id: METHOD_IDS[index],
      index: '0' + (index + 1),
      href: index === 0 && method.linkLabel ? base.processMining : undefined,
    })),
  };
}

export const HOME_COPY: Record<HomeLocale, HomeCopy> = {
  nl: build('nl', nlContent as HomeContent),
  fr: build('fr', frContent as HomeContent),
  en: build('en', enContent as HomeContent),
};
