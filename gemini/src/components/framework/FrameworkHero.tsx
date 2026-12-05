import { ArrowRight } from 'lucide-react';
import { GOVERNANCE_ROLES } from '../../data/frameworkContent';

export function FrameworkHero() {
  return (
    <section aria-labelledby="approach-title" className="bg-[#0a1e34] text-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-6 pt-12 pb-12 lg:grid-cols-12 lg:gap-14 lg:px-14 lg:py-20">
        {/* Left: Core Proposition */}
        <div className="lg:col-span-6">
          <p className="mb-4 text-xs font-medium tracking-[0.12em] text-[#8bc5ff] uppercase">
            Werkwijze · Strategy Execution Intelligence
          </p>

          <h1
            id="approach-title"
            className="mb-5 max-w-[16ch] text-[clamp(2.25rem,3.8vw,4.1rem)] leading-[1.06] font-bold tracking-[-0.04em] text-white [text-wrap:balance]"
          >
            Van één achterblijvend strategisch doel naar een geteste ingreep
          </h1>

          <p className="mb-8 max-w-[44ch] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-[1.58] text-[#c8daee]">
            We starten vanuit uw bedrijfscontext, combineren procesbewijs met bestuurlijke keuzes en
            toetsen één gerichte wijziging in een afgebakende proef voordat u breed uitrolt.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#contact"
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#dcefff] px-6 py-3 text-[15px] font-bold text-[#102e50] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span>Bespreek uw doelstelling</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#dimensions"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white/90 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#8bc5ff] hover:decoration-[#8bc5ff]"
            >
              Volg de vijf stappen
            </a>
          </div>
        </div>

        {/* Right: Wie doet wat? Governance Mandate Panel */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-white/12 bg-[#0f2847] p-6 lg:p-8">
            <p className="mb-1 text-xs font-semibold tracking-[0.1em] text-[#8bc5ff] uppercase">
              Helder mandaat vanaf dag één
            </p>
            <h2 className="mb-5 text-lg font-bold tracking-tight text-white">Wie doet wat?</h2>

            <dl className="divide-y divide-white/10">
              {GOVERNANCE_ROLES.map((item) => (
                <div key={item.index} className="py-4 first:pt-2 last:pb-1">
                  <dt className="flex items-baseline gap-3 text-base font-bold text-white">
                    <span aria-hidden="true" className="font-mono text-xs font-bold text-[#8bc5ff] tabular-nums">
                      {item.index}
                    </span>
                    {item.role}
                  </dt>
                  <dd className="mt-1 pl-7 text-sm leading-relaxed text-[#b9cfe6]">
                    {item.responsibility}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Topic Anchor Bar */}
      <div className="border-t border-white/10 bg-[#0d2541]">
        <nav
          aria-label="Onderdelen van de werkwijze"
          className="mx-auto flex max-w-[1440px] items-center gap-6 overflow-x-auto px-6 py-3.5 text-xs font-semibold text-[#c8daee] lg:px-14"
        >
          {[
            ['#dimensions', 'Van strategie naar besluit'],
            ['#doel-scope', 'Doel en scope'],
            ['#twee-sporen', 'Diagnose in twee sporen'],
            ['#proef-besluit', 'Van proef naar besluit'],
            ['#evidence', 'Bedrijfscontext & onderbouwing'],
            ['#voorbeeldanalyse', 'Praktijkvoorbeeld'],
            ['#digitalisering-in-cijfers', 'Digitalisering in cijfers'],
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
