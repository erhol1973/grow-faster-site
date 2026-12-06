import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { JOURNAL_CHAPTERS, JOURNAL_PAGES } from '../../data/executiveJournalContent';

interface JournalChaptersGridProps {
  activePage: number;
  onSelectPage: (pageNumber: number) => void;
}

export function JournalChaptersGrid({
  activePage,
  onSelectPage,
}: JournalChaptersGridProps) {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  return (
    <section
      id="inhoud"
      aria-labelledby="issue-contents"
      className="border-b border-[#0b2545]/10 bg-[#f8fafc] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Inhoud · Editie 2026-11
            </p>
            <h2
              id="issue-contents"
              className="max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              In dit nummer
            </h2>
          </div>
          <p className="max-w-lg text-[15px] leading-[1.6] text-[#3c5676]">
            Van de belofte aan de klant tot het besluit over de volgende migratie. Vijf hoofdstukken
            (33 pagina’s) volgen dezelfde keuze door de organisatie. Klik op een hoofdstuk of
            paginanummer om te lezen.
          </p>
        </div>

        <div className="space-y-6">
          {JOURNAL_CHAPTERS.map((chapter, idx) => {
            const chapterPages = JOURNAL_PAGES.filter((p) => p.chapterId === chapter.id);
            const hasErr = imgErrors[chapter.id];

            return (
              <article
                key={chapter.id}
                className="grid grid-cols-1 items-stretch gap-6 rounded-2xl border border-[#0b2545]/10 bg-white p-5 lg:grid-cols-12 lg:p-6"
              >
                {/* Unique Chapter Photo (shown strictly once across entire app) */}
                <div className="overflow-hidden rounded-xl border border-[#0b2545]/10 bg-[#edf4fc] lg:col-span-4">
                  {hasErr ? (
                    <div className="flex aspect-[4/3] h-full items-center justify-center p-6 text-center text-sm text-[#3c5676]">
                      {chapter.title} (p. {chapter.range})
                    </div>
                  ) : (
                    <img
                      src={chapter.image}
                      alt={chapter.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [chapter.id]: true }))
                      }
                      className="aspect-[4/3] w-full object-cover lg:h-full"
                    />
                  )}
                </div>

                {/* Chapter Details & Direct Page Buttons */}
                <div className="flex flex-col justify-between lg:col-span-8">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#3c5676]">
                      <span className="font-mono font-bold text-[#174b90] tabular-nums">
                        Hoofdstuk 0{idx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-semibold tabular-nums">
                        Pagina {chapter.range}
                      </span>
                    </div>

                    <h3 className="mb-2 text-xl font-bold tracking-tight text-[#0b2545]">
                      <a className="underline underline-offset-4" href={`/executive-journal/issue-2026-11.html#pagina-${chapterPages[0].page}`}>{chapter.title}</a>
                    </h3>
                    <p className="mb-5 max-w-[60ch] text-[15px] leading-relaxed text-[#3c5676]">
                      {chapter.summary}
                    </p>

                    {/* Clickable Page Links for Every Single Page in This Chapter */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {chapterPages.map((pg) => {
                        const isActive = activePage === pg.page;
                        return (
                          <button
                            key={pg.id}
                            type="button"
                            onClick={() => onSelectPage(pg.page)}
                            className={`flex items-baseline justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                              isActive
                                ? 'border-[#174b90] bg-[#edf4fc] text-[#0b2545]'
                                : 'border-[#0b2545]/10 bg-[#f8fafc] text-[#0b2545] hover:border-[#174b90]/40 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-baseline gap-2.5 min-w-0">
                              <span className="shrink-0 font-mono text-xs font-bold text-[#174b90] tabular-nums">
                                p.{String(pg.page).padStart(2, '0')}
                              </span>
                              <span className="truncate text-xs font-semibold">{pg.title}</span>
                            </div>
                            <ArrowRight
                              className="h-3.5 w-3.5 shrink-0 text-[#174b90]"
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
