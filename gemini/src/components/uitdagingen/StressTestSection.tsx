import { useState } from 'react';
import type { ChallengesCopy } from '../../data/uitdagingenLocales';

interface StressTestSectionProps {
  activeTab: 'haalbaarheid' | 'opschalen';
  onTabChange: (tab: 'haalbaarheid' | 'opschalen') => void;
  t: ChallengesCopy;
}

export function StressTestSection({ activeTab, onTabChange, t }: StressTestSectionProps) {
  const c = t.stress;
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
            {c.kicker}
          </p>
          <h2 className="max-w-[22ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]">
            {activeTab === 'haalbaarheid' ? c.titleFeasibility : c.titleScaling}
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
            {c.tabFeasibility}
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
            {c.tabScaling}
          </button>
        </div>
      </div>

      {activeTab === 'haalbaarheid' ? (
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Diagnostic Criteria */}
          <dl className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                {c.notice}
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                {c.feasibility[0]}
              </dd>
            </div>

            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                {c.assumption}
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                {c.feasibility[1]}
              </dd>
            </div>

            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                {c.portfolio}
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                {c.feasibility[2]}
              </dd>
            </div>
          </dl>

          {/* Right: Interactive Fictief Voorbeeld */}
          <div className="rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] p-7 lg:col-span-7 lg:p-9">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-1 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                  {c.calcKicker}
                </p>
                <h3 className="text-xl font-bold tracking-tight text-[#0b2545]">
                  {c.calcTitle}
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
                {simulateIntervention ? c.reset : c.test}
              </button>
            </div>

            {/* Key Tabular Metrics */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                <p className="text-xs font-semibold text-[#3c5676]">{c.inflow}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#0b2545] tabular-nums">
                  {c.inflowValue}
                </p>
                <p className="mt-1 text-xs text-[#3c5676]">{c.inflowTarget}</p>
              </div>

              <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                <p className="text-xs font-semibold text-[#3c5676]">{c.capacity}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#174b90] tabular-nums">
                  {capacity} {c.perWeek}
                </p>
                <p className="mt-1 text-xs font-medium text-[#3c5676] tabular-nums">
                  {pctOnTime}{c.pct} {c.withinFive}
                </p>
              </div>

              <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                <p className="text-xs font-semibold text-[#3c5676]">{c.gap}</p>
                <p
                  className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                    gapToTarget >= 0 ? 'text-[#146848]' : 'text-[#b91c1c]'
                  }`}
                >
                  {gapToTarget >= 0 ? `+${gapToTarget}` : gapToTarget} {c.orders}
                </p>
                <p className="mt-1 text-xs text-[#3c5676]">
                  {gapToTarget >= 0 ? c.feasible : c.unfeasible}
                </p>
              </div>
            </div>

            {/* Visual Slim Bar Comparison */}
            <div className="mb-6 space-y-3 rounded-xl border border-[#0b2545]/10 bg-white p-5">
              <div>
                <div className="mb-1.5 flex justify-between text-xs font-semibold">
                  <span className="text-[#0b2545]">{c.barCurrent}</span>
                  <span className="font-mono text-[#3c5676] tabular-nums">{c.currentRatio}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e2edf7]">
                  <div className="h-full rounded-full bg-[#3c5676]" style={{ width: '80%' }} />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs font-semibold">
                  <span className="text-[#0b2545]">
                    {simulateIntervention ? c.barTrial : c.barMax}
                  </span>
                  <span className="font-mono text-[#174b90] tabular-nums">
                    {capacity} / 200 ({pctOnTime}{c.pct})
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
              <strong className="font-bold text-[#0b2545]">{c.sideEffectLabel}</strong>
              {c.sideEffect}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Diagnostic Criteria */}
          <dl className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                {c.notice}
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                {c.scaling[0]}
              </dd>
            </div>

            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                {c.causes}
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                {c.scaling[1]}
              </dd>
            </div>

            <div className="rounded-xl border border-[#0b2545]/10 bg-white p-6">
              <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                {c.portfolio}
              </dt>
              <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                {c.scaling[2]}
              </dd>
            </div>
          </dl>

          {/* Right: Scaling Comparison Panel */}
          <div className="rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] p-7 lg:col-span-7 lg:p-9">
            <p className="mb-1 text-xs font-bold tracking-wide text-[#174b90] uppercase">
              {c.exampleKicker}
            </p>
            <h3 className="mb-3 text-xl font-bold tracking-tight text-[#0b2545]">
              {c.exampleTitle}
            </h3>
            <p className="mb-6 text-sm leading-relaxed text-[#3c5676]">
              {c.exampleIntro}
            </p>

            <div className="mb-6 overflow-hidden rounded-xl border border-[#0b2545]/10 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#0b2545]/10 bg-[#f8fafc] text-xs font-bold text-[#3c5676] uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      {c.measure}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      {c.pilot}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      {c.afterScaling}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0b2545]/10">
                  <tr>
                    <th scope="row" className="px-5 py-4 font-semibold text-[#0b2545]">
                      {c.costRow}
                    </th>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#0b2545] tabular-nums">
                      {c.costPilot}
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#b91c1c] tabular-nums">
                      {c.costScaled}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-5 py-4 font-semibold text-[#0b2545]">
                      {c.qualityRow}
                    </th>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#146848] tabular-nums">
                      {c.pilotQuality}
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#b91c1c] tabular-nums">
                      {c.scaledQuality}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-[#3c5676]">
              <p>
                {c.efficiency}
              </p>
              <p>
                {c.conclusion}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
