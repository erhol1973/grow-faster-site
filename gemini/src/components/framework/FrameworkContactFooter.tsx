import { IntakeLink } from "../IntakeLink";

export function FrameworkContactFooter() {
  return (
    <>
      <section
        id="contact"
        aria-labelledby="audience-title"
        className="border-t border-[#b9cde6] bg-gradient-to-br from-[#e2edf7] to-[#f5f9fc] py-16 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-14">
          <div className="lg:col-span-6">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Verkennend directiegesprek
            </p>
            <h2
              id="audience-title"
              className="mb-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Over welk doel moet uw directie beslissen?
            </h2>
            <p className="mb-6 max-w-[54ch] text-[16px] leading-[1.65] text-[#3c5676]">
              Breng één doel mee dat achterblijft. In een verkennend gesprek bekijken we welke
              informatie uw directie nodig heeft om een volgende stap te kiezen.
            </p>
            <p className="text-sm text-[#3c5676]">
              Liever zelf mailen?{' '}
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
              <a className="action mt-3 inline-flex min-h-11 items-center text-sm font-bold text-[#174b90] underline" href="/contact/">Bespreek uw doelstelling</a>
            </div>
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
              Strategy Execution Intelligence · Werkwijze
            </span>
          </div>

          <nav
            aria-label="Voetnavigatie"
            className="flex flex-wrap items-center gap-6 font-semibold text-[#174b90]"
          >
            <a href="#dimensions" className="hover:text-[#0b2545] hover:underline">
              Aanpak
            </a>
            <a href="#twee-sporen" className="hover:text-[#0b2545] hover:underline">
              Twee sporen
            </a>
            <a href="#evidence" className="hover:text-[#0b2545] hover:underline">
              Onderbouwing
            </a>
            <a href="#voorbeeldanalyse" className="hover:text-[#0b2545] hover:underline">
              Praktijkvoorbeeld
            </a>
            <a href="/framework/volledige-aanpak/" className="hover:text-[#0b2545] hover:underline">Bekijk de volledige aanpak</a>
            <a href="/uitdagingen/" className="hover:text-[#0b2545] hover:underline">Verken de uitdagingen</a>
            <a href="/process-mining/" className="hover:text-[#0b2545] hover:underline">Process mining</a>
            <a href="/diagnose/" className="hover:text-[#0b2545] hover:underline">Diagnose</a>
            <a href="#contact" className="hover:text-[#0b2545] hover:underline">
              Contact
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
