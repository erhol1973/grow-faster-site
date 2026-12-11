import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { ChallengesCopy } from '../../data/uitdagingenLocales';

type CategoryFilter = 'Alle' | 'Richting' | 'Leren' | 'Uitvoering';

export function SilentKillersSection({ t }: { t: ChallengesCopy }) {
  const c = t.killers;
  const [filter, setFilter] = useState<CategoryFilter>('Alle');

  const visibleKillers =
    filter === 'Alle'
      ? t.silentKillers
      : t.silentKillers.filter((item) => item.category === filter);

  return (
    <section
      id="silent-killers"
      tabIndex={-1}
      className="border-t border-[#0b2545]/10 bg-[#f8fafc] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        {/* Header + Category Filter */}
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              {c.kicker}
            </p>
            <h2 className="mb-3 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]">
              {c.title}
            </h2>
            <p className="max-w-[66ch] text-[15px] leading-[1.65] text-[#3c5676]">
              {c.intro}{' '}
              <a
                href="https://shop.sloanreview.mit.edu/store/the-silent-killers-of-strategy-implementation-and-learning"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#174b90] underline underline-offset-4 hover:text-[#0b2545]"
              >
                {c.citation}
              </a>
            </p>
          </div>

          <div className="flex w-fit flex-wrap items-center gap-1 rounded-xl border border-[#0b2545]/10 bg-white p-1">
            {(['Alle', 'Richting', 'Leren', 'Uitvoering'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                aria-pressed={filter === cat}
                className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  filter === cat
                    ? 'bg-[#0b2545] text-white'
                    : 'text-[#3c5676] hover:text-[#0b2545]'
                }`}
              >
                {cat === 'Alle' ? c.all : c.categories[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* Silent Killers Grid */}
        <div className="mb-16 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {visibleKillers.map((killer) => (
            <details
              key={killer.id}
              className="flex flex-col justify-between rounded-2xl border border-[#0b2545]/10 bg-white p-6 lg:p-7"
            >
              <summary className="cursor-pointer">
                <span className="mb-2 block text-xs font-semibold tracking-wide text-[#174b90] uppercase">
                  {c.categories[killer.category]}
                </span>
                <span className="block text-lg font-bold tracking-tight text-[#0b2545]">{killer.title}</span>
              </summary>

                <dl className="mt-4 space-y-3 border-t border-[#0b2545]/10 pt-4 text-sm leading-relaxed">
                  <div>
                    <dt className="inline font-bold text-[#0b2545]">{c.signal}</dt>
                    <dd className="inline text-[#3c5676]">{killer.signal}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-[#0b2545]">{c.cause}</dt>
                    <dd className="inline text-[#3c5676]">{killer.cause}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-[#0b2545]">
                      {c.portfolio}{' '}
                    </dt>
                    <dd className="inline text-[#3c5676]">{killer.portfolioCheck}</dd>
                  </div>
                </dl>
            </details>
          ))}
        </div>

        {/* Research Benchmarks */}
        <div className="border-t border-[#0b2545]/10 pt-12">
          <div className="mb-8 max-w-2xl">
            <h3 className="mb-2 text-xl font-bold tracking-tight text-[#0b2545]">
              {c.researchTitle}
            </h3>
            <p className="text-sm leading-relaxed text-[#3c5676]">
              {c.researchIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {t.research.map((fig) => (
              <div
                key={fig.stat}
                className="flex flex-col justify-between rounded-2xl border border-[#0b2545]/10 bg-white p-6"
              >
                <div>
                  <p className="mb-2 font-mono text-2xl font-bold text-[#174b90] tabular-nums">
                    {fig.stat}
                  </p>
                  <h4 className="mb-2 text-sm font-bold text-[#0b2545]">{fig.title}</h4>
                  <p className="text-sm leading-relaxed text-[#3c5676]">{fig.summary}</p>
                </div>

                <a
                  href={fig.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 border-t border-[#0b2545]/10 pt-3 text-xs font-semibold text-[#174b90] hover:text-[#0b2545] hover:underline"
                >
                  <span>{fig.citation}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
