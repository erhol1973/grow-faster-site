import { ArrowRight } from 'lucide-react';
import { DIAGNOSIS_DELIVERABLES, DIAGNOSIS_STEPS } from '../../data/dienstenContent';

export function DiagnosisStartSection() {
  return (
    <section
      id="diagnose-start"
      tabIndex={-1}
      aria-labelledby="diagnose-start-title"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-6 py-16 lg:px-14 lg:py-24"
    >
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left: How a diagnosis starts */}
        <div className="lg:col-span-5">
          <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
            Aanpak bij aanvang
          </p>
          <h2
            id="diagnose-start-title"
            className="mb-4 max-w-[18ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
          >
            Zo start u een diagnose
          </h2>
          <p className="mb-8 text-[16px] leading-[1.65] text-[#3c5676]">
            U beslist stap voor stap. Eerst toetsen we de relevantie, daarna leggen we de
            onderzoeksvraag, vaste prijs, teaminzet en opleverdatum vast.
          </p>

          <ol className="space-y-4">
            {DIAGNOSIS_STEPS.map((item) => (
              <li
                key={item.step}
                className="rounded-xl border border-[#0b2545]/10 bg-[#f8fafc] p-5"
              >
                <div className="mb-1.5 flex items-baseline gap-3">
                  <span className="font-mono text-xs font-bold text-[#174b90] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="text-base font-bold text-[#0b2545]">{item.title}</h3>
                </div>
                <p className="pl-7 text-sm leading-relaxed text-[#3c5676]">{item.detail}</p>
              </li>
            ))}
          </ol>

          <section aria-labelledby="diagnose-example-title" className="mt-8 border-t border-[#0b2545]/15 pt-6">
            <h3 id="diagnose-example-title" className="mb-3 text-lg font-bold text-[#0b2545]">
              Fictief voorbeeld van een diagnoseopdracht
            </h3>
            <div className="space-y-3 text-sm leading-relaxed text-[#3c5676]">
              <p><strong>Doel en proces.</strong> Onderzoek of de tijd tussen een offerteaanvraag en de bevestiging van een leverdatum korter kan.</p>
              <p><strong>Mensen en gegevens.</strong> De proceseigenaar, verkoop en planning bekijken aanvraagmomenten, bevestigde leverdata en afwijkingen van de normale route.</p>
              <p><strong>Beslisnota.</strong> De directie krijgt de nulmeting en mogelijke vervolgstappen, inclusief de optie om nog niet in te grijpen. Bij een voorgestelde proef horen meetcriteria.</p>
              <p>Ontbreken gegevens, dan spreken we af wat eerst moet worden vastgelegd en welke conclusies nog niet mogelijk zijn.</p>
            </div>
          </section>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <a
              href="/contact/"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#174b90] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0b2545]"
            >
              <span>Bespreek uw doelstelling</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#erp-praktijkcase"
              className="text-sm font-bold text-[#174b90] underline decoration-[#174b90]/35 underline-offset-4 hover:text-[#0b2545]"
            >
              Bekijk de ERP-praktijkcase
            </a>
          </div>
        </div>

        {/* Right: Deliverables after the first diagnosis */}
        <div
          id="diagnose-uitkomst"
          aria-labelledby="service-deliverables-title"
          className="rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] p-7 lg:col-span-7 lg:p-10"
        >
          <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
            Concrete oplevering
          </p>
          <h2 id="service-deliverables-title" className="mb-6 max-w-[22ch] text-[clamp(1.45rem,2.4vw,2.1rem)] leading-[1.15] font-bold tracking-[-0.03em] text-[#0b2545]">
            Wat u na een eerste diagnose in handen hebt
          </h2>

          <ul className="space-y-4">
            {DIAGNOSIS_DELIVERABLES.map((item) => (
              <li key={item.index}
                className="rounded-xl border border-[#0b2545]/10 bg-white p-6"
              >
                <div className="mb-2 flex items-baseline gap-3">
                  <span className="font-mono text-xs font-bold text-[#174b90] tabular-nums">
                    {item.index}
                  </span>
                  <h3 className="text-lg font-bold tracking-tight text-[#0b2545]">
                    {item.title}
                  </h3>
                </div>
                <p className="pl-7 text-[15px] leading-[1.6] text-[#3c5676]">
                  {item.description}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-[#0b2545]/10 pt-5">
            <a
              href="#voorbeeldbeslisnota"
              className="inline-flex min-h-[40px] items-center gap-2 text-sm font-bold text-[#174b90] underline decoration-[#174b90]/35 underline-offset-4 hover:text-[#0b2545]"
            >
              <span>Bekijk de voorbeeldbeslisnota</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
