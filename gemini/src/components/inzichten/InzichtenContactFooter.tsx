import { IntakeLink } from "../IntakeLink";

export function InzichtenContactFooter() {
  return (
    <>
      <section
        id="contact"
        aria-labelledby="inzichten-contact-title"
        className="border-t border-[#b9cde6] bg-gradient-to-br from-[#e2edf7] to-[#f5f9fc] py-16 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-14">
          <div className="lg:col-span-6">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Verkennend directiegesprek
            </p>
            <h2
              id="inzichten-contact-title"
              className="mb-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Welke strategische doelstelling blijft achter?
            </h2>
            <p className="mb-6 max-w-[52ch] text-[16px] leading-[1.65] text-[#3c5676]">
              Vertel ons welk resultaat u wilt bereiken en waar uw team vandaag vastloopt. In een
              verkennend gesprek bekijken we welke beslissing u nodig hebt en hoe we u daarbij kunnen
              helpen.
            </p>
            <p className="text-sm text-[#3c5676]">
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
              Strategy Execution Intelligence · Inzichten
            </span>
          </div>

          <nav
            aria-label="Voetnavigatie"
            className="flex flex-wrap items-center gap-6 font-semibold text-[#174b90]"
          >
            <a href="/blog/" className="hover:text-[#0b2545] hover:underline">
              Blog
            </a>
            <a href="/executive-journal/" className="hover:text-[#0b2545] hover:underline">
              Executive Journal
            </a>
            <a href="/visie/" className="hover:text-[#0b2545] hover:underline">
              Onze visie
            </a>
            <a href="#strategie-in-cijfers" className="hover:text-[#0b2545] hover:underline">
              NBB-cijfers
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
