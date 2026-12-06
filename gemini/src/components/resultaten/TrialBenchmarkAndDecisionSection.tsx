import { useState } from 'react';
import { DECISION_OUTCOMES, TRIAL_SCENARIOS } from '../../data/resultatenContent';

const QUALITY_AUDIT_PHOTO = '/img/gemini/resultaten_quality_audit_1796385302804.webp';

export function TrialBenchmarkAndDecisionSection() {
  const [scenarioId, setScenarioId] = useState<'nulmeting' | 'proefdoel' | 'grens-overschreden'>(
    'proefdoel',
  );
  const [selectedDecision, setSelectedDecision] = useState<'opschalen' | 'bijsturen' | 'stoppen'>(
    'bijsturen',
  );
  const [imgErr, setImgErr] = useState(false);

  const activeScenario =
    TRIAL_SCENARIOS.find((s) => s.id === scenarioId) ?? TRIAL_SCENARIOS[1];

  return (
    <section
      id="outcome"
      aria-labelledby="outcome-title"
      className="border-t border-[#0b2545]/10 bg-white py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        {/* Top Split: Speed & Quality Criteria + Unique Audit Photo */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
                Fictief voorbeeld · Controle én tempo
              </p>
              <h2
                id="outcome-title"
                className="mb-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
              >
                Wanneer zijn snelheid én kwaliteit op peil?
              </h2>
              <p className="mb-6 text-[15px] leading-[1.65] text-[#3c5676]">
                Een dienstverlener wil correcte klantendossiers binnen vijf werkdagen afronden. Eén
                team mag gedurende vier weken standaarddossiers rechtstreeks afronden, terwijl de
                tweede controle blijft gelden voor uitzonderingen. Vergelijk steeds dezelfde
                dossiermix en bekijk waar mogelijk een controleteam dat de bestaande werkwijze
                volgt.
              </p>
            </div>

            {/* Interactive Scenario Simulator */}
            <div className="rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] p-6">
              <div
                role="tablist"
                aria-label="Vergelijk proefmeting"
                className="mb-5 flex flex-wrap gap-1.5 rounded-lg bg-white p-1"
              >
                {TRIAL_SCENARIOS.map((item) => (
                  <button
                    key={item.id}
                    role="tab"
                    type="button"
                    aria-selected={scenarioId === item.id}
                    onClick={() => setScenarioId(item.id)}
                    className={`min-h-[38px] flex-1 rounded-md px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                      scenarioId === item.id
                        ? 'bg-[#0b2545] text-white'
                        : 'text-[#3c5676] hover:text-[#0b2545]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-[#0b2545]">
                  {activeScenario.verdictTitle}
                </h3>
                <span className="font-mono text-xs font-bold text-[#174b90] tabular-nums">
                  {activeScenario.statusTag}
                </span>
              </div>

              <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#0b2545]/10 bg-white p-4">
                  <p className="text-xs font-semibold text-[#3c5676]">
                    Tijdig (binnen 5 werkdagen)
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#0b2545] tabular-nums">
                    {activeScenario.timelyCount} / 100
                  </p>
                  <p className="mt-1 text-xs text-[#3c5676]">{activeScenario.timelyLabel}</p>
                </div>

                <div className="rounded-xl border border-[#0b2545]/10 bg-white p-4">
                  <p className="text-xs font-semibold text-[#3c5676]">
                    Heropeningen (binnen 14 dagen)
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#0b2545] tabular-nums">
                    {activeScenario.reopeningsCount} / 100
                  </p>
                  <p className="mt-1 text-xs text-[#3c5676]">{activeScenario.reopeningsLabel}</p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#3c5676]">
                {activeScenario.verdictDetail}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc]">
              {imgErr ? (
                <div className="flex aspect-[4/3] h-full items-center justify-center p-8 text-center text-sm text-[#3c5676]">
                  Operationeel leidinggevenden toetsen zowel doorlooptijd als herstelwerk over
                  identieke dossiermix.
                </div>
              ) : (
                <img
                  src={QUALITY_AUDIT_PHOTO}
                  alt="Twee ervaren operationeel managers beoordelen doorlooptijden en heropeningen van klantendossiers op basis van meetgegevens."
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErr(true)}
                  className="aspect-[4/3] w-full object-cover lg:h-full"
                />
              )}
            </div>
          </div>
        </div>

        {/* Bottom Decision Matrix: Uitbreiden, bijsturen of stoppen */}
        <div id="trial" className="mt-16 border-t border-[#0b2545]/10 pt-14 lg:mt-20">
          <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
                Beslisregels na 4 weken + 14 dagen nacontrole
              </p>
              <h2 className="text-[clamp(1.5rem,2.6vw,2.25rem)] leading-[1.12] font-bold tracking-[-0.03em] text-[#0b2545] [text-wrap:balance]">
                Uitbreiden, bijsturen of stoppen
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#3c5676]">
              Selecteer een besluitoptie om het bijbehorende criterium en het directe mandaat voor
              het volgende team te bekijken.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {DECISION_OUTCOMES.map((item) => {
              const isSelected = selectedDecision === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedDecision(item.id)}
                  aria-pressed={isSelected}
                  className={`flex flex-col justify-between rounded-2xl border p-6 text-left transition-all ${
                    isSelected
                      ? 'border-[#0b2545] bg-[#0b2545] text-white'
                      : 'border-[#0b2545]/12 bg-[#f8fafc] text-[#0b2545] hover:border-[#174b90]/40'
                  }`}
                >
                  <div>
                    <p
                      className={`mb-2 font-mono text-xs font-bold tabular-nums ${
                        isSelected ? 'text-[#8bc5ff]' : 'text-[#174b90]'
                      }`}
                    >
                      {item.criterion}
                    </p>
                    <h3 className="mb-2.5 text-lg font-bold">{item.title}</h3>
                    <p
                      className={`text-sm leading-relaxed ${
                        isSelected ? 'text-[#c8daee]' : 'text-[#3c5676]'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>

                  <p
                    className={`mt-5 border-t pt-3 text-xs font-semibold ${
                      isSelected
                        ? 'border-white/15 text-[#dcefff]'
                        : 'border-[#0b2545]/10 text-[#0b2545]'
                    }`}
                  >
                    {item.actionNote}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
