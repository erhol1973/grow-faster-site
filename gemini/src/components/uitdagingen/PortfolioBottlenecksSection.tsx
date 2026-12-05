import { ArrowRight } from 'lucide-react';
import { PORTFOLIO_CHALLENGES } from '../../data/uitdagingenContent';

interface PortfolioBottlenecksSectionProps {
  selectedId: string;
  onSelectId: (id: string) => void;
}

export function PortfolioBottlenecksSection({
  selectedId,
  onSelectId,
}: PortfolioBottlenecksSectionProps) {
  const activeChallenge =
    PORTFOLIO_CHALLENGES.find((c) => c.id === selectedId) ?? PORTFOLIO_CHALLENGES[0];

  return (
    <section
      id="knelpunten"
      className="mx-auto max-w-[1440px] px-6 py-16 lg:px-14 lg:py-24"
    >
      <div className="mb-10 max-w-2xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
          Vijf structurele portefeuilleknelpunten
        </p>
        <h2 className="mb-3 max-w-[22ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]">
          Waar stagneert de uitvoering in uw portefeuille?
        </h2>
        <p className="text-[15px] leading-[1.65] text-[#3c5676]">
          Selecteer het patroon dat het vaakst terugkeert in uw stuurgroepen of kwartaalreviews.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Directory List */}
        <div className="divide-y divide-[#0b2545]/10 border-t border-b border-[#0b2545]/10 lg:col-span-5">
          {PORTFOLIO_CHALLENGES.map((item) => {
            const active = item.id === activeChallenge.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectId(item.id)}
                aria-pressed={active}
                className={`flex w-full items-center justify-between gap-4 px-4 py-5 text-left transition-colors ${
                  active
                    ? 'bg-[#edf4fc] text-[#0b2545]'
                    : 'bg-white text-[#3c5676] hover:bg-[#f8fafc] hover:text-[#0b2545]'
                }`}
              >
                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-bold text-[#174b90] tabular-nums">
                      {item.index}
                    </span>
                    <span className="text-base font-bold text-[#0b2545]">{item.title}</span>
                  </div>
                  <p className="mt-0.5 pl-7 text-xs font-medium text-[#3c5676]">
                    {item.shortTitle}
                  </p>
                </div>
                <ArrowRight
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    active ? 'translate-x-0.5 text-[#174b90]' : 'opacity-40'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {/* Right Executive Brief */}
        <div className="lg:col-span-7">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-[#0b2545]/10 bg-[#f8fafc] p-7 lg:p-10">
            <div>
              <p className="mb-2 font-mono text-xs font-bold text-[#174b90] tabular-nums">
                Knelpunt {activeChallenge.index} · {activeChallenge.shortTitle}
              </p>
              <h3 className="mb-6 text-2xl font-bold tracking-tight text-[#0b2545]">
                {activeChallenge.title}
              </h3>

              <dl className="space-y-6">
                <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                  <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                    Wat merkt u?
                  </dt>
                  <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                    {activeChallenge.symptoms}
                  </dd>
                </div>

                <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                  <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                    Welke oorzaken toetst u?
                  </dt>
                  <dd className="text-[15px] leading-[1.6] text-[#3c5676]">
                    {activeChallenge.causes}
                  </dd>
                </div>

                <div className="rounded-xl border border-[#174b90]/25 bg-[#edf4fc] p-5">
                  <dt className="mb-1.5 text-xs font-bold tracking-wide text-[#0b2545] uppercase">
                    Waar kijkt u in de portefeuille?
                  </dt>
                  <dd className="text-[15px] leading-[1.6] text-[#0b2545]">
                    {activeChallenge.portfolioCheck}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
