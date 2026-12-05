import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

const HERO_IMAGE = '/img/gemini/resultaten_hero_boardroom_1796385299859.webp';

export function ResultatenHero() {
  const [imgError, setImgError] = useState(false);

  return (
    <section aria-labelledby="results-title" className="bg-[#0a1e34] text-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-stretch gap-10 px-6 pt-12 pb-12 lg:grid-cols-12 lg:gap-14 lg:px-14 lg:py-20">
        {/* Left: Core Proposition */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="mb-4 text-xs font-medium tracking-[0.12em] text-[#8bc5ff] uppercase">
            Uitvoering &amp; resultaat · Gecontroleerde proef
          </p>

          <h1
            id="results-title"
            className="mb-5 max-w-[16ch] text-[clamp(2.25rem,3.9vw,4.1rem)] leading-[1.06] font-bold tracking-[-0.04em] text-white [text-wrap:balance]"
          >
            Test een strategische beslissing met één team
          </h1>

          <p className="mb-8 max-w-[46ch] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-[1.58] text-[#c8daee]">
            Meet snelheid én kwaliteit en beslis op basis van dezelfde criteria of u uitbreidt,
            bijstuurt of stopt. Bekijk de ERP-praktijkcase en welke gegevens een directie vooraf
            vastlegt.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#contact"
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#dcefff] px-6 py-3 text-[15px] font-bold text-[#102e50] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span>Bespreek uw proef</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#erp-resultaat"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white/90 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#8bc5ff] hover:decoration-[#8bc5ff]"
            >
              Bekijk de ERP-praktijkcase
            </a>
          </div>
        </div>

        {/* Right: Unique Executive Boardroom Hero Photo */}
        <div className="lg:col-span-6">
          <div className="h-full overflow-hidden rounded-2xl border border-white/15 bg-[#0f2847]">
            {imgError ? (
              <div className="flex aspect-video h-full items-center justify-center p-8 text-center text-sm text-[#c8daee]">
                Directieteam beoordeelt doorlooptijd, throughput en kwaliteitsindicatoren tijdens
                een proefbespreking.
              </div>
            ) : (
              <img
                src={HERO_IMAGE}
                alt="Directieleden tussen 40 en 58 jaar bespreken operationele doorlooptijd en kwaliteitscijfers in een vergaderzaal bij daglicht."
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="hero-settle aspect-video w-full object-cover lg:h-full"
              />
            )}
          </div>
        </div>
      </div>

      {/* Topic Anchor Bar */}
      <div className="border-t border-white/10 bg-[#0d2541]">
        <nav
          aria-label="Onderdelen van uitvoering en resultaat"
          className="mx-auto flex max-w-[1440px] items-center gap-6 overflow-x-auto px-6 py-3.5 text-xs font-semibold text-[#c8daee] lg:px-14"
        >
          {[
            ['#erp-resultaat', 'ERP-praktijkcase'],
            ['#mandate', 'Mandaat & eigenaarschap'],
            ['#outcome', 'Snelheid én kwaliteit'],
            ['#trial', 'Uitbreiden, bijsturen of stoppen'],
            ['#productiviteit-in-cijfers', 'Productiviteit in cijfers'],
            ['#simulation', 'Simulatie & AI'],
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
