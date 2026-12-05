import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { JOURNAL_CHAPTERS } from '../../data/inzichtenContent';

const JOURNAL_PHOTO = '/img/gemini/inzichten_journal_capacity_1796385616178.webp';

interface ExecutiveJournalSectionProps {
  onOpenJournal?: (page?: number) => void;
}

export function ExecutiveJournalSection({ onOpenJournal }: ExecutiveJournalSectionProps) {
  const [selectedChapter, setSelectedChapter] = useState(0);
  const [imgErr, setImgErr] = useState(false);

  const activeChapter = JOURNAL_CHAPTERS[selectedChapter];
  const firstPageOfActive = Number.parseInt(activeChapter.pages.split('–')[0], 10) || 1;

  return (
    <section
      id="executive-journal"
      aria-labelledby="journal-title"
      className="border-t border-[#0b2545]/10 bg-[#f8fafc] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        {/* Masthead Strip */}
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#0b2545]/12 pb-4">
          <div className="flex items-baseline gap-3">
            <span className="text-xs font-semibold tracking-[0.1em] text-[#174b90] uppercase">
              Grow Faster
            </span>
            <span aria-hidden="true" className="text-[#0b2545]/30">
              ·
            </span>
            <p className="text-lg font-bold tracking-tight text-[#0b2545]">Executive Journal</p>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium text-[#3c5676]">
            <span>Maandblad · Nummer 1</span>
            <span aria-hidden="true">·</span>
            <time dateTime="2026-11" className="font-mono font-bold text-[#0b2545] tabular-nums">
              November 2026
            </time>
            <span aria-hidden="true">·</span>
            <span>33 pagina’s</span>
          </div>
        </div>

        {/* Cover Feature Split */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc]">
              {imgErr ? (
                <div className="flex aspect-video h-full items-center justify-center p-8 text-center text-sm text-[#3c5676]">
                  Drie projectleiders bespreken een krappe planning van veertien gevraagde dagen
                  tegenover tien beschikbare werkdagen.
                </div>
              ) : (
                <img
                  src={JOURNAL_PHOTO}
                  alt="Drie directieleden tussen 40 en 58 jaar bespreken tien beschikbare werkdagen tegenover veertien gevraagde dagen op een glazen planningsbord."
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErr(true)}
                  className="aspect-video w-full object-cover lg:h-full"
                />
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
                Strategie in uitvoering · Fictieve casus
              </p>
              <h2
                id="journal-title"
                className="mb-4 max-w-[18ch] text-[clamp(1.85rem,3.1vw,2.85rem)] leading-[1.08] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
              >
                Veertien dagen gevraagd. Tien beschikbaar.
              </h2>
              <p className="mb-5 text-[15px] leading-[1.65] text-[#3c5676]">
                Elke maand onderzoekt het Executive Journal waarom de ene onderneming haar
                strategische belofte waarmaakt en de andere vastloopt. In november volgen we twee
                directies die dezelfde specialist dubbel hebben ingepland. Wie beslist welk project
                moet wijken?
              </p>
              <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                <p className="mb-1 text-xs font-bold text-[#174b90] uppercase">
                  Van de redactie · Wie beslist wanneer twee beloften botsen?
                </p>
                <p className="text-sm leading-relaxed text-[#3c5676]">
                  Vrijdag om negen uur staat de testploeg van de klant klaar. Bij het ene bedrijf
                  kan ze beginnen. Bij het andere moet ze een nieuwe datum zoeken. Beide directies
                  hadden tien dagen van dezelfde schaarse expertise te verdelen.
                </p>
              </div>
            </div>

            <div className="mt-6">
              {onOpenJournal ? (
                <button
                  type="button"
                  onClick={() => onOpenJournal(1)}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#174b90] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0b2545]"
                >
                  <span>Open de volledige editie (33 pagina’s)</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              ) : (
                <a
                  href="/executive-journal/issue-2026-11.html#pagina-1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#174b90] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0b2545]"
                >
                  <span>Open de volledige editie (33 pagina’s)</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Table of Contents */}
        <div className="mt-12 rounded-2xl border border-[#0b2545]/10 bg-white p-6 lg:p-8">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#0b2545]/10 pb-3">
            <h3 className="text-lg font-bold text-[#0b2545]">In dit nummer</h3>
            <span className="font-mono text-xs font-semibold text-[#3c5676] tabular-nums">
              5 hoofdstukken · p. 04–33
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <ol className="divide-y divide-[#0b2545]/10 lg:col-span-7">
              {JOURNAL_CHAPTERS.map((chapter, idx) => {
                const isSelected = selectedChapter === idx;
                return (
                  <li key={chapter.pages}>
                    <button
                      type="button"
                      onClick={() => setSelectedChapter(idx)}
                      className={`flex w-full items-baseline gap-4 py-3.5 text-left transition-colors ${
                        isSelected ? 'text-[#174b90]' : 'text-[#0b2545] hover:text-[#174b90]'
                      }`}
                    >
                      <span className="w-14 shrink-0 font-mono text-xs font-bold text-[#174b90] tabular-nums">
                        p. {chapter.pages}
                      </span>
                      <span className="text-sm font-bold">{chapter.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="flex flex-col justify-between rounded-xl border border-[#0b2545]/10 bg-[#edf4fc] p-6 lg:col-span-5">
              <div>
                <p className="mb-1 font-mono text-xs font-bold text-[#174b90] tabular-nums">
                  Pagina {activeChapter.pages}
                </p>
                <h4 className="mb-2 text-lg font-bold text-[#0b2545]">{activeChapter.title}</h4>
                <p className="text-sm leading-relaxed text-[#3c5676]">
                  {activeChapter.description}
                </p>
              </div>
              {onOpenJournal ? (
                <button
                  type="button"
                  onClick={() => onOpenJournal(firstPageOfActive)}
                  className="mt-5 inline-flex items-center gap-1.5 text-left text-sm font-bold text-[#174b90] underline underline-offset-4 hover:text-[#0b2545]"
                >
                  <span>Open vanaf pagina {firstPageOfActive}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              ) : (
                <a
                  href={activeChapter.anchorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#174b90] underline underline-offset-4 hover:text-[#0b2545]"
                >
                  <span>Open vanaf pagina {activeChapter.pages.split('–')[0]}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
