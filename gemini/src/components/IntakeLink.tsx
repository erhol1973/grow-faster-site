export interface IntakeCopy { prompt: string; form: string; href: string; privacy?: [string, string] }

const DUTCH: IntakeCopy = {
  prompt: 'Vermeld het resultaat dat achterblijft en de beslissing die voorligt.',
  form: 'Open het contactformulier',
  href: '/contact/#strategy-request',
  privacy: ['/contact/#gegevens', 'Hoe we uw gegevens gebruiken'],
};

export function IntakeLink({ copy = DUTCH }: { copy?: IntakeCopy }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-[#3c5676]">{copy.prompt}</p>
      <a className="inline-flex min-h-[46px] items-center rounded-full bg-[#174b90] px-5 py-2 text-sm font-bold text-white" href={copy.href}>{copy.form}</a>
      {copy.privacy && <p><a className="text-sm text-[#174b90] underline" href={copy.privacy[0]}>{copy.privacy[1]}</a></p>}
    </div>
  );
}
