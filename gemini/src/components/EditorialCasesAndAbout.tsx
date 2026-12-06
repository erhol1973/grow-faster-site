import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

const CASE_IMAGE = '/img/gemini/case_capacity_allocation_1796372960861.webp';
const ABOUT_IMAGE = '/img/gemini/about_executive_alignment_1796372961177.webp';

export function EditorialCasesAndAbout() {
  const [caseImgError, setCaseImgError] = useState(false);
  const [aboutImgError, setAboutImgError] = useState(false);

  return (
    <section className="mx-auto max-w-[1440px] space-y-16 px-6 py-16 lg:space-y-24 lg:px-14 lg:py-24">
      {/* Praktijkvoorbeeld */}
      <div id="case" className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] lg:col-span-6">
          {caseImgError ? (
            <div className="flex aspect-video items-center justify-center p-8 text-center text-sm text-[#3c5676]">
              Directieoverleg over capaciteitstoewijzing en projectprioriteiten.
            </div>
          ) : (
            <img
              src={CASE_IMAGE}
              alt="Twee directieleden bekijken samen de toewijzing van schaarse specialistencapaciteit op een laptop in een moderne vergaderruimte."
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setCaseImgError(true)}
              className="aspect-video w-full object-cover"
            />
          )}
        </div>

        <div className="lg:col-span-6">
          <p className="mb-2 text-xs font-bold tracking-[0.08em] text-[#174b90] uppercase">
            Praktijkvoorbeeld
          </p>
          <h2 className="mb-4 max-w-[20ch] text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.12] font-bold tracking-[-0.03em] text-[#0b2545] [text-wrap:balance]">
            Welk initiatief krijgt de schaarse capaciteit?
          </h2>
          <p className="mb-6 text-[16px] leading-[1.65] text-[#3c5676]">
            Fictief voorbeeld. Drie programma’s rekenen op dezelfde specialisten. Elk programma ligt
            volgens de eigen planning op koers, maar de gezamenlijke mijlpaal schuift op. De
            directie test wat er verandert als één initiatief voorrang krijgt en meet vooraf de
            impact op de overige lopende projecten.
          </p>

          <div className="flex flex-wrap items-center gap-6 border-t border-[#0b2545]/10 pt-5 text-sm font-bold text-[#174b90]">
            <a
              href="#approach"
              className="inline-flex min-h-[40px] items-center gap-1.5 underline decoration-[#174b90]/35 underline-offset-4 hover:text-[#0b2545]"
            >
              <span>Bekijk hoe de directie dit toetst</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-[40px] items-center gap-1.5 underline decoration-[#174b90]/35 underline-offset-4 hover:text-[#0b2545]"
            >
              <span>Bespreek een gelijkaardig vraagstuk</span>
            </a>
          </div>
        </div>
      </div>

      {/* Over Grow Faster */}
      <div
        id="about"
        className="grid grid-cols-1 items-center gap-10 border-t border-[#0b2545]/10 pt-16 lg:grid-cols-12 lg:gap-14"
      >
        <div className="lg:col-span-6">
          <p className="mb-2 text-xs font-bold tracking-[0.08em] text-[#174b90] uppercase">
            Over Grow Faster
          </p>
          <h2 className="mb-4 max-w-[20ch] text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.12] font-bold tracking-[-0.03em] text-[#0b2545] [text-wrap:balance]">
            Hoe wij met directieteams werken
          </h2>
          <p className="mb-6 text-[16px] leading-[1.65] text-[#3c5676]">
            Grow Faster brengt directie en betrokken teams samen rond één strategisch doel. Zonder
            dikke rapporten of vrijblijvende workshops onderzoeken we feitelijk welke keuzes de
            uitvoering bepalen en volgen we samen het effect van elke ingreep.
          </p>

          <div className="grid grid-cols-1 gap-4 border-t border-[#0b2545]/10 pt-5 sm:grid-cols-2">
            <div>
              <p className="text-sm font-bold text-[#0b2545]">Geen theoretische blauwdrukken</p>
              <p className="mt-1 text-sm text-[#3c5676]">
                We starten vanuit uw eigen dossiers, tijdstippen en concrete directiebesluiten.
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-[#0b2545]">Meetbare doorwerking</p>
              <p className="mt-1 text-sm text-[#3c5676]">
                Elke proef heeft vooraf een nulmeting, eigenaar en helder evaluatiemoment.
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc] lg:col-span-6">
          {aboutImgError ? (
            <div className="flex aspect-video items-center justify-center p-8 text-center text-sm text-[#3c5676]">
              Strategisch adviseur in gesprek met operationeel directeur in Brussel.
            </div>
          ) : (
            <img
              src={ABOUT_IMAGE}
              alt="Strategisch adviseur en operationeel directeur in gesprek bij daglicht langs een glazen wand in een Brusselse kantoorruimte."
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setAboutImgError(true)}
              className="aspect-video w-full object-cover"
            />
          )}
        </div>
      </div>
    </section>
  );
}
