import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ERP_METRICS, MANDATE_ROLES } from '../../data/resultatenContent';

const ERP_ALIGNMENT_PHOTO = '/img/gemini/resultaten_erp_alignment_1796385301371.webp';
const MANDATE_PHOTO = '/img/gemini/resultaten_mandate_governance_1796385301284.webp';

export function ErpCaseAndMandateSection() {
  const [erpImgErr, setErpImgErr] = useState(false);
  const [mandateImgErr, setMandateImgErr] = useState(false);

  return (
    <div className="bg-white">
      {/* 1. Geanonimiseerde ERP-praktijkcase */}
      <section
        id="erp-resultaat"
        aria-labelledby="erp-resultaat-title"
        className="mx-auto max-w-[1440px] px-6 py-16 lg:px-14 lg:py-24"
      >
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
                Geanonimiseerde ERP-praktijkcase
              </p>
              <h2
                id="erp-resultaat-title"
                className="mb-5 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
              >
                Eén productvisie gaf het ERP-programma richting
              </h2>

              <div className="space-y-4 border-t border-[#0b2545]/10 pt-5 text-[15px] leading-[1.65] text-[#3c5676]">
                <p>
                  De projectsturing volgde de opleveringen per afdeling. Het ERP-programma als
                  geheel liep vast.
                </p>
                <p>
                  <strong className="font-bold text-[#0b2545]">Directiebeslissing: </strong>
                  De directie ging het ERP als product sturen. Eén productvisie vertaalde de
                  strategische doelen naar gedeelde prioriteiten voor de teams.
                </p>
                <p>
                  <strong className="font-bold text-[#0b2545]">Gerapporteerde uitkomst: </strong>
                  Na de omslag werd een hogere gebruikerstevredenheid over het ERP-pakket
                  gerapporteerd. De teams volgden consequent dezelfde indicatoren voor tempo en
                  bedrijfswaarde.
                </p>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-3 border-t border-[#0b2545]/10 pt-6 sm:grid-cols-2">
              {ERP_METRICS.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#0b2545]/10 bg-[#f8fafc] p-4"
                >
                  <p className="text-sm font-bold text-[#0b2545]">{item.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#3c5676]">{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-5">
              <a href="/diensten/#erp-praktijkcase" className="inline-flex min-h-11 items-center text-sm font-bold text-[#174b90] underline">Lees de volledige ERP-praktijkcase</a>
              <a
                href="#outcome"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#174b90] underline decoration-[#174b90]/35 underline-offset-4 transition-colors hover:text-[#0b2545]"
              >
                <span>Bekijk hoe een proef snelheid én kwaliteit meet</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc]">
              {erpImgErr ? (
                <div className="flex aspect-video h-full items-center justify-center p-8 text-center text-sm text-[#3c5676]">
                  Directie en productverantwoordelijke stemmen ERP-prioriteiten af langs één
                  gedeelde productvisie.
                </div>
              ) : (
                <img
                  src={ERP_ALIGNMENT_PHOTO}
                  alt="Twee senior managers van middelbare leeftijd stemmen bij daglicht de gedeelde ERP-productroadmap en cyclusindicatoren af."
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setErpImgErr(true)}
                  className="aspect-video w-full object-cover lg:h-full"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Mandaat & Grenzen */}
      <section
        id="mandate"
        aria-labelledby="mandate-title"
        className="border-t border-[#0b2545]/10 bg-[#f8fafc] py-16 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-stretch gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-14">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc]">
              {mandateImgErr ? (
                <div className="flex aspect-[4/3] h-full items-center justify-center p-8 text-center text-sm text-[#3c5676]">
                  Sponsor en proceseigenaar leggen vooraf het mandaat en de herbeslisdatum vast.
                </div>
              ) : (
                <img
                  src={MANDATE_PHOTO}
                  alt="Senior sponsor en proceseigenaar tussen 40 en 58 jaar bespreken het mandaatdocument en de afgesproken grenzen van de proef."
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setMandateImgErr(true)}
                  className="aspect-[4/3] w-full object-cover lg:h-full"
                />
              )}
            </div>
          </div>

          <div className="order-1 flex flex-col justify-center lg:order-2 lg:col-span-6">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Bestuurlijke afbakening
            </p>
            <h2
              id="mandate-title"
              className="mb-6 max-w-[20ch] text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Wie krijgt het mandaat om de werkwijze te wijzigen?
            </h2>

            <dl className="divide-y divide-[#0b2545]/10 border-t border-[#0b2545]/10">
              {MANDATE_ROLES.map((item) => (
                <div key={item.index} className="py-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-bold text-[#174b90] tabular-nums">
                      {item.index}
                    </span>
                    <dt className="text-base font-bold text-[#0b2545]">{item.role}</dt>
                  </div>
                  <dd className="mt-1 pl-7 text-sm leading-relaxed text-[#3c5676]">
                    {item.responsibility}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
