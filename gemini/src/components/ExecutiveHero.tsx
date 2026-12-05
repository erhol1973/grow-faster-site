import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

const HERO_IMAGE = '/img/gemini/grow-faster-hero.webp';

export function ExecutiveHero() {
  const [imgError, setImgError] = useState(false);

  return (
    <section aria-labelledby="hero-title" className="executive-hero bg-[#0a1e34] text-white">
      <div className="hero-layout mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-6 pt-10 pb-12 lg:min-h-[620px] lg:grid-cols-12 lg:gap-12 lg:px-14 lg:py-16">
        {/* Left: Authoritative Executive Proposition */}
        <div className="lg:col-span-6">
          <p className="hero-kicker mb-4 text-xs font-medium tracking-[0.12em] text-[#8bc5ff] uppercase">
            Strategy Execution Intelligence · België
          </p>

          <h1
            id="hero-title"
            className="mb-5 max-w-[16ch] text-[clamp(2.25rem,3.8vw,4.1rem)] leading-[1.06] font-bold tracking-[-0.04em] text-white [text-wrap:balance]"
          >
            Waarom blijft uw strategisch doel buiten bereik?
          </h1>

          <p className="hero-intro mb-8 max-w-[44ch] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-[1.58] text-[#c8daee]">
            Met uw directieteam volgen we één strategisch doel tot op de werkvloer. Ontdek waar
            afdelingsprioriteiten botsen, toets één gerichte ingreep en maak het effect meetbaar
            voor klant én resultaat.
          </p>

          <div className="hero-ctas mb-10 flex flex-wrap items-center gap-5">
            <a
              href="#contact"
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#dcefff] px-6 py-3 text-[15px] font-bold text-[#102e50] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span>Bespreek uw doelstelling</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#approach"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-white/90 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#8bc5ff] hover:decoration-[#8bc5ff]"
            >
              <span>Bekijk ons beslismodel</span>
            </a>
          </div>

          <nav
            aria-label="Directienavigatie"
            className="hero-quicklinks grid grid-cols-1 gap-3 border-t border-white/12 pt-6 text-sm font-medium text-[#c8daee] sm:grid-cols-3 sm:gap-5"
          >
            <a
              href="#questions"
              className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
            >
              01. Herken uw knelpunt
            </a>
            <a
              href="#case"
              className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
            >
              02. Schaarse capaciteit
            </a>
            <a
              href="#techniques"
              className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
            >
              03. Diagnose &amp; AI
            </a>
          </nav>
        </div>

        {/* Right: Framed Daytime Executive Boardroom Picture */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-white/15 bg-[#0b2545] shadow-[0_28px_60px_-15px_rgba(0,0,0,0.65)]">
            {imgError ? (
              <div className="flex h-full w-full items-center justify-center p-8 text-center text-sm text-[#c8daee]">
                <span>
                  Strategisch adviseur in overleg met directieteam en statusscherm van strategische
                  doelstellingen.
                </span>
              </div>
            ) : (
              <img
                src={HERO_IMAGE}
                alt="Strategisch adviseur van 45 jaar in gesprek overdag in een lichte vergaderzaal met CEO, COO en CFO, naast een high-tech TV-scherm met de status van de strategische doelstellingen."
                referrerPolicy="no-referrer"
                fetchPriority="high"
                onError={() => setImgError(true)}
                className="hero-settle h-full w-full object-cover object-center"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-white/10 ring-inset"
            />
          </div>
        </div>
      </div>

      {/* Executive Orientation Band directly under the hero split */}
      <div className="border-t border-white/10 bg-[#0d2541]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-white/10 px-6 lg:grid-cols-3 lg:divide-x lg:divide-y-0 lg:px-14">
          <div className="py-5 lg:pr-8">
            <p className="text-sm font-bold text-white">Enterprise Coherentie</p>
            <p className="mt-1 text-sm text-[#b9cfe6]">
              Breng afdelingsdoelen op één lijn zodat teams elkaar versterken in plaats van
              afremmen.
            </p>
          </div>
          <div className="py-5 lg:px-8">
            <p className="text-sm font-bold text-white">Procesanalyse &amp; Process Mining</p>
            <p className="mt-1 text-sm text-[#b9cfe6]">
              Maak wachttijden, herwerk en overdracht tussen systemen feitelijk zichtbaar.
            </p>
          </div>
          <div className="py-5 lg:pl-8">
            <p className="text-sm font-bold text-white">Beslismodellen &amp; Gerichte AI</p>
            <p className="mt-1 text-sm text-[#b9cfe6]">
              Leg uitzonderingsmandaten vast en schakel AI-ondersteuning in binnen duidelijke
              grenzen.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
