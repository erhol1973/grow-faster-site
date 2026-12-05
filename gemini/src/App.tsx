import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

// 01. Home
import { ExecutiveHero } from './components/ExecutiveHero';
import { BottleneckDiagnosis } from './components/BottleneckDiagnosis';
import { DecisionModelSection } from './components/DecisionModelSection';
import { EditorialCasesAndAbout } from './components/EditorialCasesAndAbout';
import { TechniquesBand } from './components/TechniquesBand';
import { ContactSection } from './components/ContactSection';

// 02. Uitdagingen
import { ChallengesHero } from './components/uitdagingen/ChallengesHero';
import { StressTestSection } from './components/uitdagingen/StressTestSection';
import { SilentKillersSection } from './components/uitdagingen/SilentKillersSection';
import { DynamicCapabilitiesSection } from './components/uitdagingen/DynamicCapabilitiesSection';
import { PortfolioBottlenecksSection } from './components/uitdagingen/PortfolioBottlenecksSection';
import { DiagnosisFooterSection } from './components/uitdagingen/DiagnosisFooterSection';
import type { ExecutiveRoute } from './data/uitdagingenContent';

// 03. Diensten
import { ServicesHero } from './components/diensten/ServicesHero';
import { DiagnosisStartSection } from './components/diensten/DiagnosisStartSection';
import { DecisionNoteSection } from './components/diensten/DecisionNoteSection';
import { ErpCaseSection } from './components/diensten/ErpCaseSection';
import { FitAndContactSection } from './components/diensten/FitAndContactSection';

// 04. Werkwijze (Framework)
import { FrameworkHero } from './components/framework/FrameworkHero';
import { DecisionPipelineSection } from './components/framework/DecisionPipelineSection';
import { ContextAndEvidenceSection } from './components/framework/ContextAndEvidenceSection';
import { DigitalizationDataBand } from './components/framework/DigitalizationDataBand';
import { FrameworkContactFooter } from './components/framework/FrameworkContactFooter';

// 05. Resultaten (Uitvoering & resultaat)
import { ResultatenHero } from './components/resultaten/ResultatenHero';
import { ErpCaseAndMandateSection } from './components/resultaten/ErpCaseAndMandateSection';
import { TrialBenchmarkAndDecisionSection } from './components/resultaten/TrialBenchmarkAndDecisionSection';
import { ProductivityDataAndSimulationBand } from './components/resultaten/ProductivityDataAndSimulationBand';
import { ResultatenContactFooter } from './components/resultaten/ResultatenContactFooter';

// 06. Inzichten
import { InzichtenHero } from './components/inzichten/InzichtenHero';
import { BlogDossiersSection } from './components/inzichten/BlogDossiersSection';
import { ExecutiveJournalSection } from './components/inzichten/ExecutiveJournalSection';
import { VisionAndNbbDataSection } from './components/inzichten/VisionAndNbbDataSection';
import { InzichtenContactFooter } from './components/inzichten/InzichtenContactFooter';

// 07. Executive Journal (Editie 2026-11 — 33 pagina's)
import { JournalCoverHero } from './components/journal/JournalCoverHero';
import { JournalChaptersGrid } from './components/journal/JournalChaptersGrid';
import { JournalIssueReader } from './components/journal/JournalIssueReader';
import { JournalContactFooter } from './components/journal/JournalContactFooter';

// 08. Tools & Prioriteitenkompas
import { ToolsHero } from './components/tools/ToolsHero';
import { PriorityCompassWorkspace } from './components/tools/PriorityCompassWorkspace';
import { CompassGuidanceAndFooter } from './components/tools/CompassGuidanceAndFooter';

export type PageRoute =
  | 'home'
  | 'uitdagingen'
  | 'diensten'
  | 'framework'
  | 'resultaten'
  | 'inzichten'
  | 'journal'
  | 'tools';

interface RouteMeta {
  id: PageRoute;
  path: string;
  label: string;
  title: string;
}

export const ROUTES: RouteMeta[] = [
  { id: 'home', path: '/', label: 'Home', title: 'Grow Faster · Strategy Execution Intelligence' },
  {
    id: 'uitdagingen',
    path: '/uitdagingen/',
    label: 'Uitdagingen',
    title: 'Uitdagingen · Wat staat strategische groei in de weg? | Grow Faster',
  },
  {
    id: 'diensten',
    path: '/diensten/',
    label: 'Diensten',
    title: 'Diensten · Strategische diagnose & beslisnota | Grow Faster',
  },
  {
    id: 'framework',
    path: '/framework/',
    label: 'Werkwijze',
    title: 'Werkwijze · Van strategie naar besluit | Grow Faster',
  },
  {
    id: 'resultaten',
    path: '/uitvoering-resultaat/',
    label: 'Resultaten',
    title: 'Uitvoering & resultaat | Grow Faster',
  },
  {
    id: 'inzichten',
    path: '/inzichten/',
    label: 'Inzichten',
    title: 'Inzichten · Blog, Journal & Visie | Grow Faster',
  },
  {
    id: 'journal',
    path: '/executive-journal/',
    label: 'Executive Journal',
    title: 'Executive Journal · Editie 2026-11 (33 pagina’s) | Grow Faster',
  },
  {
    id: 'tools',
    path: '/tools/prioriteitenkompas/',
    label: 'Tools',
    title: 'Tools & Prioriteitenkompas | Grow Faster',
  },
];

const HEADER_ROUTES = ROUTES.filter(r => r.id !== 'journal').map(r => r.id === 'tools' ? {...r, path:'/tools/'} : r);

export function resolveRouteFromLocation(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const pathname = window.location.pathname.toLowerCase();
  if (pathname.includes('uitdagingen')) return 'uitdagingen';
  if (pathname.includes('diensten')) return 'diensten';
  if (pathname.includes('framework')) return 'framework';
  if (pathname.includes('uitvoering-resultaat') || pathname.includes('resultaten')) {
    return 'resultaten';
  }
  if (pathname.includes('executive-journal')) return 'journal';
  if (pathname.includes('inzichten')) return 'inzichten';
  if (pathname.includes('tools') || pathname.includes('prioriteitenkompas')) return 'tools';
  return 'home';
}

export default function App({ activeRoute = resolveRouteFromLocation(), locales = [] }: { activeRoute?: PageRoute; locales?: { href: string; language: string; label: string }[] }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [journalPage, setJournalPage] = useState<number>(4);
  const [stressTestTab, setStressTestTab] = useState<'haalbaarheid' | 'opschalen'>('haalbaarheid');
  const [bottleneckId, setBottleneckId] = useState<string>('prioriteiten');
  useEffect(() => {
    if (activeRoute !== 'uitdagingen') return;
    const selectFragment = () => {
      if (window.location.hash === '#opschalen') setStressTestTab('opschalen');
      if (window.location.hash === '#haalbaarheid') setStressTestTab('haalbaarheid');
    };
    selectFragment();
    window.addEventListener('hashchange', selectFragment);
    return () => window.removeEventListener('hashchange', selectFragment);
  }, [activeRoute]);

  const handleSelectChallengeRoute = (route: ExecutiveRoute) => {
    if (route.id === 'marge') {
      setStressTestTab('opschalen');
    }
    if (route.targetBottleneckId) {
      setBottleneckId(route.targetBottleneckId);
    }
    const targetId = route.targetSection.replace(/^#/, '');
    window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 20);
  };

  const handleOpenJournalFromInsights = (page = 1) => {
    window.location.assign('/executive-journal/#pagina-' + page);
  };

  useEffect(() => {
    if (activeRoute !== 'journal') return;
    const openPage = () => {
      const match = /^#pagina-(\d+)$/.exec(window.location.hash);
      if (!match) return;
      const page = Number(match[1]);
      if (page < 1 || page > 33) return;
      setJournalPage(page);
      document.getElementById('lezer')?.scrollIntoView();
    };
    openPage();
    window.addEventListener('hashchange', openPage);
    return () => window.removeEventListener('hashchange', openPage);
  }, [activeRoute]);

  const handleJumpJournalPage = (pageNumber: number) => {
    setJournalPage(pageNumber);
    const readerEl = document.getElementById('lezer');
    if (readerEl) {
      readerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0b2545]"><a className="skip-link" href="#top">Naar de inhoud</a>
      {/* Sticky Top Bar — Single-row 3-zone contract */}
      <header onKeyDown={event => {
        if (event.key !== 'Escape' || !mobileMenuOpen) return;
        event.preventDefault();
        setMobileMenuOpen(false);
        event.currentTarget.querySelector<HTMLButtonElement>('#mobile-menu-toggle')?.focus();
      }} className="sticky top-0 z-40 border-b border-white/10 bg-[#0b2545]/95 text-white backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-6 py-3.5 lg:px-14">
          <a
            href="/"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-white"
            >
              <rect x="2" y="13" width="4" height="8" rx="1" fill="currentColor" opacity="0.5" />
              <rect x="9" y="8" width="4" height="13" rx="1" fill="currentColor" opacity="0.78" />
              <rect x="16" y="3" width="4" height="18" rx="1" fill="#84cbff" />
            </svg>
            <span>Grow Faster</span>
          </a>

          <nav
            id="site-menu"
            aria-label="Hoofdmenu"
            className="hidden items-center gap-6 text-sm font-medium text-[#d4e4f4] xl:flex"
          >
            {HEADER_ROUTES.map((item) => {
              const isCurrent =
                activeRoute === item.id ||
                (activeRoute === 'journal' && item.id === 'inzichten');
              return (
                <a
                  key={item.id} href={item.path}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                    isCurrent
                      ? 'font-bold text-white underline decoration-[#84cbff] decoration-2 underline-offset-8'
                      : 'hover:underline hover:underline-offset-4'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a className="whitespace-nowrap rounded-full bg-[#174b90] px-4 py-2 font-semibold text-white" href="/contact/">Bespreek uw strategisch doel</a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <nav aria-label="Talen" className="flex gap-2 text-xs">
              {locales.map(locale => <a key={locale.language} className="inline-grid min-h-11 min-w-8 place-items-center" href={locale.href} hrefLang={locale.language} lang={locale.language}>{locale.label}</a>)}
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Sluit menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              id="mobile-menu-toggle"
              aria-controls={mobileMenuOpen ? 'mobile-site-menu' : undefined}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10 xl:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-site-menu"
            aria-label="Mobiel menu"
            className="border-t border-white/10 bg-[#0b2545] px-6 py-4 xl:hidden"
          >
            <div className="flex flex-col gap-1">
                {HEADER_ROUTES.map((item) => {
                const isCurrent = activeRoute === item.id ||
                  (activeRoute === 'journal' && item.id === 'inzichten');
                return (
                  <a
                    key={item.id} href={item.path}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`flex min-h-[48px] items-center rounded-lg px-3 text-left text-sm font-medium ${
                      isCurrent
                        ? 'bg-white/12 font-bold text-[#84cbff]'
                        : 'text-white hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <a href="/contact/"
                className="mt-2 flex min-h-[48px] items-center justify-center rounded-full bg-[#dcefff] px-4 text-sm font-bold text-[#102e50]"
              >
                Bespreek uw strategisch doel
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* Active Page Content */}
      <main id="top" tabIndex={-1}>
        {activeRoute === 'home' && (
          <>
            <ExecutiveHero />
            <BottleneckDiagnosis />
            <DecisionModelSection />
            <EditorialCasesAndAbout />
            <TechniquesBand />
            <ContactSection />
          </>
        )}

        {activeRoute === 'uitdagingen' && (
          <>
            <ChallengesHero onSelectRoute={handleSelectChallengeRoute} />
            <StressTestSection activeTab={stressTestTab} onTabChange={setStressTestTab} />
            <SilentKillersSection />
            <DynamicCapabilitiesSection />
            <PortfolioBottlenecksSection
              selectedId={bottleneckId}
              onSelectId={setBottleneckId}
            />
            <DiagnosisFooterSection />
          </>
        )}

        {activeRoute === 'diensten' && (
          <>
            <ServicesHero />
            <DiagnosisStartSection />
            <DecisionNoteSection />
            <ErpCaseSection />
            <FitAndContactSection />
          </>
        )}

        {activeRoute === 'framework' && (
          <>
            <FrameworkHero />
            <DecisionPipelineSection />
            <ContextAndEvidenceSection />
            <DigitalizationDataBand />
            <FrameworkContactFooter />
          </>
        )}

        {activeRoute === 'resultaten' && (
          <>
            <ResultatenHero />
            <ErpCaseAndMandateSection />
            <TrialBenchmarkAndDecisionSection />
            <ProductivityDataAndSimulationBand />
            <ResultatenContactFooter />
          </>
        )}

        {activeRoute === 'inzichten' && (
          <>
            <InzichtenHero />
            <BlogDossiersSection />
            <ExecutiveJournalSection onOpenJournal={handleOpenJournalFromInsights} />
            <VisionAndNbbDataSection />
            <InzichtenContactFooter />
          </>
        )}

        {activeRoute === 'journal' && (
          <>
            <JournalCoverHero onStartReading={handleJumpJournalPage} />
            <JournalChaptersGrid
              activePage={journalPage}
              onSelectPage={handleJumpJournalPage}
            />
            <JournalIssueReader activePage={journalPage} onChangePage={setJournalPage} />
            <JournalContactFooter />
          </>
        )}

        {activeRoute === 'tools' && (
          <>
            <ToolsHero />
            <PriorityCompassWorkspace />
            <CompassGuidanceAndFooter />
          </>
        )}
      </main>

      {/* Unified Sitemap & Production ZIP Export Bar */}
      <aside
        aria-label="Meer van Grow Faster"
        className="border-t border-[#0b2545]/10 bg-[#0b2545] text-white print:hidden"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-5 px-6 py-6 lg:flex-row lg:items-center lg:px-14">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#8bc5ff] uppercase">
              Grow Faster
            </p>
            <nav aria-label="Voetnavigatie website" className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
              {ROUTES.map((r) => (
                <a
                  key={r.id} href={r.path}
                  className={`transition-colors hover:text-white ${
                    activeRoute === r.id
                      ? 'font-bold text-[#84cbff] underline underline-offset-4'
                      : 'text-[#c8daee]'
                  }`}
                >
                  {r.label}
                </a>
              ))}
              <a href="/tools/">Alle tools</a>
              <a href="/contact/">Contact</a>
              <a href="/contact/#gegevens">Privacy bij contact</a>
            </nav>
          </div>

        </div>
      </aside>
    </div>
  );
}
