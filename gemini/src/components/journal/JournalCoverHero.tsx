import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { JOURNAL_COVER_IMAGE } from '../../data/executiveJournalContent';

interface JournalCoverHeroProps {
  onStartReading: (pageNumber: number) => void;
}

export function JournalCoverHero({ onStartReading }: JournalCoverHeroProps) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <section id="cover" aria-labelledby="article-title" className="bg-[#0a1e34] text-white">
      <div className="mx-auto max-w-[1440px] px-6 pt-10 pb-12 lg:px-14 lg:py-16">
        {/* Masthead Header Strip */}
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-b border-white/12 pb-4">
          <div className="flex items-baseline gap-3">
            <span className="text-xs font-semibold tracking-[0.12em] text-[#8bc5ff] uppercase">
              Grow Faster
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <p className="text-lg font-bold tracking-tight text-white">Executive Journal</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#b9cfe6]">
            <span>Maandblad · Nummer 1</span>
            <span aria-hidden="true">·</span>
            <time dateTime="2026-11" className="font-mono font-bold text-white tabular-nums">
              November 2026
            </time>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">33 pagina’s</span>
          </div>
        </div>

        {/* Cover Hero Split */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="mb-3 text-xs font-medium tracking-[0.12em] text-[#8bc5ff] uppercase">
              Strategie in uitvoering · Fictieve casus
            </p>

            <h1
              id="article-title"
              className="mb-5 max-w-[15ch] text-[clamp(2.3rem,4vw,4.2rem)] leading-[1.05] font-bold tracking-[-0.04em] text-white [text-wrap:balance]"
            >
              Veertien dagen gevraagd. Tien beschikbaar.
            </h1>

            <p className="mb-6 max-w-[46ch] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-[1.6] text-[#c8daee]">
              Elke maand onderzoekt het Executive Journal waarom de ene onderneming haar
              strategische belofte waarmaakt en de andere vastloopt. In november volgen we twee
              directies die dezelfde specialist dubbel hebben ingepland. Wie beslist welk project
              moet wijken?
            </p>

            {/* Editorial Lead Note (Van de redactie) */}
            <div
              id="editorial"
              className="mb-8 rounded-xl border border-white/12 bg-[#0f2847] p-5 text-sm leading-relaxed text-[#c8daee]"
            >
              <p id="redactie" className="mb-1 text-xs font-bold tracking-wide text-[#8bc5ff] uppercase">
                Van de redactie · Wie beslist wanneer twee beloften botsen?
              </p>
              <p>
                Vrijdag om negen uur staat de testploeg van de klant klaar. Bij bedrijf A kan ze
                beginnen. Bij bedrijf B moet ze een nieuwe datum zoeken. Lees hier alle 33 pagina’s
                van dossier tot directiebesluit.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onStartReading(4)}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#dcefff] px-6 py-3 text-[15px] font-bold text-[#102e50] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span>Lees de volledige editie (33 p.)</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href="/executive-journal/issue-2026-11.html#pagina-1"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-white/90 underline decoration-white/30 underline-offset-4 hover:text-[#8bc5ff]"
              >
                Begin op pagina 1
              </a>

              <a
                href="#inhoud"
                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white/90 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#8bc5ff] hover:decoration-[#8bc5ff]"
              >
                Bekijk de 5 hoofdstukken
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-white/15 bg-[#0f2847]">
              {imgErr ? (
                <div className="flex aspect-video h-full items-center justify-center p-8 text-center text-sm text-[#c8daee]">
                  CFO en programmadirecteur leggen op maandagochtend veertien gevraagde
                  specialistendagen naast tien beschikbare werkdagen.
                </div>
              ) : (
                <img
                  src={JOURNAL_COVER_IMAGE}
                  alt="CFO en programmadirecteur tussen 40 en 58 jaar bespreken op maandagochtend een bezettingstekort van 14 gevraagde tegenover 10 beschikbare dagen."
                  referrerPolicy="no-referrer"
                  onError={() => setImgErr(true)}
                  className="hero-settle aspect-video w-full object-cover lg:h-full"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Topic Anchor Bar */}
      <div className="border-t border-white/10 bg-[#0d2541]">
        <nav
          aria-label="Navigatie in het maandblad"
          className="mx-auto flex max-w-[1440px] items-center gap-6 overflow-x-auto px-6 py-3.5 text-xs font-semibold text-[#c8daee] lg:px-14"
        >
          {[
            ['#cover', 'Voorpagina'],
            ['#inhoud', 'In dit nummer (5 hoofdstukken)'],
            ['#lezer', 'Lees alle 33 pagina’s'],
            ['#contact', 'Bespreek uw overlap'],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline hover:underline-offset-4"
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
