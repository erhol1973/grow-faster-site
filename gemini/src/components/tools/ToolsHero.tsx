import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

const HERO_IMAGE = '/img/gemini/tools_hero_compass_1796386631107.webp';

export function ToolsHero() {
  const [imgErr, setImgErr] = useState(false);

  return (
    <section aria-labelledby="tools-title" className="bg-[#0a1e34] text-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-stretch gap-10 px-6 pt-12 pb-12 lg:grid-cols-12 lg:gap-14 lg:px-14 lg:py-20">
        {/* Left: Tools Hub & Prioriteitenkompas Proposition */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="mb-4 text-xs font-medium tracking-[0.12em] text-[#8bc5ff] uppercase">
            Tools · Hulpmiddelen voor directieteams
          </p>

          <h1
            id="tools-title"
            className="mb-5 max-w-[16ch] text-[clamp(2.25rem,3.9vw,4.1rem)] leading-[1.06] font-bold tracking-[-0.04em] text-white [text-wrap:balance]"
          >
            Prioriteitenkompas voor strategische focus
          </h1>

          <p className="mb-7 max-w-[46ch] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-[1.58] text-[#c8daee]">
            Welke doelstelling verdient nu uw aandacht? Vergelijk maximaal drie doelen op
            bedrijfsimpact en achterstand op plan, en kies één concrete ingreep voor de komende twee
            weken.
          </p>

          {/* Tools Hub Featured Instrument Summary */}
          <div className="mb-8 rounded-xl border border-white/12 bg-[#0f2847] p-5 text-sm text-[#c8daee]">
            <p className="mb-1 text-xs font-bold tracking-wide text-[#8bc5ff] uppercase">
              Instrument · Direct bruikbaar in het directieoverleg
            </p>
            <p className="leading-relaxed">
              Scoreberekening <span className="font-mono text-white">Impact × Achterstand</span> (1
              t/m 9), live 3×3 prioriteitenkaart, direct proefplan van twee weken en export als
              PDF of conceptmail.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#prioriteitenkompas"
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#dcefff] px-6 py-3 text-[15px] font-bold text-[#102e50] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span>Open het Prioriteitenkompas</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#methodiek"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white/90 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#8bc5ff] hover:decoration-[#8bc5ff]"
            >
              Hoe gebruikt u het kompas?
            </a>
          </div>
        </div>

        {/* Right: Unique Hero Photo */}
        <div className="lg:col-span-6">
          <div className="h-full overflow-hidden rounded-2xl border border-white/15 bg-[#0f2847]">
            {imgErr ? (
              <div className="flex aspect-video h-full items-center justify-center p-8 text-center text-sm text-[#c8daee]">
                Directieteam weegt drie strategische doelen af op bedrijfsimpact en achterstand.
              </div>
            ) : (
              <img
                src={HERO_IMAGE}
                alt="Directieleden tussen 40 en 58 jaar bespreken drie strategische doelen op een prioriteitenmatrix in een lichte vergaderzaal."
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="hero-settle aspect-video w-full object-cover lg:h-full"
              />
            )}
          </div>
        </div>
      </div>

      {/* Topic Anchor Bar */}
      <div className="border-t border-white/10 bg-[#0d2541]">
        <nav
          aria-label="Onderdelen van Tools en Prioriteitenkompas"
          className="mx-auto flex max-w-[1440px] items-center gap-6 overflow-x-auto px-6 py-3.5 text-xs font-semibold text-[#c8daee] lg:px-14"
        >
          {[
            ['#prioriteitenkompas', 'Prioriteitenkompas (interactief)'],
            ['#prioriteitenkaart', '3×3 Prioriteitenkaart'],
            ['#proefplan', 'Uw proef voor twee weken'],
            ['#methodiek', 'Werkwijze achter het kompas'],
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
