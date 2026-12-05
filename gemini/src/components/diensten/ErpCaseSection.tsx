import { useState } from 'react';
import { ERP_CASE_METRICS } from '../../data/dienstenContent';

const CASE_PHOTO = '/img/gemini/diensten_erp_case_1796387060590.webp';

export function ErpCaseSection() {
  const [phaseView, setPhaseView] = useState<'ingreep' | 'uitgangssituatie'>('ingreep');
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="erp-praktijkcase"
      aria-labelledby="erp-case-title"
      className="border-t border-[#0b2545]/10 bg-[#f8fafc] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        {/* Header */}
        <div className="mb-10 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Geanonimiseerde ERP-praktijkcase
            </p>
            <h2
              id="erp-case-title"
              className="mb-4 max-w-[22ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Een ERP-programma krijgt richting met een productvisie
            </h2>
            <p className="max-w-[64ch] text-[16px] leading-[1.65] text-[#3c5676]">
              De projectsturing volgde de opleveringen per afdeling, terwijl het ERP-programma als
              geheel vastliep. De organisatie wilde productgericht werken om sneller waarde te
              leveren en de klanttevredenheid te verhogen.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-white lg:col-span-5">
            {imgError ? (
              <div className="flex aspect-video items-center justify-center p-6 text-center text-sm text-[#3c5676]">
                Directieoverleg over ERP-prioriteiten en productvisie.
              </div>
            ) : (
              <img
                src={CASE_PHOTO}
                alt="Directieleden bespreken de verschuiving naar productgerichte ERP-sturing."
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="aspect-video w-full object-cover"
              />
            )}
          </div>
        </div>

        {/* Directiebeslissing & Uitkomst Highlight Strip */}
        <dl className="service-case-summary mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#0b2545]/10 bg-white p-7">
            <dt className="mb-2 text-xs font-bold tracking-wide text-[#174b90] uppercase">
              Directiebeslissing
            </dt>
            <dd className="text-[16px] leading-[1.6] font-semibold text-[#0b2545]">
              Het ERP als product sturen, met één productvisie die de strategische doelstellingen
              vertaalt naar prioriteiten voor de teams.
            </dd>
          </div>

          <div className="rounded-2xl border border-[#174b90]/25 bg-[#edf4fc] p-7">
            <dt className="mb-2 text-xs font-bold tracking-wide text-[#174b90] uppercase">
              Gerapporteerde uitkomst
            </dt>
            <dd className="text-[16px] leading-[1.6] font-semibold text-[#0b2545]">
              Na de omslag werd een aantoonbaar hogere gebruikerstevredenheid over het ERP-pakket
              gerapporteerd.
            </dd>
          </div>
        </dl>

        {/* Uitgangssituatie vs Ingreep + 4 Renewed KPIs */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#0b2545]/10 bg-white p-7 lg:col-span-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#0b2545]/10 pb-4">
              <h3 className="text-lg font-bold text-[#0b2545]">Transformatie in het werk</h3>
              <div className="flex items-center gap-1 rounded-lg bg-[#edf4fc] p-1">
                <button
                  type="button"
                  onClick={() => setPhaseView('uitgangssituatie')}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    phaseView === 'uitgangssituatie'
                      ? 'bg-[#0b2545] text-white'
                      : 'text-[#3c5676] hover:text-[#0b2545]'
                  }`}
                >
                  Uitgangssituatie
                </button>
                <button
                  type="button"
                  onClick={() => setPhaseView('ingreep')}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    phaseView === 'ingreep'
                      ? 'bg-[#0b2545] text-white'
                      : 'text-[#3c5676] hover:text-[#0b2545]'
                  }`}
                >
                  De ingreep
                </button>
              </div>
            </div>

            {phaseView === 'uitgangssituatie' ? (
              <p className="text-[15px] leading-[1.7] text-[#3c5676]">
                De afspraken lagen vast, maar elke afdeling hield haar eigen werkwijze aan. De
                sturing vroeg dat teams een vast raamwerk volgden dat slecht aansloot bij de
                opdracht: de teams configureerden vooral het ERP-pakket, terwijl maatwerk de
                uitzondering was.
              </p>
            ) : (
              <p className="text-[15px] leading-[1.7] text-[#3c5676]">
                De organisatie paste het operating model aan en stelde de behoeften van
                eindgebruikers en klanten centraal. In een helder productvisiestatement werden de
                strategische doelstellingen vertaald naar een gedeelde richting voor het
                ERP-product. Die visie gaf teams houvast bij het prioriteren van verbeteringen.
              </p>
            )}
          </div>

          {/* 4 Renewed KPIs */}
          <div className="rounded-2xl border border-[#0b2545]/10 bg-white p-7 lg:col-span-6">
            <h3 className="mb-5 border-b border-[#0b2545]/10 pb-4 text-lg font-bold text-[#0b2545]">
              Vernieuwde KPI’s voor sturing
            </h3>

            <ul className="service-case-metrics grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ERP_CASE_METRICS.map((metric) => (
                <li
                  key={metric.index}
                  className="rounded-xl border border-[#0b2545]/8 bg-[#f8fafc] p-4"
                >
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <strong className="text-sm font-bold text-[#0b2545]">{metric.name}</strong>
                    <span className="font-mono text-xs font-semibold text-[#174b90] tabular-nums">
                      {metric.index}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#3c5676]">{metric.definition}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
