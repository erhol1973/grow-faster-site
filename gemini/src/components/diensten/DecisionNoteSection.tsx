import { useState } from 'react';
import { DECISION_NOTE_STAGES } from '../../data/dienstenContent';

export function DecisionNoteSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      id="voorbeeldbeslisnota"
      aria-labelledby="decision-note-title"
      className="bg-[#0b2545] py-16 text-white lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-white/12 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.1em] text-[#8bc5ff] uppercase">
              Executive artifact · Fictieve situatie
            </p>
            <h2
              id="decision-note-title"
              className="max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-white [text-wrap:balance]"
            >
              Voorbeeld van een beslisnota
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-[1.6] text-[#c8daee]">
            Fictieve situatie: klanten wachten te lang op een bevestigde leverdatum. Zo bundelen we
            bewijs, proefontwerp en beslismoment op één directiepagina.
          </p>
        </div>

        {/* 3-Column Executive Decision Brief */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {DECISION_NOTE_STAGES.map((stage, idx) => {
            const highlighted = activeIndex === idx;
            return (
              <button
                key={stage.index}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`flex flex-col justify-between rounded-2xl border p-7 text-left transition-all ${
                  highlighted
                    ? 'border-[#84cbff] bg-[#133359]'
                    : 'border-white/12 bg-[#0a1e34] hover:border-white/25'
                }`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#8bc5ff] tabular-nums">
                      {stage.index}
                    </span>
                    <span className="text-xs font-medium text-[#b9cfe6]">
                      {idx === 0 ? 'Procesanalyse' : idx === 1 ? 'Proef (2 weken)' : 'Directie'}
                    </span>
                  </div>
                  <h3 className="mb-3 text-xl font-bold tracking-tight text-white">
                    {stage.label}
                  </h3>
                  <p className="text-[15px] leading-[1.65] text-[#dcefff]">{stage.content}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
