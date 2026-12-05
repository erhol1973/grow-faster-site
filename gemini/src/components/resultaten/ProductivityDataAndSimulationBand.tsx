import { VerifiedEvidence } from '../VerifiedEvidence';
import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { SIMULATION_PILLARS } from '../../data/resultatenContent';

const SIMULATION_PHOTO = '/img/gemini/resultaten_simulation_oversight_1796385302297.webp';

export function ProductivityDataAndSimulationBand() {
  const [simImgErr, setSimImgErr] = useState(false);

  return (
    <>
      {/* 1. VIVES & ECOOM-STORE Productivity Benchmark Band */}
      <VerifiedEvidence section="productiviteit-in-cijfers" />

      {/* 2. Waar helpen simulatie en AI? */}
      <section
        id="simulation"
        aria-labelledby="simulation-title"
        className="border-t border-[#0b2545]/10 bg-white py-16 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-stretch gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-14">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Beheerst ondersteunen · Mens aan het stuur
            </p>
            <h2
              id="simulation-title"
              className="mb-5 max-w-[20ch] text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Waar helpen simulatie en AI?
            </h2>

            <div className="divide-y divide-[#0b2545]/10 border-t border-[#0b2545]/10">
              {SIMULATION_PILLARS.map((item) => (
                <div key={item.step} className="py-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-bold text-[#174b90] tabular-nums">
                      {item.step}
                    </span>
                    <h3 className="text-base font-bold text-[#0b2545]">{item.title}</h3>
                  </div>
                  <p className="mt-1 pl-7 text-sm leading-relaxed text-[#3c5676]">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-[#0b2545]/10 bg-[#edf4fc]">
              {simImgErr ? (
                <div className="flex aspect-video h-full items-center justify-center p-8 text-center text-sm text-[#3c5676]">
                  Directie en operationeel verantwoordelijken beoordelen een knelpunt-simulatie en
                  afwijkende dossiers vooraleer op te schalen.
                </div>
              ) : (
                <img
                  src={SIMULATION_PHOTO}
                  alt="Een vrouwelijke directeur en een operationeel directeur tussen 40 en 58 jaar bespreken een proces-simulatie en uitzonderingencluster in een lichte vergaderruimte."
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setSimImgErr(true)}
                  className="aspect-video w-full object-cover lg:h-full"
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
