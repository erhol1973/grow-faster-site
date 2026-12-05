import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { INSIGHT_PILLARS } from '../../data/inzichtenContent';

const HERO_IMAGE = '/img/gemini/inzichten_hero_editorial_1796385614625.webp';

export function InzichtenHero() {
  const [imgErr, setImgErr] = useState(false);

  return (
    <section aria-labelledby="perspectives-title" className="bg-[#0a1e34] text-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-stretch gap-10 px-6 pt-12 pb-12 lg:grid-cols-12 lg:gap-14 lg:px-14 lg:py-20">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="mb-4 text-xs font-medium tracking-[0.12em] text-[#8bc5ff] uppercase">
            Inzichten · Praktijkvragen &amp; Executive Journal
          </p>

          <h1
            id="perspectives-title"
            className="mb-5 max-w-[16ch] text-[clamp(2.25rem,3.9vw,4.1rem)] leading-[1.06] font-bold tracking-[-0.04em] text-white [text-wrap:balance]"
          >
            Inzichten voor directieteams die keuzes willen toetsen
          </h1>

          <p className="mb-8 max-w-[46ch] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-[1.58] text-[#c8daee]">
            Lees zes praktijkvragen, de huidige Journal-editie en de visie achter onze werkwijze:
            hoe keuzes over strategie, processen en besluitvorming elkaar beïnvloeden.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#blog"
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#dcefff] px-6 py-3 text-[15px] font-bold text-[#102e50] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span>Bekijk de 6 praktijkvragen</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#executive-journal"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white/90 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#8bc5ff] hover:decoration-[#8bc5ff]"
            >
              Lees Executive Journal (november 2026)
            </a>
            <a href="#visie" className="inline-flex min-h-11 items-center text-sm font-semibold text-white/90 underline underline-offset-4">
              Visie in het kort
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full overflow-hidden rounded-2xl border border-white/15 bg-[#0f2847]">
            {imgErr ? (
              <div className="flex aspect-video h-full items-center justify-center p-8 text-center text-sm text-[#c8daee]">
                Directieteam bespreekt strategische executie-uitgaven en praktijkcasussen in een
                vergaderzaal bij daglicht.
              </div>
            ) : (
              <img
                src={HERO_IMAGE}
                alt="Drie ervaren directieleden tussen 40 en 58 jaar bespreken het Executive Journal en beleidsdocumenten aan een vergadertafel."
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="hero-settle aspect-video w-full object-cover lg:h-full"
              />
            )}
          </div>
        </div>
      </div>

      {/* Three Pillar Quick Overview Strip below Hero */}
      <div className="border-t border-white/10 bg-[#0d2541]">
        <nav aria-label="Redactionele bestemmingen" className="structure-grid mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-white/10 px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-14">
          {INSIGHT_PILLARS.map((pillar) => (
            <a
              key={pillar.href}
              href={pillar.href}
              className="structure-card group flex flex-col justify-between py-5 transition-colors hover:bg-white/[0.03] md:px-6 md:first:pl-0 md:last:pr-0"
            >
              <div>
                <p className="mb-1 text-xs font-semibold text-[#8bc5ff]">{pillar.meta}</p>
                <h2 className="mb-1 flex items-center justify-between gap-2 text-base font-bold text-white group-hover:text-[#dcefff]">
                  <span>{pillar.title}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </h2>
                <p className="text-xs leading-relaxed text-[#b9cfe6]">{pillar.description}</p>
              </div>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
