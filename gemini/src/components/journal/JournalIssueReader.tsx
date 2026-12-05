import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  JOURNAL_CHAPTERS,
  JOURNAL_PAGES,
  type JournalPageEntry,
} from '../../data/executiveJournalContent';

interface JournalIssueReaderProps {
  activePage: number;
  onChangePage: (pageNumber: number) => void;
}

type FilterScope = 'alle' | JournalPageEntry['chapterId'];

export function JournalIssueReader({
  activePage,
  onChangePage,
}: JournalIssueReaderProps) {
  const [readMode, setReadMode] = useState<'single' | 'continuous'>('single');
  const [scope, setScope] = useState<FilterScope>('alle');

  const currentPageObj =
    JOURNAL_PAGES.find((p) => p.page === activePage) ?? JOURNAL_PAGES[0];

  const scopedPages =
    scope === 'alle'
      ? JOURNAL_PAGES
      : JOURNAL_PAGES.filter((p) => p.chapterId === scope);

  const progressPct = Math.round((currentPageObj.page / JOURNAL_PAGES.length) * 100);

  return (
    <section
      id="lezer"
      aria-labelledby="reader-heading"
      className="bg-white py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        {/* Top Controls Header */}
        <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[#0b2545]/12 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Volledige uitgave · Pagina 01 t/m 33
            </p>
            <h2
              id="reader-heading"
              className="text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Lees het Executive Journal
            </h2>
          </div>

          {/* Reading Mode Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Leesweergave"
              className="flex items-center gap-1 rounded-lg bg-[#edf4fc] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={readMode === 'single'}
                onClick={() => setReadMode('single')}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  readMode === 'single'
                    ? 'bg-[#0b2545] text-white'
                    : 'text-[#3c5676] hover:text-[#0b2545]'
                }`}
              >
                Pagina per pagina (1–33)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={readMode === 'continuous'}
                onClick={() => setReadMode('continuous')}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  readMode === 'continuous'
                    ? 'bg-[#0b2545] text-white'
                    : 'text-[#3c5676] hover:text-[#0b2545]'
                }`}
              >
                Doorlopend lezen
              </button>
            </div>
          </div>
        </div>

        {/* Single-Page Broadsheet Reader */}
        {readMode === 'single' ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left/Center Main Broadsheet Sheet */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#0b2545]/12 bg-[#f8fafc] p-6 lg:col-span-8 lg:p-12">
              <div>
                {/* Thin Progress Rail */}
                <div className="mb-8">
                  <div className="mb-2 flex items-center justify-between text-xs text-[#3c5676]">
                    <span className="font-semibold text-[#174b90]">{currentPageObj.chapter}</span>
                    <span className="font-mono font-bold text-[#0b2545] tabular-nums">
                      Pagina {String(currentPageObj.page).padStart(2, '0')} / 33 ({progressPct}%)
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-[#0b2545]/10">
                    <div
                      className="h-full rounded-full bg-[#174b90] transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Page Body (65ch optimal measure) */}
                <article className="max-w-[65ch]">
                  <h3 className="mb-6 text-[clamp(1.6rem,2.6vw,2.35rem)] leading-[1.12] font-bold tracking-[-0.03em] text-[#0b2545] [text-wrap:balance]">
                    {currentPageObj.title}
                  </h3>

                  <div className="space-y-5 text-[16px] leading-[1.75] text-[#243b55]">
                    {currentPageObj.paragraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  {/* Special Chapter Index Aid when inspecting Page 3 (Inhoud) */}
                  {currentPageObj.page === 3 && (
                    <ol className="mt-6 divide-y divide-[#0b2545]/10 border-t border-b border-[#0b2545]/10">
                      {JOURNAL_CHAPTERS.map((ch) => (
                        <li key={ch.id}>
                          <button
                            type="button"
                            onClick={() => onChangePage(ch.startPage)}
                            className="flex w-full items-baseline gap-4 py-3 text-left transition-colors hover:text-[#174b90]"
                          >
                            <span className="w-16 shrink-0 font-mono text-xs font-bold text-[#174b90] tabular-nums">
                              p. {ch.range}
                            </span>
                            <span className="text-sm font-bold text-[#0b2545]">{ch.title}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </article>
              </div>

              {/* Prev / Next Navigation Bar */}
              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#0b2545]/10 pt-6">
                <button
                  type="button"
                  disabled={currentPageObj.page <= 1}
                  onClick={() => onChangePage(Math.max(1, currentPageObj.page - 1))}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#0b2545]/15 bg-white px-5 py-2 text-sm font-bold text-[#0b2545] transition-colors hover:bg-[#edf4fc] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Vorige pagina</span>
                </button>

                <button
                  type="button"
                  disabled={currentPageObj.page >= 33}
                  onClick={() => onChangePage(Math.min(33, currentPageObj.page + 1))}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#174b90] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#0b2545] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Volgende pagina</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right Margin Page Navigator (All 33 pages accessible in 1 click) */}
            <aside
              aria-label="Bladwijzer alle 33 pagina's"
              className="rounded-2xl border border-[#0b2545]/10 bg-white p-5 lg:col-span-4"
            >
              <p className="mb-3 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                Snel naar pagina (01–33)
              </p>

              {/* Compact 1-33 Page Number Matrix */}
              <div className="mb-5 grid grid-cols-7 gap-1.5">
                {JOURNAL_PAGES.map((pg) => {
                  const isActive = pg.page === currentPageObj.page;
                  return (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => onChangePage(pg.page)}
                      aria-label={`Ga naar pagina ${pg.page}: ${pg.title}`}
                      aria-current={isActive ? 'page' : undefined}
                      className={`h-9 rounded-md font-mono text-xs font-bold tabular-nums transition-colors ${
                        isActive
                          ? 'bg-[#0b2545] text-white'
                          : 'bg-[#f8fafc] text-[#0b2545] hover:bg-[#edf4fc] hover:text-[#174b90]'
                      }`}
                    >
                      {String(pg.page).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>

              {/* Nearby Chapter Pages List */}
              <div className="border-t border-[#0b2545]/10 pt-4">
                <p className="mb-2.5 text-xs font-semibold text-[#3c5676]">
                  Pagina’s in dit onderdeel: {currentPageObj.chapter}
                </p>
                <ul className="space-y-1">
                  {JOURNAL_PAGES.filter((p) => p.chapterId === currentPageObj.chapterId).map(
                    (pg) => {
                      const isActive = pg.page === currentPageObj.page;
                      return (
                        <li key={pg.id}>
                          <button
                            type="button"
                            onClick={() => onChangePage(pg.page)}
                            className={`flex w-full items-baseline gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                              isActive
                                ? 'bg-[#edf4fc] font-bold text-[#174b90]'
                                : 'text-[#3c5676] hover:bg-[#f8fafc] hover:text-[#0b2545]'
                            }`}
                          >
                            <span className="shrink-0 font-mono font-bold tabular-nums">
                              {String(pg.page).padStart(2, '0')}
                            </span>
                            <span className="truncate">{pg.title}</span>
                          </button>
                        </li>
                      );
                    },
                  )}
                </ul>
              </div>
            </aside>
          </div>
        ) : (
          /* Continuous Long-Form Archive Reader */
          <div>
            {/* Chapter Scope Filter */}
            <div className="mb-8 flex flex-wrap items-center gap-1.5 rounded-lg bg-[#edf4fc] p-1">
              {[
                { id: 'alle' as const, label: 'Alle 33 pagina’s' },
                { id: 'cover' as const, label: 'Voorpagina & Redactie (1–3)' },
                { id: 'ch1' as const, label: 'H1: Belofte (4–10)' },
                { id: 'ch2' as const, label: 'H2: Mandaat (11–16)' },
                { id: 'ch3' as const, label: 'H3: Procesdata (17–23)' },
                { id: 'ch4' as const, label: 'H4: Drie opties (24–30)' },
                { id: 'ch5' as const, label: 'H5: Directietafel (31–33)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScope(tab.id)}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    scope === tab.id
                      ? 'bg-[#0b2545] text-white'
                      : 'text-[#3c5676] hover:text-[#0b2545]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#0b2545]/12 rounded-2xl border border-[#0b2545]/12 bg-[#f8fafc] px-6 lg:px-12">
              {scopedPages.map((pg) => (
                <article
                  key={pg.id}
                  id={pg.id}
                  className="grid grid-cols-1 gap-4 py-10 lg:grid-cols-12 lg:gap-10"
                >
                  <div className="lg:col-span-3">
                    <p className="font-mono text-xs font-bold text-[#174b90] tabular-nums">
                      Pagina {String(pg.page).padStart(2, '0')} / 33
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#3c5676]">{pg.chapter}</p>
                  </div>
                  <div className="max-w-[65ch] lg:col-span-9">
                    <h3 className="mb-4 text-2xl font-bold tracking-tight text-[#0b2545]">
                      {pg.title}
                    </h3>
                    <div className="space-y-4 text-[16px] leading-[1.72] text-[#243b55]">
                      {pg.paragraphs.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
