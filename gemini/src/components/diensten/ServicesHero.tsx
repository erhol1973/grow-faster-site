import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SERVICE_OPTIONS, type ServiceOption } from '../../data/dienstenContent';

interface ServicesHeroProps {
  onSelectService?: (service: ServiceOption) => void;
}

export function ServicesHero({ onSelectService }: ServicesHeroProps) {
  const [activeId, setActiveId] = useState<ServiceOption['id']>('diagnose');
  const activeService = SERVICE_OPTIONS.find((s) => s.id === activeId) ?? SERVICE_OPTIONS[0];
  useEffect(() => {
    const selectFragment = () => {
      const option = SERVICE_OPTIONS.find(service => window.location.hash === '#dienst-'+service.id);
      if (option) setActiveId(option.id);
    };
    selectFragment();
    window.addEventListener('hashchange', selectFragment);
    return () => window.removeEventListener('hashchange', selectFragment);
  }, []);

  const handleSelect = (service: ServiceOption) => {
    setActiveId(service.id);
    onSelectService?.(service);
  };

  return (
    <section aria-labelledby="page-title" className="bg-[#0a1e34] text-white">
      <nav aria-label="Diensten" className="mx-auto flex max-w-[1440px] gap-5 overflow-x-auto px-6 lg:px-14">
        {SERVICE_OPTIONS.map(service => <a key={service.id} href={'#dienst-' + service.id}
          className="inline-flex min-h-11 shrink-0 items-center underline underline-offset-4">{service.title}</a>)}
      </nav>
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-6 pt-12 pb-12 lg:grid-cols-12 lg:gap-14 lg:px-14 lg:py-20">
        {/* Left Proposition */}
        <div className="lg:col-span-5">
          <p className="mb-4 text-xs font-medium tracking-[0.12em] text-[#8bc5ff] uppercase">
            Diensten voor directieteams · België
          </p>

          <h1
            id="page-title"
            className="mb-5 max-w-[15ch] text-[clamp(2.25rem,3.8vw,4.1rem)] leading-[1.06] font-bold tracking-[-0.04em] text-white [text-wrap:balance]"
          >
            Kies de hulp die past bij uw strategische knelpunt
          </h1>

          <p className="mb-8 max-w-[42ch] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-[1.58] text-[#c8daee]">
            Geen langlopende adviestrajecten op voorhand, maar een gerichte diagnose rond één
            bedreigd doel, één procesknelpunt of één openstaand directiebesluit.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="/contact/"
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#dcefff] px-6 py-3 text-[15px] font-bold text-[#102e50] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span>Bespreek uw doelstelling</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#erp-praktijkcase"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white/90 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#8bc5ff] hover:decoration-[#8bc5ff]"
            >
              Bekijk de ERP-praktijkcase
            </a>
          </div>
        </div>

        {/* Right: Interactive 3-Service Triage Panel */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-white/12 bg-[#0f2847] p-6 lg:p-8">
            <p className="mb-4 text-xs font-semibold tracking-[0.1em] text-[#8bc5ff] uppercase">
              Drie sporen voor directe uitvoering
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {SERVICE_OPTIONS.map((service) => {
                const isSelected = service.id === activeId;
                return (
                  <button
                    key={service.id}
                    id={'dienst-'+service.id}
                    style={{scrollMarginTop:'6rem'}}
                    type="button"
                    onClick={() => handleSelect(service)}
                    aria-pressed={isSelected}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-[#84cbff] bg-[#16365e] text-white'
                        : 'border-white/10 bg-[#0a1e34]/60 text-[#c8daee] hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <div>
                      <span className="mb-2 block font-mono text-xs font-bold text-[#8bc5ff] tabular-nums">
                        {service.index}
                      </span>
                      <span className="mb-1 block text-xs font-medium text-[#b9cfe6]">
                        {service.signal}
                      </span>
                      <span className="block text-base font-bold text-white">{service.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Service Detail Strip */}
            <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-white/12 bg-[#0a1e34] p-5 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <p className="text-sm font-semibold text-white">{activeService.summary}</p>
                <p className="mt-1 text-xs text-[#9cc0e6]">{activeService.deliverableHint}</p>
              </div>
              <a
                href={activeService.targetHref}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border border-white/20 bg-white/8 px-4 py-2 text-xs font-bold text-white whitespace-nowrap transition-colors hover:bg-white/15"
              >
                <span>{activeService.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Topic Anchor Bar */}
      <div className="border-t border-white/10 bg-[#0d2541]">
        <nav
          aria-label="Onderwerpen op deze pagina"
          className="mx-auto flex max-w-[1440px] items-center gap-6 overflow-x-auto px-6 py-3.5 text-xs font-semibold text-[#c8daee] lg:px-14"
        >
          {[
            ['#diagnose-start', 'Diagnosestart'],
            ['#diagnose-uitkomst', 'Opleveringen'],
            ['#voorbeeldbeslisnota', 'Voorbeeldbeslisnota'],
            ['#erp-praktijkcase', 'ERP-praktijkcase'],
            ['#diagnose-geschiktheid', 'Geschiktheid & leiding'],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline hover:underline-offset-4"
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
