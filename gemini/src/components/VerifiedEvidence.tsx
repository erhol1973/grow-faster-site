import evidence from '../data/verified-evidence.generated.json';

export function VerifiedEvidence({ section }: { section: keyof typeof evidence }) {
  // Build-time HTML from the existing checked-in evidence sections.
  return <section className="evidence-band" id={section} tabIndex={-1}
    aria-labelledby={section+'-title'} dangerouslySetInnerHTML={{__html:evidence[section]}} />;
}
