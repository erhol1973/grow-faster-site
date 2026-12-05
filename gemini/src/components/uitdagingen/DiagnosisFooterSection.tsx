import { IntakeLink } from "../IntakeLink";
import { ExternalLink } from 'lucide-react';

export function DiagnosisFooterSection() {
  return (
    <>
      {/* Greiner Context + Start Diagnosis */}
      <section
        id="diagnose-start"
        className="border-t border-[#b9cde6] bg-gradient-to-br from-[#e2edf7] to-[#f5f9fc] py-16 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-14">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
                Volgende stap voor uw directieteam
              </p>
              <h2 className="mb-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]">
                Zo start u een diagnose op één bedreigd doel
              </h2>
              <p className="mb-8 max-w-[54ch] text-[16px] leading-[1.65] text-[#3c5676]">
                Kies één doelstelling uit deze pagina die vandaag schuift. In een verkennend
                directiegesprek bepalen we samen wat het procesbewijs al toont en welke gerichte
                ingreep u als proef kunt testen.
              </p>
            </div>

            <aside className="rounded-2xl border border-[#0b2545]/10 bg-white/80 p-6">
              <h3 className="mb-1.5 text-sm font-bold text-[#0b2545]">Bron en achtergrond</h3>
              <p className="mb-3 text-sm leading-relaxed text-[#3c5676]">
                Organisatiegroei kan telkens nieuwe coördinatieproblemen zichtbaar maken. Deze
                pagina gebruikt dat als onderzoeksvraag voor uw eigen portefeuille.
              </p>
              <a
                href="https://naturalsciences.ucmerced.edu/sites/g/files/ufvvjh1296/f/page/documents/evolution_and_revolution_as_organizations_grow.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174b90] underline underline-offset-4 hover:text-[#0b2545]"
              >
                <span>Larry E. Greiner · Evolution and Revolution as Organizations Grow (1998)</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </aside>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#0b2545]/12 bg-white p-6 shadow-xs lg:p-8">
              <IntakeLink />
              <a className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#174b90] underline" href="/diensten/#diagnose-start">Lees hoe u een diagnose start</a>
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
              Strategy Execution Intelligence · Uitdagingen
            </span>
          </div>

          <nav
            aria-label="Voetnavigatie"
            className="flex flex-wrap items-center gap-6 font-semibold text-[#174b90]"
          >
            <a href="#stress-test" className="hover:text-[#0b2545] hover:underline">
              Haalbaarheid
            </a>
            <a href="#silent-killers" className="hover:text-[#0b2545] hover:underline">
              Silent killers
            </a>
            <a href="#dynamic-capabilities" className="hover:text-[#0b2545] hover:underline">
              Belgische C-suite
            </a>
            <a href="#knelpunten" className="hover:text-[#0b2545] hover:underline">
              Knelpunten
            </a>
            <a href="#diagnose-start" className="hover:text-[#0b2545] hover:underline">
              Diagnose
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
