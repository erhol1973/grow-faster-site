import { useState } from 'react';
import { ArrowRight, CornerUpLeft } from 'lucide-react';
import { FRAMEWORK_STAGES } from '../../data/frameworkContent';

export function DecisionPipelineSection() {
  const [selectedIdx, setSelectedIdx] = useState(1); // Highlight Diagnose in twee sporen initially
  const currentStage = FRAMEWORK_STAGES[selectedIdx];

  return (
    <section
      id="dimensions"
      aria-labelledby="approach-steps-title"
      className="mx-auto max-w-[1440px] px-6 py-16 lg:px-14 lg:py-24"
    >
      <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
            Beslisarchitectuur
          </p>
          <h2
            id="approach-steps-title"
            className="max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
          >
            Van strategie naar besluit
          </h2>
        </div>
        <p className="max-w-md text-[15px] leading-[1.6] text-[#3c5676]">
          Klik op een fase om te zien welke onderzoeksvraag centraal staat en wat elke stap
          oplevert voor uw directie.
        </p>
      </div>

      {/* Main Governance Flow Container */}
      <div className="structure-method rounded-2xl border border-[#0b2545]/10 bg-[#f8fafc] p-6 lg:p-10">
        {/* Stage 1 + 2 (with Two-Track Split) + 3 + 4 + 5 */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* 01 Doel en scope */}
          <button
            type="button"
            id="doel-scope" aria-pressed={selectedIdx === 0}
            onClick={() => setSelectedIdx(0)}
            className={`scroll-mt-24 flex flex-col justify-between rounded-xl border p-5 text-left transition-all lg:col-span-3 ${
              selectedIdx === 0
                ? 'border-[#174b90] bg-[#edf4fc] ring-1 ring-[#174b90]'
                : 'border-[#0b2545]/12 bg-white hover:border-[#174b90]/40'
            }`}
          >
            <div>
              <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#174b90] font-mono text-xs font-bold text-white tabular-nums">
                01
              </span>
              <h3 className="mb-1.5 text-base font-bold text-[#0b2545]">Doel en scope</h3>
              <p className="text-sm leading-relaxed text-[#3c5676]">
                Leg het doel, de waardestroom, de nulmeting en de eigenaar vast.
              </p>
            </div>
          </button>

          {/* 02 Diagnose in twee sporen (Expanded parallel box) */}
          <div
            id="twee-sporen"
            aria-pressed={selectedIdx === 1}
            onClick={() => setSelectedIdx(1)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedIdx(1);
              }
            }}
            className={`scroll-mt-24 cursor-pointer rounded-xl border p-5 text-left transition-all lg:col-span-6 ${
              selectedIdx === 1
                ? 'border-[#174b90] bg-[#edf4fc] ring-1 ring-[#174b90]'
                : 'border-[#0b2545]/12 bg-white hover:border-[#174b90]/40'
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#174b90] font-mono text-xs font-bold text-white tabular-nums">
                  02
                </span>
                <h3 className="text-base font-bold text-[#0b2545]">Diagnose in twee sporen</h3>
              </div>
              <span className="text-xs font-semibold text-[#174b90]">Parallel onderzoek</span>
            </div>

            <div className="structure-tracks grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="structure-node rounded-lg border border-[#0b2545]/10 bg-white p-4">
                <p className="mb-1 text-sm font-bold text-[#0b2545]">Data &amp; process mining</p>
                <p className="text-xs leading-relaxed text-[#3c5676]">
                  Waar loopt het werk vast? Toets wachttijd en herstelwerk aan gevalideerde data.
                </p>
              </div>
              <div className="structure-node rounded-lg border border-[#0b2545]/10 bg-white p-4">
                <p className="mb-1 text-sm font-bold text-[#0b2545]">Strategie &amp; governance</p>
                <p className="text-xs leading-relaxed text-[#3c5676]">
                  Welke prioriteiten, capaciteit en beslisrechten houden het knelpunt in stand?
                </p>
              </div>
            </div>
          </div>

          {/* 03 Triangulatie */}
          <button
            type="button"
            onClick={() => setSelectedIdx(2)}
            className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-all lg:col-span-3 ${
              selectedIdx === 2
                ? 'border-[#174b90] bg-[#edf4fc] ring-1 ring-[#174b90]'
                : 'border-[#0b2545]/12 bg-white hover:border-[#174b90]/40'
            }`}
          >
            <div>
              <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#174b90] font-mono text-xs font-bold text-white tabular-nums">
                03
              </span>
              <h3 className="mb-1.5 text-base font-bold text-[#0b2545]">Triangulatie</h3>
              <p className="text-sm leading-relaxed text-[#3c5676]">
                Leg de bevindingen uit beide sporen samen en toets de verklaring.
              </p>
            </div>
          </button>

          {/* 04 Kies één ingreep */}
          <button
            type="button"
            onClick={() => setSelectedIdx(3)}
            className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-all lg:col-span-6 ${
              selectedIdx === 3
                ? 'border-[#174b90] bg-[#edf4fc] ring-1 ring-[#174b90]'
                : 'border-[#0b2545]/12 bg-white hover:border-[#174b90]/40'
            }`}
          >
            <div>
              <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#174b90] font-mono text-xs font-bold text-white tabular-nums">
                04
              </span>
              <h3 className="mb-1.5 text-base font-bold text-[#0b2545]">Kies één ingreep</h3>
              <p className="text-sm leading-relaxed text-[#3c5676]">
                De directie weegt verwachte waarde, kosten en risico af en bakent één proef af.
              </p>
            </div>
          </button>

          {/* 05 Pilot meten & beslissen */}
          <button
            type="button"
            id="proef-besluit" aria-pressed={selectedIdx === 4}
            onClick={() => setSelectedIdx(4)}
            className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-all lg:col-span-6 ${
              selectedIdx === 4
                ? 'border-[#0b2545] bg-[#0b2545] text-white ring-2 ring-[#174b90]'
                : 'border-[#0b2545] bg-[#0b2545] text-white hover:bg-[#102e52]'
            }`}
          >
            <div>
              <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#174b90] font-mono text-xs font-bold text-white tabular-nums">
                05
              </span>
              <h3 className="mb-1.5 text-base font-bold text-white">
                Pilot meten &amp; beslissen
              </h3>
              <p className="text-sm leading-relaxed text-[#c8daee]">
                Vergelijk met de nulmeting en bekijk het effect op klanten en andere teams.
              </p>
            </div>
          </button>
        </div>

        {/* Selected Stage Detail Bar */}
        <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#0b2545]/10 bg-white p-5 md:grid-cols-12 md:items-center">
          <div className="md:col-span-6">
            <p className="text-xs font-bold tracking-wide text-[#174b90] uppercase">
              Fase {currentStage.step} · {currentStage.title}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#0b2545]">{currentStage.focus}</p>
          </div>
          <div className="border-t border-[#0b2545]/10 pt-3 md:col-span-6 md:border-t-0 md:border-l md:pt-0 md:pl-6">
            <p className="text-xs font-bold tracking-wide text-[#3c5676] uppercase">
              Concreet resultaat
            </p>
            <p className="mt-1 text-sm font-medium text-[#0b2545]">{currentStage.output}</p>
          </div>
        </div>

        {/* 3 Boardroom Decision Outcomes */}
        <div className="mt-8 border-t border-[#0b2545]/10 pt-8">
          <p className="mb-5 text-center text-sm font-bold text-[#0b2545]">
            Mogelijke directiebesluiten na de pilotmeting
          </p>

          <ul
            role="list"
            aria-label="Mogelijke besluiten"
            className="structure-outcomes grid grid-cols-1 gap-4 md:grid-cols-3"
          >
            <li className="rounded-xl bg-[#174b90] p-6 text-white">
              <strong className="mb-1.5 block text-base font-bold">Opschalen</strong>
              <p className="text-sm leading-relaxed text-[#dcefff]">
                Het resultaat verbetert en de neveneffecten zijn aanvaardbaar.
              </p>
            </li>
            <li className="flex flex-col justify-between rounded-xl border border-[#174b90]/25 bg-[#edf4fc] p-6 text-[#0b2545]">
              <div>
                <strong className="mb-1.5 block text-base font-bold text-[#174b90]">
                  Bijsturen
                </strong>
                <p className="text-sm leading-relaxed text-[#3c5676]">
                  Effect onzeker? Verfijn de verklaring en herhaal de proef.
                </p>
              </div>
              <a
                href="#twee-sporen"
                onClick={() => setSelectedIdx(1)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#174b90] hover:underline"
              >
                <CornerUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Terug naar de diagnose</span>
              </a>
            </li>
            <li className="rounded-xl border border-[#0b2545]/12 bg-white p-6 text-[#0b2545]">
              <strong className="mb-1.5 block text-base font-bold text-[#174b90]">Stoppen</strong>
              <p className="text-sm leading-relaxed text-[#3c5676]">
                De ingreep schaadt het resultaat of verplaatst het probleem.
              </p>
            </li>
          </ul>
        </div>
      </div>

      {/* Three Next-Step Route Choices */}
      <nav
        aria-label="Kies uw volgende stap"
        className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        {[
          {
            title: 'Volg het offertevoorbeeld',
            desc: 'Bekijk hoe een vastgelopen klantbelofte stap voor stap leidt tot een geteste ingreep.',
            href: '#voorbeeldanalyse',
          },
          {
            title: 'Zo start u een diagnose',
            desc: 'Bekijk wat u voorbereidt, wat de diagnose oplevert en wat daarna volgt.',
            href: '/diensten/#diagnose-start',
          },
          {
            title: 'Digitalisering vóór automatisering',
            desc: 'Bekijk hoe Belgische bedrijven AI inzetten en waarom beslisregels eerst komen.',
            href: '#digitalisering-in-cijfers',
          },
        ].map((choice) => (
          <a
            key={choice.title}
            href={choice.href}
            className="group flex flex-col justify-between rounded-xl border border-[#0b2545]/10 bg-white p-5 transition-colors hover:border-[#174b90]/40 hover:bg-[#f8fafc]"
          >
            <div>
              <span className="mb-1.5 flex items-center justify-between text-sm font-bold text-[#0b2545] group-hover:text-[#174b90]">
                <span>{choice.title}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </span>
              <span className="block text-sm leading-relaxed text-[#3c5676]">{choice.desc}</span>
            </div>
          </a>
        ))}
      </nav>
    </section>
  );
}
