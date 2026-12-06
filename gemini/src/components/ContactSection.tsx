import { IntakeLink } from "./IntakeLink";

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="audience-title"
      className="border-t border-[#b9cde6] bg-gradient-to-br from-[#e2edf7] to-[#f5f9fc] py-16 lg:py-24"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-14">
        <div className="lg:col-span-6">
          <p className="mb-3 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
            Eerste directiegesprek
          </p>
          <h2
            id="audience-title"
            className="mb-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
          >
            Welk doel schuift op, ondanks alle inspanningen?
          </h2>
          <p className="mb-6 max-w-[54ch] text-[16px] leading-[1.65] text-[#3c5676]">
            Breng één doelstelling mee die achterblijft en één beslissing waarover uw directieteam
            twijfelt. In een vertrouwelijk gesprek bekijken we wat u al weet, welke verklaring nog
            onzeker is en of een SEI-diagnose u helpt om te kiezen.
          </p>

          <div className="space-y-2 border-t border-[#0b2545]/10 pt-5 text-sm text-[#3c5676]">
            <p>
              Liever rechtstreeks mailen?{' '}
              <a
                href="mailto:info@grow-faster.be"
                className="font-bold text-[#174b90] underline underline-offset-4 hover:text-[#0b2545]"
              >
                info@grow-faster.be
              </a>
            </p>
            <p className="text-xs text-[#3c5676]">
              Discreet kennismakingsgesprek voor CEO, COO, CFO en directieteams · België
            </p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[#0b2545]/12 bg-white p-6 shadow-xs lg:p-8">
            <IntakeLink />
          </div>
        </div>
      </div>
    </section>
  );
}
