import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TECHNIQUES } from '../data/homepageContent';

export function TechniquesBand() {
  const [selectedId, setSelectedId] = useState(TECHNIQUES[0].id);
  const activeItem = TECHNIQUES.find((t) => t.id === selectedId) ?? TECHNIQUES[0];

  return (
    <section id="techniques" className="bg-[#0b2545] py-16 text-white lg:py-24">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-semibold tracking-[0.12em] text-[#8bc5ff] uppercase">
            Instrumentarium
          </p>
          <h2 className="text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-white [text-wrap:balance]">
            Welke techniek beantwoordt uw vraag?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Capability Selector */}
          <div className="divide-y divide-white/12 border-t border-b border-white/12 lg:col-span-5">
            {TECHNIQUES.map((tech) => {
              const active = tech.id === selectedId;
              return (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => setSelectedId(tech.id)}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between gap-4 px-3 py-5 text-left transition-colors ${
                    active ? 'bg-white/8 text-white' : 'text-[#c8daee] hover:bg-white/4 hover:text-white'
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs font-semibold text-[#8bc5ff] tabular-nums">
                      {tech.index}
                    </span>
                    <span className="text-base font-bold tracking-tight sm:text-lg">
                      {tech.title}
                    </span>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      active ? 'translate-x-0.5 text-[#8bc5ff]' : 'opacity-45'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Executive Detail Brief */}
          <div className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[#102e52] p-7 lg:p-10">
              <div>
                <p className="mb-2 font-mono text-xs font-semibold text-[#8bc5ff] tabular-nums">
                  Techniek {activeItem.index}
                </p>
                <h3 className="mb-3 text-2xl font-bold tracking-tight text-white">
                  {activeItem.title}
                </h3>
                <p className="mb-4 text-base font-medium text-[#dcefff]">{activeItem.lead}</p>
                <p className="mb-8 text-[15px] leading-[1.68] text-[#c8daee]">
                  {activeItem.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 border-t border-white/12 pt-6 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs font-semibold tracking-wide text-[#8bc5ff] uppercase">
                    Directievraag
                  </p>
                  <p className="text-sm leading-relaxed text-white">
                    {activeItem.executiveQuestion}
                  </p>
                </div>
                <div>
                  <p className="mb-1 text-xs font-semibold tracking-wide text-[#8bc5ff] uppercase">
                    Concreet resultaat
                  </p>
                  <p className="text-sm leading-relaxed text-[#dcefff]">{activeItem.outcome}</p>
                </div>
              </div>

              {activeItem.linkLabel && activeItem.href && (
                <div className="mt-6 border-t border-white/12 pt-5">
                  <a
                    href={activeItem.href}
                    className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#a8dbff] underline underline-offset-4 hover:text-white"
                  >
                    <span>{activeItem.linkLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
