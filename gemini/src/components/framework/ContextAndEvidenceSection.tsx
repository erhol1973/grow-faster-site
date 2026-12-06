import { useState } from 'react';
import { CONTEXT_SCENARIOS } from '../../data/frameworkContent';

const EVIDENCE_PHOTO = '/img/gemini/framework_evidence_review_1796387061018.webp';
const CASE_PHOTO = '/img/gemini/framework_specialist_conflict_1796387062732.webp';

export function ContextAndEvidenceSection() {
  const [scenarioId, setScenarioId] = useState<'trage-beslissingen' | 'concurrerende-projecten'>(
    'trage-beslissingen',
  );
  const [evidenceErr, setEvidenceErr] = useState(false);
  const [caseErr, setCaseErr] = useState(false);

  const activeScenario =
    CONTEXT_SCENARIOS.find((s) => s.id === scenarioId) ?? CONTEXT_SCENARIOS[0];

  return (
    <div className="border-t border-[#0b2545]/10 bg-white">
      {/* Business Context Switcher */}
      <section aria-labelledby="business-context-title" className="mx-auto max-w-[1440px] px-6 py-16 lg:px-14 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Maatwerk op basis van context
            </p>
            <h2 id="business-context-title" className="mb-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]">
              Uw bedrijfscontext bepaalt onze aanpak
            </h2>
            <p className="text-[16px] leading-[1.65] text-[#3c5676]">
              We beginnen bij het strategische doel, de verwachtingen van uw klanten en de manier
              waarop werk en beslissingen vandaag tussen teams zijn verdeeld. Zo bepalen we waar we
              moeten kijken en wie de dagelijkse praktijk kan toelichten.
            </p>
          </div>

          <div className="rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] p-6 lg:col-span-6 lg:p-8">
            <div className="mb-5 flex flex-wrap items-center gap-1.5 rounded-lg bg-white p-1">
              {CONTEXT_SCENARIOS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScenarioId(item.id)}
                  aria-pressed={scenarioId === item.id}
                  className={`min-h-[36px] flex-1 rounded-md px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    scenarioId === item.id
                      ? 'bg-[#0b2545] text-white'
                      : 'text-[#3c5676] hover:text-[#0b2545]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <h3 className="mb-2 text-lg font-bold text-[#0b2545]">{activeScenario.headline}</h3>
            <p className="mb-4 text-sm leading-relaxed text-[#3c5676]">
              {activeScenario.description}
            </p>
            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-4 text-sm leading-relaxed text-[#0b2545]">
              {activeScenario.whatWeInspect}
            </div>
          </div>
        </div>

        {/* Wat u krijgt (Evidence) */}
        <div
          id="evidence"
          className="mt-16 grid grid-cols-1 items-center gap-10 border-t border-[#0b2545]/10 pt-16 lg:mt-24 lg:grid-cols-12 lg:gap-14 lg:pt-24"
        >
          <div className="overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] lg:col-span-6">
            {evidenceErr ? (
              <div className="flex aspect-video items-center justify-center p-8 text-center text-sm text-[#3c5676]">
                Onderbouwing tussen directie en begeleider.
              </div>
            ) : (
              <img
                src={EVIDENCE_PHOTO}
                alt="Directielid en adviseur bespreken procesmetingen en bewijsstukken."
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setEvidenceErr(true)}
                className="aspect-video w-full object-cover"
              />
            )}
          </div>

          <div className="lg:col-span-6">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Wat u krijgt
            </p>
            <h2 className="mb-4 max-w-[20ch] text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.12] font-bold tracking-[-0.03em] text-[#0b2545] [text-wrap:balance]">
              Onderbouwing voor het volgende directiebesluit
            </h2>
            <p className="mb-4 text-[16px] leading-[1.65] text-[#3c5676]">
              U ziet welke resultaten verbeterden en wat de ingreep voor klanten en andere teams
              betekende. Grow Faster maakt elke conclusie rechtstreeks herleidbaar tot dossiers en
              metingen, terwijl betrokken teams de interpretatie toetsen aan hun eigen ervaring.
            </p>
            <p className="text-[16px] leading-[1.65] text-[#3c5676]">
              Werkt de wijziging, dan legt uw directie vast wie de nieuwe werkwijze bewaakt en bij
              welke afwijking het team opnieuw ingrijpt.
            </p>
          </div>
        </div>

        {/* Praktijkvoorbeeld: Drie projecten / dezelfde specialist */}
        <div
          id="voorbeeldanalyse"
          className="mt-16 grid grid-cols-1 items-center gap-10 border-t border-[#0b2545]/10 pt-16 lg:mt-24 lg:grid-cols-12 lg:gap-14 lg:pt-24"
        >
          <div className="lg:col-span-6">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Voorbeeld uit de praktijk · Fictief
            </p>
            <h2 className="mb-4 max-w-[20ch] text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.12] font-bold tracking-[-0.03em] text-[#0b2545] [text-wrap:balance]">
              Drie projecten rekenen op dezelfde specialist
            </h2>
            <p className="mb-5 text-[16px] leading-[1.65] text-[#3c5676]">
              Drie projecten hebben dezelfde specialist nodig in de week vóór een klanttest. De
              planning toont welke taken elkaar overlappen en welke zonder de specialist verder
              kunnen. De directie geeft de klanttest voorrang en spreekt met de andere
              projectleiders af welk werk verschuift.
            </p>

            <div className="grid grid-cols-1 gap-3 border-t border-[#0b2545]/10 pt-5 sm:grid-cols-2">
              <div className="rounded-xl border border-[#0b2545]/10 bg-[#f8fafc] p-4">
                <p className="mb-1 font-mono text-xs font-bold text-[#174b90] tabular-nums">
                  Meting 01
                </p>
                <p className="text-sm font-semibold text-[#0b2545]">
                  Kon de klant op de afgesproken datum starten?
                </p>
              </div>
              <div className="rounded-xl border border-[#0b2545]/10 bg-[#f8fafc] p-4">
                <p className="mb-1 font-mono text-xs font-bold text-[#174b90] tabular-nums">
                  Meting 02
                </p>
                <p className="text-sm font-semibold text-[#0b2545]">
                  Wat heeft het verschuiven de andere projecten gekost?
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] lg:col-span-6">
            {caseErr ? (
              <div className="flex aspect-video items-center justify-center p-8 text-center text-sm text-[#3c5676]">
                Directieoverleg over capaciteitsverdeling tussen drie projecten.
              </div>
            ) : (
              <img
                src={CASE_PHOTO}
                alt="Directieleden vergelijken overlappende projectplanningen en schaarse capaciteit."
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setCaseErr(true)}
                className="aspect-video w-full object-cover"
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
