import { useState } from 'react';

interface StressTestSectionProps {
  activeTab: 'haalbaarheid' | 'opschalen';
  onTabChange: (tab: 'haalbaarheid' | 'opschalen') => void;
}

export function StressTestSection({ activeTab, onTabChange }: StressTestSectionProps) {
  const [simulateIntervention, setSimulateIntervention] = useState(false);

  const capacity = simulateIntervention ? 184 : 168;
  const pctOnTime = Math.round((capacity / 200) * 100);
  const gapToTarget = capacity - 180;

  return (
    <section
      id="stress-test"
      className="mx-auto max-w-[1440px] px-6 py-16 lg:px-14 lg:py-24"
    >
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-[#0b2545]/10 pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
            Capaciteit &amp; Schaalbaarheid
          </p>
          <h2 className="max-w-[22ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]">
            {activeTab === 'haalbaarheid'
              ? 'Het project loopt volgens plan. Kan het doel nog gehaald worden?'
              : 'Waar blijft de winst na het opschalen?'}
          </h2>
        </div>

        {/* Segmented Tab Control */}
        <div id="haalbaarheid" tabIndex={-1} className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-xl border border-[#0b2545]/10 bg-[#edf4fc] p-1">
          <button
            type="button"
            aria-pressed={activeTab === 'haalbaarheid'}
            onClick={() => onTabChange('haalbaarheid')}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
              activeTab === 'haalbaarheid'
                ? 'bg-[#0b2545] text-white'
                : 'text-[#3c5676] hover:text-[#0b2545]'
            }`}
          >
            01. Haalbaarheid (180 orders)
          </button>
          <button
            type="button"
            id="opschalen"
            aria-pressed={activeTab === 'opschalen'}
            onClick={() => onTabChange('opschalen')}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
              activeTab === 'opschalen'
                ? 'bg-[#0b2545] text-white'
                : 'text-[#3c5676] hover:text-[#0b2545]'
            }`}
          >
            02. Winst na opschalen
          </button>
        </div>
      </div>

      {activeTab === 'haalbaarheid' ? (
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Diagnostic Criteria */}
          <dl className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                Wat merkt u?
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                De projectmijlpalen zijn op tijd, maar het aandeel klantorders dat op tijd aankomt
                blijft achter. Bekijk of de resterende tijd en de capaciteit op de krapste
                processtap volstaan om de klantbelofte te halen.
              </dd>
            </div>

            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                Welke aanname toetst u?
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                Maak de belofte meetbaar. Leg de huidige prestatie, de termijn en het verwachte
                volume naast de capaciteit die overblijft na andere toezeggingen. Spreek af welke
                afwijking een nieuw besluit vraagt.
              </dd>
            </div>

            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                Waar kijkt u in de portefeuille?
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                Open onder de beoogde klantwaarde de businesscase, de capaciteitsplanning per rol en
                het besluitenlogboek. Controleer welke bezetting is toegezegd, welk werk eventueel
                kan wachten en wie dat mag beslissen.
              </dd>
            </div>
          </dl>

          {/* Right: Interactive Fictief Voorbeeld */}
          <div className="rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] p-7 lg:col-span-7 lg:p-9">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-1 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                  Fictief rekenvoorbeeld
                </p>
                <h3 className="text-xl font-bold tracking-tight text-[#0b2545]">
                  De klantbelofte vraagt 180 tijdige leveringen per week
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSimulateIntervention((v) => !v)}
                aria-pressed={simulateIntervention}
                className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                  simulateIntervention
                    ? 'bg-[#0b2545] text-white'
                    : 'border border-[#174b90] bg-white text-[#174b90] hover:bg-[#dcefff]'
                }`}
              >
                {simulateIntervention
                  ? 'Toon huidige situatie (168)'
                  : 'Test ingreep: +16 plaatsen/week'}
              </button>
            </div>

            {/* Key Tabular Metrics */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                <p className="text-xs font-semibold text-[#3c5676]">Instroom per week</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#0b2545] tabular-nums">
                  200 orders
                </p>
                <p className="mt-1 text-xs text-[#3c5676]">Doelstelling 90% = 180 orders</p>
              </div>

              <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                <p className="text-xs font-semibold text-[#3c5676]">Specialistencapaciteit</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#174b90] tabular-nums">
                  {capacity} / week
                </p>
                <p className="mt-1 text-xs font-medium text-[#3c5676] tabular-nums">
                  {pctOnTime}% binnen 5 werkdagen
                </p>
              </div>

              <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                <p className="text-xs font-semibold text-[#3c5676]">Marge vs. drempel (180)</p>
                <p
                  className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                    gapToTarget >= 0 ? 'text-[#146848]' : 'text-[#b91c1c]'
                  }`}
                >
                  {gapToTarget >= 0 ? `+${gapToTarget}` : gapToTarget} orders
                </p>
                <p className="mt-1 text-xs text-[#3c5676]">
                  {gapToTarget >= 0 ? 'Belofte haalbaar in proef' : 'Belofte onhaalbaar'}
                </p>
              </div>
            </div>

            {/* Visual Slim Bar Comparison */}
            <div className="mb-6 space-y-3 rounded-xl border border-[#0b2545]/10 bg-white p-5">
              <div>
                <div className="mb-1.5 flex justify-between text-xs font-semibold">
                  <span className="text-[#0b2545]">Huidig gerealiseerd binnen 5 werkdagen</span>
                  <span className="font-mono text-[#3c5676] tabular-nums">160 / 200 (80%)</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e2edf7]">
                  <div className="h-full rounded-full bg-[#3c5676]" style={{ width: '80%' }} />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs font-semibold">
                  <span className="text-[#0b2545]">
                    {simulateIntervention
                      ? 'Capaciteit tijdens proef (+16 door uitstel interne rapportage)'
                      : 'Huidige maximale specialistencapaciteit'}
                  </span>
                  <span className="font-mono text-[#174b90] tabular-nums">
                    {capacity} / 200 ({pctOnTime}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e2edf7]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      simulateIntervention ? 'bg-[#146848]' : 'bg-[#b91c1c]'
                    }`}
                    style={{ width: `${pctOnTime}%` }}
                  />
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#3c5676]">
              <strong className="font-bold text-[#0b2545]">Let op het neveneffect: </strong>
              De directie kan een interne rapportage uitstellen om zestien extra
              verwerkingsplaatsen per week vrij te maken (184 plaatsen: +4 boven de drempel). Bij
              een blijvende instroom van 200 groeit echter het aantal orders zonder specialistische
              controle met minstens 16 per week. Meet dus zowel de levering binnen 5 werkdagen als
              de openstaande achterstand.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Diagnostic Criteria */}
          <dl className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                Wat merkt u?
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                Het volume groeit, maar de kosten per goed afgewerkt dossier dalen niet. Tegelijk
                halen minder klanten de beloofde termijn of is meer herstelwerk nodig.
              </dd>
            </div>

            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                Welke oorzaken toetst u?
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                De proef kan voorrang hebben gekregen bij ervaren medewerkers. Ga na of opleiding,
                beslisruimte en gedeelde capaciteit meegroeien wanneer meer teams uitzonderingen
                moeten afhandelen.
              </dd>
            </div>

            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                Waar kijkt u in de portefeuille?
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                Open de businesscase en het uitrolplan onder de beoogde klantwaarde. Vergelijk de
                proef met de uitrolgolven per team of vestiging. Leg werkelijke inzet,
                uitzonderingen, overdrachten en besliswachttijd naast elkaar voor dossiers met
                gelijkaardige complexiteit.
              </dd>
            </div>
          </dl>

          {/* Right: Scaling Comparison Panel */}
          <div className="rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] p-7 lg:col-span-7 lg:p-9">
            <p className="mb-1 text-xs font-bold tracking-wide text-[#174b90] uppercase">
              Fictief voorbeeld
            </p>
            <h3 className="mb-3 text-xl font-bold tracking-tight text-[#0b2545]">
              Meer dossiers, maar een lager leveringspercentage
            </h3>
            <p className="mb-6 text-sm leading-relaxed text-[#3c5676]">
              Een proef verwerkt 100 vergelijkbare dossiers. Na uitbreiding verwerken meerdere teams
              er 300. De strategische afspraak blijft gelijk: minstens 90% op tijd én in één keer
              correct.
            </p>

            <div className="mb-6 overflow-hidden rounded-xl border border-[#0b2545]/10 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#0b2545]/10 bg-[#f8fafc] text-xs font-bold text-[#3c5676] uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Maatstaf
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Proef (100 dossiers)
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Na opschalen (300 dossiers)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0b2545]/10">
                  <tr>
                    <th scope="row" className="px-5 py-4 font-semibold text-[#0b2545]">
                      Kosten per afgewerkt dossier · efficiëntie
                    </th>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#0b2545] tabular-nums">
                      €40
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#b91c1c] tabular-nums">
                      €48 (+20%)
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-5 py-4 font-semibold text-[#0b2545]">
                      Op tijd én meteen correct · effectiviteit
                    </th>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#146848] tabular-nums">
                      92 van 100 (92%)
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#b91c1c] tabular-nums">
                      234 van 300 (78%)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-[#3c5676]">
              <p>
                Tel voor efficiëntie dezelfde kosten mee in beide metingen, inclusief ondersteuning
                en herstelwerk. Vergelijk voor effectiviteit het aandeel dossiers dat de
                klantafspraak haalt.
              </p>
              <p>
                De output verdriedubbelt, maar beide maatstaven verslechteren en de klantafspraak
                (90%) wordt gemist. Onderzoek vóór een volgende uitrolgolf welke teams of
                dossiergroepen het verschil verklaren, en leg een besluitmoment vast om door te gaan,
                bij te sturen of te pauzeren.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
