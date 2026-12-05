import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  BLOG_ARTICLES,
  BLOG_CLUSTER_PHOTOS,
  type BlogArticle,
} from '../../data/inzichtenContent';

const CLUSTERS: Array<{ id: BlogArticle['clusterId']; title: string }> = [
  { id: 'capaciteit', title: 'Groeiprojecten & rendement' },
  { id: 'klantbeslissing', title: 'Klantbeslissingen & leverbelofte' },
  { id: 'ai-opschaling', title: 'AI-investeringen & opschaling' },
];

export function BlogDossiersSection() {
  const [activeCluster, setActiveCluster] = useState<'alle' | BlogArticle['clusterId']>('alle');
  const [selectedSlug, setSelectedSlug] = useState<string>(BLOG_ARTICLES[0].slug);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const visibleClusters =
    activeCluster === 'alle' ? CLUSTERS : CLUSTERS.filter((c) => c.id === activeCluster);

  const selectedArticle =
    BLOG_ARTICLES.find((a) => a.slug === selectedSlug) ?? BLOG_ARTICLES[0];

  return (
    <section
      id="blog"
      aria-labelledby="blog-title"
      className="bg-white py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Blog · Zes directievraagstukken
            </p>
            <h2
              id="blog-title"
              className="max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Zes situaties waarin een strategisch doel achterblijft
            </h2>
          </div>

          {/* Interactive Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter directievraagstukken"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#edf4fc] p-1"
          >
            {[
              { id: 'alle' as const, label: 'Alle thema’s (6)' },
              { id: 'capaciteit' as const, label: 'Capaciteit & marge' },
              { id: 'klantbeslissing' as const, label: 'Klant & levering' },
              { id: 'ai-opschaling' as const, label: 'AI & opschaling' },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeCluster === tab.id}
                onClick={() => setActiveCluster(tab.id)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  activeCluster === tab.id
                    ? 'bg-[#0b2545] text-white'
                    : 'text-[#3c5676] hover:text-[#0b2545]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Thematic Visual Rows — Each using ONE unique photo paired with 2 article dossiers */}
        <div className="space-y-8">
          {visibleClusters.map((cluster) => {
            const photo = BLOG_CLUSTER_PHOTOS[cluster.id];
            const articles = BLOG_ARTICLES.filter((a) => a.clusterId === cluster.id);
            const hasErr = imgErrors[cluster.id];

            return (
              <div
                key={cluster.id}
                className="grid grid-cols-1 items-stretch gap-6 rounded-2xl border border-[#0b2545]/10 bg-[#f8fafc] p-5 lg:grid-cols-12 lg:p-6"
              >
                <div className="overflow-hidden rounded-xl border border-[#0b2545]/10 bg-[#edf4fc] lg:col-span-4">
                  {hasErr ? (
                    <div className="flex aspect-[4/3] h-full items-center justify-center p-6 text-center text-sm text-[#3c5676]">
                      {photo.label}
                    </div>
                  ) : (
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [cluster.id]: true }))
                      }
                      className="aspect-[4/3] w-full object-cover lg:h-full"
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-8">
                  {articles.map((article) => {
                    const isSelected = selectedSlug === article.slug;
                    return (
                      <button
                        key={article.slug}
                        type="button"
                        onClick={() => setSelectedSlug(article.slug)}
                        aria-pressed={isSelected}
                        className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-all ${
                          isSelected
                            ? 'border-[#174b90] bg-white ring-1 ring-[#174b90]'
                            : 'border-[#0b2545]/10 bg-white hover:border-[#174b90]/40'
                        }`}
                      >
                        <div>
                          <div className="mb-2 flex items-center gap-2 text-xs text-[#3c5676]">
                            <span className="font-mono font-bold text-[#174b90] tabular-nums">
                              {article.index}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#174b90]">
                              {article.topic}
                            </span>
                          </div>
                          <h3 className="mb-2 text-base font-bold leading-snug text-[#0b2545]">
                            {article.title}
                          </h3>
                          <p className="text-sm leading-relaxed text-[#3c5676]">
                            {article.summary}
                          </p>
                        </div>

                        <p className="mt-4 border-t border-[#0b2545]/10 pt-3 text-xs font-bold text-[#174b90]">
                          {isSelected
                            ? 'Geselecteerd in leesvenster hieronder'
                            : 'Bekijk diagnose & meetcriterium'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Article Deep-Dive Inspection Bar */}
        <div className="mt-8 rounded-2xl border border-[#0b2545]/12 bg-[#edf4fc] p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="mb-1 font-mono text-xs font-bold text-[#174b90] tabular-nums">
                Dossier {selectedArticle.index} · {selectedArticle.topic}
              </p>
              <h3 className="mb-2 text-xl font-bold text-[#0b2545]">{selectedArticle.title}</h3>
              <p className="text-sm leading-relaxed text-[#3c5676]">{selectedArticle.summary}</p>
              <a
                href={`/blog/${selectedArticle.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#174b90] underline underline-offset-4 hover:text-[#0b2545]"
              >
                <span>Lees het volledige dossier op grow-faster.be</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                <p className="mb-1.5 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                  Te toetsen oorzaak
                </p>
                <p className="text-sm leading-relaxed text-[#0b2545]">
                  {selectedArticle.bottleneck}
                </p>
              </div>
              <div className="rounded-xl border border-[#0b2545]/10 bg-white p-5">
                <p className="mb-1.5 text-xs font-bold tracking-wide text-[#3c5676] uppercase">
                  Meetcriterium bij proef
                </p>
                <p className="text-sm leading-relaxed text-[#0b2545]">
                  {selectedArticle.measurement}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
