import { useEffect, useState } from 'react';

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
import { CHALLENGES_COPY, type Locale } from './data/uitdagingenLocales';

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

export function resolveRouteFromLocation(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const pathname = window.location.pathname.toLowerCase();
  if (pathname.includes('uitdagingen') || pathname.startsWith('/fr/defis/') || pathname.startsWith('/en/challenges/')) return 'uitdagingen';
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

export function resolveLocaleFromLocation(): Locale {
  if (typeof window === 'undefined') return 'nl';
  const match = /^\/(fr|en)\//.exec(window.location.pathname.toLowerCase());
  return (match?.[1] as Locale | undefined) ?? 'nl';
}

export default function App({ activeRoute = resolveRouteFromLocation(), locale = 'nl' }: { activeRoute?: PageRoute; locale?: Locale }) {
  const challenges = CHALLENGES_COPY[locale];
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
    <div className="min-h-screen bg-white text-[#0b2545]">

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
            <ChallengesHero onSelectRoute={handleSelectChallengeRoute} t={challenges} />
            <StressTestSection activeTab={stressTestTab} onTabChange={setStressTestTab} t={challenges} />
            <SilentKillersSection t={challenges} />
            <DynamicCapabilitiesSection t={challenges} />
            <PortfolioBottlenecksSection
              selectedId={bottleneckId}
              onSelectId={setBottleneckId}
              t={challenges}
            />
            <DiagnosisFooterSection t={challenges} />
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
