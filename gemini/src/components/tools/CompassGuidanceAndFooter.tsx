import { useState } from 'react';
import { COMPASS_USAGE_PRINCIPLES } from '../../data/toolsContent';

const WORKSHOP_PHOTO = '/img/gemini/tools_workshop_review_1796386631248.webp';

export function CompassGuidanceAndFooter() {
  const [imgErr, setImgErr] = useState(false);

  return (
    <>
      <section
        id="methodiek"
        aria-labelledby="methodiek-title"
        className="border-t border-[#0b2545]/10 bg-[#f8fafc] py-16 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-stretch gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-14">
          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc]">
              {imgErr ? (
                <div className="flex aspect-[4/3] h-full items-center justify-center p-8 text-center text-sm text-[#3c5676]">
                  Adviseur en directeur bespreken de gekozen proef van twee weken en de nulmeting.
                </div>
              ) : (
                <img
                  src={WORKSHOP_PHOTO}
                  alt="Senior adviseur en afdelingsdirecteur tussen 40 en 58 jaar bespreken de tweewekelijkse proefaanpak en checklist aan een vergadertafel."
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErr(true)}
                  className="aspect-[4/3] w-full object-cover lg:h-full"
                />
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Werkwijze achter het kompas
            </p>
            <h2
              id="methodiek-title"
              className="mb-6 max-w-[20ch] text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Van kwadrant naar gerichte proef van twee weken
            </h2>

            <div className="divide-y divide-[#0b2545]/10 border-t border-[#0b2545]/10">
              {COMPASS_USAGE_PRINCIPLES.map((item) => (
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
            <a href="/contact/#strategy-request" className="mt-5 self-start font-semibold text-[#174b90] underline">
              Bespreek uw proef via het contactformulier
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#b9cde6] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-6 py-7 text-sm lg:px-14">
          <div className="flex flex-wrap items-center gap-3">
            <a href="#top" className="font-bold text-[#0b2545] hover:underline">
              Grow Faster
            </a>
            <span aria-hidden="true" className="text-[#b9cde6]">
              ·
            </span>
            <span className="text-xs text-[#3c5676]">
              Tools &amp; Prioriteitenkompas ·{' '}
              <a
                href="mailto:info@grow-faster.be"
                className="font-semibold text-[#174b90] hover:underline"
              >
                info@grow-faster.be
              </a>
            </span>
          </div>

          <nav
            aria-label="Voetnavigatie"
            className="flex flex-wrap items-center gap-6 font-semibold text-[#174b90]"
          >
            <a href="#prioriteitenkompas" className="hover:text-[#0b2545] hover:underline">
              Prioriteitenkompas
            </a>
            <a href="#prioriteitenkaart" className="hover:text-[#0b2545] hover:underline">
              Prioriteitenkaart
            </a>
            <a href="#proefplan" className="hover:text-[#0b2545] hover:underline">
              Proefplan
            </a>
            <a href="#methodiek" className="hover:text-[#0b2545] hover:underline">
              Werkwijze
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
