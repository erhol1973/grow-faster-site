import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { NBB_INVESTMENTS, VISION_PRINCIPLES } from '../../data/inzichtenContent';

const VISIE_PHOTO = '/img/gemini/inzichten_visie_alignment_1796385615183.webp';

export function VisionAndNbbDataSection() {
  const [imgErr, setImgErr] = useState(false);

  return (
    <>
      {/* 1. Onze visie — Enterprisecoherentie & Operating Model */}
      <section
        id="visie"
        aria-labelledby="visie-title"
        className="border-t border-[#0b2545]/10 bg-white py-16 lg:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
                  Onze visie · Enterprisecoherentie
                </p>
                <h2
                  id="visie-title"
                  className="mb-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
                >
                  Strategie wordt haalbaar als de organisatie samenwerkt
                </h2>
                <p className="mb-4 text-[15px] leading-[1.65] text-[#3c5676]">
                  Een strategische keuze werkt door in de organisatie zodra prioriteiten, middelen,
                  beslissingen en processen in dezelfde richting wijzen. Die samenhang noemen we
                  enterprisecoherentie.
                </p>
                <p className="mb-6 text-[15px] leading-[1.65] text-[#3c5676]">
                  <strong className="font-bold text-[#0b2545]">
                    Het operating model maakt keuzes zichtbaar:{' '}
                  </strong>
                  het legt vast wie beslist, hoe het werk van team tot team loopt en hoe de directie
                  bijstuurt. Daar wordt zichtbaar of de organisatie haar strategische keuze kan
                  uitvoeren.
                </p>
              </div>

              <div className="divide-y divide-[#0b2545]/10 border-t border-[#0b2545]/10">
                {VISION_PRINCIPLES.map((item) => (
                  <div key={item.step} className="py-4">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs font-bold text-[#174b90] tabular-nums">
                        {item.step}
                      </span>
                      <h3 className="text-base font-bold text-[#0b2545]">{item.title}</h3>
                    </div>
                    <p className="mt-1 pl-7 text-sm leading-relaxed text-[#3c5676]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc]">
                {imgErr ? (
                  <div className="flex aspect-[4/3] h-full items-center justify-center p-8 text-center text-sm text-[#3c5676]">
                    Directie stemt strategie, operating model en beslisbevoegdheden af in de
                    praktijk.
                  </div>
                ) : (
                  <img
                    src={VISIE_PHOTO}
                    alt="CEO en operationeel directeur tussen 40 en 58 jaar bespreken de samenhang van het operating model langs een glazen wand."
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErr(true)}
                    className="aspect-[4/3] w-full object-cover lg:h-full"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Strategie in cijfers — Nationale Bank van België (juni 2026) */}
      <section
        id="strategie-in-cijfers"
        aria-labelledby="strategie-in-cijfers-title"
        className="bg-[#0b2545] py-16 text-white lg:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <p className="mb-2 text-xs font-semibold tracking-[0.1em] text-[#8bc5ff] uppercase">
                Economisch kader · NBB juni 2026
              </p>
              <h2
                id="strategie-in-cijfers-title"
                className="mb-5 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-white [text-wrap:balance]"
              >
                Welk resultaat krijgt voorrang bij een investering?
              </h2>

              <div className="space-y-4 text-[15px] leading-[1.68] text-[#c8daee]">
                <p>
                  Kies welk bedrijfsresultaat de investering moet verbeteren. Spreek af wie ervoor
                  verantwoordelijk is en welk ander werk zo nodig plaatsmaakt.
                </p>
                <p>
                  De Nationale Bank van België raamde in juni 2026 dat de Belgische economie dat
                  jaar met 0,6% zou groeien en het volume van de bedrijfsinvesteringen met 3,1%.
                </p>
                <p className="font-medium text-white">
                  Grow Faster onderzoekt of prioriteiten, mensen, bevoegdheden en prestatieafspraken
                  elkaar in de praktijk versterken. Waar ze tegen elkaar in werken, richt een
                  gerichte aanpassing van het operating model de uitvoering opnieuw op het gewenste
                  resultaat.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure
                aria-labelledby="strategie-in-cijfers-investering"
                className="rounded-2xl border border-white/12 bg-[#102e52] p-7 lg:p-9"
              >
                <h3
                  id="strategie-in-cijfers-investering"
                  className="mb-6 text-lg font-bold tracking-tight text-white"
                >
                  Belgische bedrijfsinvesteringen (volumegroei)
                </h3>

                <ul role="list" className="space-y-5">
                  {NBB_INVESTMENTS.map((row) => {
                    const widthPct = Math.min(100, (row.value / 5) * 100);
                    return (
                      <li key={row.year}>
                        <div className="mb-2 flex items-baseline justify-between gap-4 text-sm">
                          <span className="text-[#dcefff]">{row.year}</span>
                          <strong className="font-mono text-sm font-bold text-white tabular-nums">
                            {row.valueText}
                          </strong>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                          <div
                            className={`h-full rounded-full ${
                              row.highlight ? 'bg-[#84cbff]' : 'bg-[#3c7bc4]'
                            }`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <figcaption className="mt-7 space-y-2 border-t border-white/12 pt-5 text-xs leading-relaxed text-[#b9cfe6]">
                  <p>
                    Jaarlijkse volumegroei. Voor 2025 gaat het om het cijfer in de publicatie van
                    juni 2026, voor 2026–2028 om de ramingen uit diezelfde publicatie (schaal 0–5%).
                  </p>
                  <a
                    href="https://www.nbb.be/doc/ts/publications/economicreview/2026/ecorevi2026_h02.pdf#page=8"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#8bc5ff] underline underline-offset-4 hover:text-white"
                  >
                    <span>
                      Bron · Nationale Bank van België, economische projecties van juni 2026, tabel
                      4
                    </span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
