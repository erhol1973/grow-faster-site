import { useState } from 'react';
import { CornerUpLeft } from 'lucide-react';
import { DECISION_STEPS } from '../data/homepageContent';

export function DecisionModelSection() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const currentStep = DECISION_STEPS[selectedIndex];

  return (
    <section
      id="approach"
      aria-labelledby="method-title"
      className="border-t border-[#0b2545]/10 bg-[#f8fafc] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="mb-12 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="mb-3 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Directie-beslismodel
            </p>
            <h2
              id="method-title"
              className="max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Van strategisch doel naar onderbouwd besluit
            </h2>
          </div>
          <p className="text-[16px] leading-[1.65] text-[#3c5676] lg:col-span-6">
            Stel dat klanten binnen twee dagen een offerte moeten krijgen. Spreek af hoe u de
            wachttijd meet, wie uitzonderingen mag goedkeuren en wanneer de directie beslist of de
            proef wordt uitgebreid.
          </p>
        </div>

        <div className="rounded-2xl border border-[#0b2545]/10 bg-white p-6 lg:p-10">
          {/* Interactive 4-Step Governance Cards */}
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {DECISION_STEPS.map((item, idx) => {
              const active = selectedIndex === idx;
              const isDarkFinal = idx === DECISION_STEPS.length - 1;

              return (
                <li key={item.step}>
                  <button
                    type="button"
                    id={idx === 1 ? 'model-verify' : undefined}
                    aria-pressed={active}
                    onClick={() => setSelectedIndex(idx)}
                    className={`flex h-full w-full flex-col justify-between rounded-xl border p-6 text-left transition-all ${
                      active
                        ? isDarkFinal
                          ? 'border-[#0b2545] bg-[#0b2545] text-white ring-2 ring-[#174b90]'
                          : 'border-[#174b90] bg-[#edf4fc] text-[#0b2545] ring-1 ring-[#174b90]'
                        : isDarkFinal
                          ? 'border-[#0b2545] bg-[#0b2545] text-white hover:bg-[#102e52]'
                          : 'border-[#0b2545]/12 bg-white text-[#0b2545] hover:border-[#174b90]/40'
                    }`}
                  >
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#174b90] font-mono text-xs font-bold text-white tabular-nums">
                          {item.step}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            isDarkFinal ? 'text-[#8bc5ff]' : 'text-[#3c5676]'
                          }`}
                        >
                          {item.owner}
                        </span>
                      </div>
                      <h3 className="mb-2 text-lg font-bold tracking-tight">{item.title}</h3>
                      <p
                        className={`text-sm leading-relaxed ${
                          isDarkFinal ? 'text-[#c8daee]' : 'text-[#3c5676]'
                        }`}
                      >
                        {item.summary}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Selected Step Executive Inspection Bar */}
          <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#0b2545]/10 bg-[#f8fafc] p-5 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7">
              <p className="text-xs font-bold tracking-wide text-[#174b90] uppercase">
                Kernvraag in stap {currentStep.step} · {currentStep.title}
              </p>
              <p className="mt-1 text-[15px] font-semibold text-[#0b2545]">
                “{currentStep.boardQuestion}”
              </p>
            </div>
            <div className="border-t border-[#0b2545]/10 pt-3 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
              <p className="text-xs font-bold tracking-wide text-[#3c5676] uppercase">
                Directie-oplevering
              </p>
              <p className="mt-1 text-sm font-medium text-[#0b2545]">{currentStep.deliverable}</p>
            </div>
          </div>

          {/* 3 Boardroom Outcomes */}
          <div className="mt-8 border-t border-[#0b2545]/10 pt-8">
            <h3 className="mb-5 text-center text-base font-bold text-[#0b2545]">
              Wat beslist de directie na de proef?
            </h3>

            <dl className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-[#174b90] p-6 text-white">
                <dt className="mb-1.5 text-base font-bold">Opschalen</dt>
                <dd className="text-sm leading-relaxed text-[#dcefff]">
                  Het resultaat verbetert en de neveneffecten zijn aanvaardbaar.
                </dd>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-[#174b90]/25 bg-[#edf4fc] p-6 text-[#0b2545]">
                <dt className="mb-1.5 text-base font-bold text-[#174b90]">Bijsturen</dt>
                <dd className="flex flex-1 flex-col items-start justify-between text-sm leading-relaxed text-[#3c5676]">
                  Het effect is onzeker. Verfijn de verklaring en herhaal de proef.
                  <a
                    href="#model-verify"
                    onClick={() => {
                      setSelectedIndex(1);
                      requestAnimationFrame(() => document.getElementById('model-verify')?.focus());
                    }}
                    className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-[#174b90] hover:underline"
                  >
                    <CornerUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Terug naar stap 02</span>
                  </a>
                </dd>
              </div>
              <div className="rounded-xl border border-[#0b2545]/12 bg-white p-6 text-[#0b2545]">
                <dt className="mb-1.5 text-base font-bold text-[#174b90]">Stoppen</dt>
                <dd className="text-sm leading-relaxed text-[#3c5676]">
                  De ingreep schaadt het resultaat of verplaatst het probleem.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
