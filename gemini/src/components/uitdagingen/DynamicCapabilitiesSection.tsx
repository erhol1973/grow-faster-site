import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { BOARD_QUESTIONS, CAPABILITY_PILLARS } from '../../data/uitdagingenContent';

export function DynamicCapabilitiesSection() {
  const [activeId, setActiveId] = useState<'sensing' | 'seizing' | 'transforming'>('sensing');

  const activePillar =
    CAPABILITY_PILLARS.find((p) => p.id === activeId) ?? CAPABILITY_PILLARS[0];

  return (
    <section
      id="dynamic-capabilities"
      tabIndex={-1}
      aria-labelledby="dynamic-capabilities-title"
      className="bg-[#0b2545] py-16 text-white lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        {/* Header & Byline */}
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-white/12 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-medium tracking-[0.06em] text-[#8bc5ff]">
              <time dateTime="2026-11-30">30 november 2026</time> · Erlend Hollebosch
            </p>
            <h2
              id="dynamic-capabilities-title"
              className="mb-3 max-w-[22ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-white [text-wrap:balance]"
            >
              Dynamic capabilities van de Belgische C-suite
            </h2>
            <p className="max-w-[66ch] text-[15px] leading-[1.65] text-[#c8daee]">
              Belgische directies investeren in AI en digitale transformatie. De moeilijkste stap
              begint zodra een besluit nieuw gedrag vereist op de werkvloer. Dan bepalen gedeelde
              data, processen en beslisrechten of een investering waarde oplevert.
            </p>
          </div>

          {/* 3-Stage Segmented Control */}
          <div className="flex w-fit flex-wrap items-center gap-1 rounded-xl border border-white/12 bg-[#0a1e34] p-1">
            {CAPABILITY_PILLARS.map((pillar) => (
              <button
                key={pillar.id}
                type="button"
                onClick={() => setActiveId(pillar.id)}
                aria-pressed={activeId === pillar.id}
                className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  activeId === pillar.id
                    ? 'bg-[#dcefff] text-[#0b2545]'
                    : 'text-[#c8daee] hover:text-white'
                }`}
              >
                {pillar.tab}
              </button>
            ))}
          </div>
        </div>

        {/* Active Pillar Data Panel + Synthesis */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Belgian Benchmark Bars */}
          <div className="rounded-2xl border border-white/12 bg-[#102e52] p-7 lg:col-span-7 lg:p-9">
            <h3 className="mb-3 text-xl font-bold tracking-tight text-white">
              {activePillar.title}
            </h3>
            <p className="mb-7 text-[15px] leading-[1.65] text-[#c8daee]">{activePillar.intro}</p>

            <ul className="space-y-4">
              {activePillar.metrics.map((metric) => (
                <li key={metric.label}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
                    <span className="text-[#dcefff]">{metric.label}</span>
                    <strong className="font-mono text-sm font-bold text-white tabular-nums shrink-0">
                      {metric.valueText}
                    </strong>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        metric.highlight ? 'bg-[#84cbff]' : 'bg-[#3c7bc4]'
                      }`}
                      style={{ width: `${metric.value}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/12 pt-5 text-xs text-[#b9cfe6]">
              <span className="font-semibold text-white">Bronnen:</span>
              {activePillar.sources.map((src) => (
                <a
                  key={src.label}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline decoration-white/30 underline-offset-4 hover:text-white"
                >
                  <span>{src.label}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Right: Teece Backbone & 3 Executive Boardroom Questions */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="rounded-2xl border border-white/12 bg-[#0a1e34] p-7">
              <h3 className="mb-2 text-lg font-bold text-white">De signalen naast elkaar</h3>
              <p className="mb-5 text-sm leading-relaxed text-[#c8daee]">
                De cijfers komen uit verschillende jaren, vragen en respondentengroepen. Ze geven
                richting aan het gesprek over strategische wendbaarheid; een samengestelde score
                vraagt vergelijkbare indicatoren en een reproduceerbare weging.
              </p>

              <h3 className="mb-2 text-lg font-bold text-white">
                De operationele ruggengraat maakt verandering uitvoerbaar
              </h3>
              <p className="mb-3 text-sm leading-relaxed text-[#c8daee]">
                Een directieteam kan een kans zien en budget vrijmaken terwijl vestigingen
                verschillende klantdefinities gebruiken en niemand uitzonderingen mag goedkeuren.
                Een gedeelde operationele basis maakt sensing, seizing en transforming uitvoerbaar:
                gestandaardiseerde kernprocessen, betrouwbare data, geïntegreerde systemen en
                duidelijke beslisrechten.
              </p>
              <a
                href="https://sms.onlinelibrary.wiley.com/doi/10.1002/smj.640"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8bc5ff] underline underline-offset-4 hover:text-white"
              >
                <span>Teece (2007) · Strategic Management Journal</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-2xl border border-white/12 bg-[#102e52] p-7">
              <h3 className="mb-4 text-base font-bold text-white">
                Drie vragen voor de volgende directievergadering
              </h3>
              <ol className="space-y-3.5 text-sm leading-relaxed text-[#dcefff]">
                {BOARD_QUESTIONS.map((q, idx) => (
                  <li key={q} className="flex items-start gap-3">
                    <span className="mt-0.5 font-mono text-xs font-bold text-[#8bc5ff] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{q}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
