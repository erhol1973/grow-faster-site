import { ArrowRight } from 'lucide-react';
import { EXECUTIVE_ROUTES, type ExecutiveRoute } from '../../data/uitdagingenContent';

interface ChallengesHeroProps {
  onSelectRoute: (route: ExecutiveRoute) => void;
}

export function ChallengesHero({ onSelectRoute }: ChallengesHeroProps) {
  return (
    <section aria-labelledby="challenges-hero-title" className="bg-[#0a1e34] text-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-6 pt-12 pb-12 lg:grid-cols-12 lg:gap-14 lg:px-14 lg:py-20">
        {/* Left: Core Value Proposition */}
        <div className="lg:col-span-6">
          <p className="mb-4 text-xs font-medium tracking-[0.12em] text-[#8bc5ff] uppercase">
            Uitdagingen in strategie-uitvoering · België
          </p>

          <h1
            id="challenges-hero-title"
            className="mb-5 max-w-[15ch] text-[clamp(2.25rem,3.8vw,4.1rem)] leading-[1.06] font-bold tracking-[-0.04em] text-white [text-wrap:balance]"
          >
            Waar loopt uw strategie vast?
          </h1>

          <p className="mb-8 max-w-[44ch] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-[1.58] text-[#c8daee]">
            Kies het knelpunt dat u in uw organisatie herkent. Elk praktijkvoorbeeld en onderzoek
            laat zien welke aannames uw directieteam feitelijk kan onderzoeken en testen.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#diagnose-start"
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#dcefff] px-6 py-3 text-[15px] font-bold text-[#102e50] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span>Zo start u een diagnose</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#dynamic-capabilities"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white/90 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#8bc5ff] hover:decoration-[#8bc5ff]"
            >
              Belgische C-suite cijfers bekijken
            </a>
          </div>
        </div>

        {/* Right: Executive Entry Selector */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-white/12 bg-[#0f2847] p-6 lg:p-8">
            <p className="mb-1 text-xs font-semibold tracking-[0.1em] text-[#8bc5ff] uppercase">
              Directievraagstukken
            </p>
            <h2 className="mb-5 text-lg font-bold tracking-tight text-white">
              Welk signaal ziet u vandaag op directieniveau?
            </h2>

            <nav aria-label="Kies uw directievraag" className="divide-y divide-white/10">
              {EXECUTIVE_ROUTES.map((route, idx) => (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => onSelectRoute(route)}
                  className="group flex w-full items-center justify-between gap-4 py-4 text-left transition-colors first:pt-2 last:pb-1 hover:text-[#dcefff]"
                >
                  <div>
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs font-semibold text-[#8bc5ff] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-base font-bold text-white group-hover:text-[#dcefff]">
                        {route.label}
                      </span>
                    </div>
                    <p className="mt-1 pl-7 text-sm text-[#b9cfe6]">{route.sublabel}</p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#8bc5ff] transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Topic Anchor Bar */}
      <div className="border-t border-white/10 bg-[#0d2541]">
        <nav
          aria-label="Uitdagingen op deze pagina"
          className="mx-auto flex max-w-[1440px] items-center gap-6 overflow-x-auto px-6 py-3.5 text-xs font-semibold text-[#c8daee] lg:px-14"
        >
          {[
            ['#haalbaarheid', 'Haalbaarheid'],
            ['#silent-killers', 'Zes silent killers'],
            ['#dynamic-capabilities', 'Dynamic capabilities'],
            ['#opschalen', 'Opschalen'],
            ['#knelpunten', 'Vijf portefeuilleknelpunten'],
            ['#diagnose-start', 'Diagnose starten'],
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
