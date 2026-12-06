import { IntakeLink } from "../IntakeLink";
import { useState } from 'react';

const FOUNDER_PHOTO = '/img/gemini/diensten_executive_fit_1796387060245.webp';

export function FitAndContactSection() {
  const [imgError, setImgError] = useState(false);
  return (
    <>
      {/* Suitability & Founder Leadership */}
      <section
        id="diagnose-geschiktheid"
        aria-labelledby="service-fit-title"
        className="mx-auto max-w-[1440px] px-6 py-16 lg:px-14 lg:py-24"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Geschiktheid &amp; leiding
            </p>
            <h2
              id="service-fit-title"
              className="mb-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Wanneer is een diagnose zinvol?
            </h2>
            <p className="mb-5 text-[16px] leading-[1.65] text-[#3c5676]">
              Een diagnose helpt wanneer de achterstand zichtbaar is en er verschillende
              verklaringen circuleren. Denk aan een groeiproject dat steeds capaciteit verliest of
              klanten die te lang op uitsluitsel wachten. Breng zo mogelijk de doelwaarde, de
              huidige prestatie en enkele dossiers mee. Samen bepalen we welk besluit uw directie
              moet nemen.
            </p>

            <div className="rounded-xl border border-[#0b2545]/10 bg-[#f8fafc] p-5">
              <p className="text-sm font-bold text-[#0b2545]">
                Onderzoeksleiding · Erlend Hollebosch
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#3c5676]">
                Oprichter Erlend Hollebosch leidt het onderzoek persoonlijk, op basis van meer dan
                twintig jaar ervaring in programmamanagement, PMO, governance en
                bedrijfstransformatie.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] lg:col-span-6">
            {imgError ? (
              <div className="flex aspect-video items-center justify-center p-8 text-center text-sm text-[#3c5676]">
                Strategisch overleg tussen directie en begeleider.
              </div>
            ) : (
              <img
                src={FOUNDER_PHOTO}
                alt="Adviseur en directielid bespreken de voorbereiding van een diagnose."
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="aspect-video w-full object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* Contact Band */}
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="border-t border-[#b9cde6] bg-gradient-to-br from-[#e2edf7] to-[#f5f9fc] py-16 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-14">
          <div className="lg:col-span-6">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Directiegesprek plannen
            </p>
            <h2
              id="contact-title"
              className="mb-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Welke strategische doelstelling blijft achter?
            </h2>
            <p className="mb-6 max-w-[54ch] text-[16px] leading-[1.65] text-[#3c5676]">
              Bespreek één doelstelling en één beslissing in een eerste vertrouwelijk gesprek.
              Liever rechtstreeks mailen?{' '}
              <a
                href="mailto:info@grow-faster.be"
                className="font-bold text-[#174b90] underline underline-offset-4 hover:text-[#0b2545]"
              >
                info@grow-faster.be
              </a>
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#0b2545]/12 bg-white p-6 shadow-xs lg:p-8">
              <IntakeLink />
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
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
              Strategy Execution Intelligence · Diensten
            </span>
          </div>

          <nav
            aria-label="Voetnavigatie"
            className="flex flex-wrap items-center gap-6 font-semibold text-[#174b90]"
          >
            <a href="#diagnose-start" className="hover:text-[#0b2545] hover:underline">
              Diagnose
            </a>
            <a href="#voorbeeldbeslisnota" className="hover:text-[#0b2545] hover:underline">
              Beslisnota
            </a>
            <a href="#erp-praktijkcase" className="hover:text-[#0b2545] hover:underline">
              ERP-praktijkcase
            </a>
            <a href="#diagnose-geschiktheid" className="hover:text-[#0b2545] hover:underline">
              Over Grow Faster
            </a>
            <a href="#contact" className="hover:text-[#0b2545] hover:underline">
              Contact
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
