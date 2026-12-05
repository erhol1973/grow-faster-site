import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DEPARTMENT_LENSES, DIAGNOSTIC_LAYERS } from '../data/homepageContent';

export function BottleneckDiagnosis() {
  const [activeDept, setActiveDept] = useState<'verkoop' | 'finance' | 'operations'>('verkoop');
  const [activeLayer, setActiveLayer] = useState(0);

  const selectedDept =
    DEPARTMENT_LENSES.find((d) => d.id === activeDept) ?? DEPARTMENT_LENSES[0];

  return (
    <section
      id="questions"
      className="mx-auto grid max-w-[1440px] grid-cols-1 items-start gap-12 px-6 py-16 lg:grid-cols-12 lg:gap-16 lg:px-14 lg:py-24"
    >
      {/* Left: Core Diagnosis + Interactive Department KPI Lens */}
      <div className="lg:col-span-6">
        <p className="mb-3 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
          De verborgen frictie
        </p>

        <h2 className="mb-5 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]">
          Elke afdeling haalt haar doel. Waarom wacht uw klant dan langer?
        </h2>

        <p className="mb-6 max-w-[60ch] text-[16px] leading-[1.65] text-[#3c5676]">
          Een klant vraagt een offerte met een afwijkende levertermijn. Verkoop antwoordt snel,
          Finance bewaakt de marge en Operations bevestigt de planning. In dit fictieve voorbeeld
          haalt elke afdeling haar doel. Toch wacht de klant dagen op een toezegging.
        </p>

        {/* Interactive Department Segmented Control */}
        <div className="mb-6 rounded-2xl border border-[#0b2545]/10 bg-[#f8fafc] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold tracking-wide text-[#3c5676] uppercase">
              Perspectief per afdeling
            </span>
            <div className="flex items-center gap-1 rounded-lg bg-[#e6eef7] p-1">
              {DEPARTMENT_LENSES.map((dept) => (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setActiveDept(dept.id)}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeDept === dept.id
                      ? 'bg-[#0b2545] text-white'
                      : 'text-[#3c5676] hover:text-[#0b2545]'
                  }`}
                >
                  {dept.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[#0b2545]/10 pt-4 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold text-[#0b2545]">Afdelingsdoelstelling</span>
              <span className="font-mono text-xs font-semibold text-[#174b90] tabular-nums">
                {selectedDept.kpi}
              </span>
            </div>
            <p className="text-[#3c5676]">
              <strong className="font-semibold text-[#0b2545]">Wat zij doen: </strong>
              {selectedDept.reality}
            </p>
            <p className="text-[#3c5676]">
              <strong className="font-semibold text-[#0b2545]">Waar het botst: </strong>
              {selectedDept.friction}
            </p>
          </div>
        </div>

        <a
          href="#approach"
          className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-bold text-[#174b90] underline decoration-[#174b90]/35 underline-offset-4 transition-colors hover:text-[#0b2545]"
        >
          <span>Bekijk hoe we dit besluitvormingspatroon onderzoeken</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
          <a className="ml-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#174b90] underline" href="/visie/">Lees onze visie</a>
      </div>

      {/* Right: Executive Diagnostic Box */}
      <div className="lg:col-span-6">
        <div className="rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] p-7 lg:p-9">
          <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
            Diagnosekader
          </p>
          <h3 className="mb-4 text-[clamp(1.35rem,2.2vw,1.9rem)] leading-[1.15] font-bold tracking-[-0.03em] text-[#0b2545]">
            Wie mag de klant uitsluitsel geven?
          </h3>
          <p className="mb-4 text-[15px] leading-[1.6] font-semibold text-[#0b2545]">
            Misschien blijft de aanvraag liggen omdat niemand tegelijk over prijs en levertermijn
            mag beslissen. Met process mining zien we aan de tijdstippen in het dossier waar de
            wachttijd oploopt. De teams helpen verklaren waarom.
          </p>
          <p className="mb-6 text-[15px] leading-[1.6] text-[#3c5676]">
            De directie kan testen of Verkoop bepaalde uitzonderingen zelf mag goedkeuren binnen een
            afgesproken marge. Krijgt de klant dan sneller antwoord en blijft de marge op peil?
          </p>

          <div className="space-y-2.5 border-t border-[#0b2545]/10 pt-5">
            <p className="mb-3 text-xs font-bold tracking-wide text-[#0b2545] uppercase">
              Wat we samen in kaart brengen
            </p>
            {DIAGNOSTIC_LAYERS.map((layer, index) => {
              const selected = activeLayer === index;
              return (
                <button
                  key={layer.label}
                  type="button"
                  onClick={() => setActiveLayer(index)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-[#174b90]/40 bg-white shadow-xs'
                      : 'border-[#0b2545]/8 bg-white/70 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <strong className="text-sm font-bold text-[#0b2545]">{layer.label}</strong>
                    <span className="font-mono text-xs text-[#174b90] tabular-nums">
                      0{index + 1}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#3c5676]">{layer.detail}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
