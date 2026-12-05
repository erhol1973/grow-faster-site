import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Copy, Mail, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react';
import {
  BOTTLENECK_TRIALS,
  LEVEL_LABELS,
  SAMPLE_GOALS,
  type CompassGoalInput,
  type LevelValue,
} from '../../data/toolsContent';

interface RankedGoal extends CompassGoalInput {
  number: number;
  score: number;
}

export function PriorityCompassWorkspace() {
  const [goals, setGoals] = useState<CompassGoalInput[]>([
    { id: 'goal-1', name: '', impact: 2, delay: 2 },
  ]);
  const [formError, setFormError] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [blockId, setBlockId] = useState<'0' | '1' | '2' | '3'>('3');
  const [replyEmail, setReplyEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailReady, setEmailReady] = useState(false);
  const [copiedMail, setCopiedMail] = useState(false);

  const filledGoals: RankedGoal[] = goals
    .map((g, idx) => ({
      ...g,
      name: g.name.trim(),
      number: idx + 1,
      score: g.impact * g.delay,
    }))
    .filter((g) => g.name.length > 0);

  // Exact ranking rule from grow-faster.be/assets/priority-compass.js
  const rankedGoals = [...filledGoals].sort(
    (a, b) => b.score - a.score || b.impact - a.impact || a.number - b.number,
  );
  const winner = rankedGoals[0];
  const activeBlock =
    BOTTLENECK_TRIALS.find((b) => b.id === blockId) ?? BOTTLENECK_TRIALS[3];

  const handleAddGoal = () => {
    if (goals.length >= 3) return;
    setGoals((prev) => [
      ...prev,
      { id: `goal-${Date.now()}`, name: '', impact: 2, delay: 2 },
    ]);
    setHasSubmitted(false);
  };

  const handleRemoveLast = () => {
    if (goals.length <= 1) return;
    setGoals((prev) => prev.slice(0, -1));
    setHasSubmitted(false);
  };

  const handleLoadSample = () => {
    setGoals(SAMPLE_GOALS.map((g) => ({ ...g })));
    setFormError('');
    setHasSubmitted(true);
    setEmailReady(false);
  };

  const handleReset = () => {
    setGoals([{ id: 'goal-1', name: '', impact: 2, delay: 2 }]);
    setFormError('');
    setHasSubmitted(false);
    setEmailReady(false);
  };

  const handleGoalChange = (
    index: number,
    patch: Partial<Pick<CompassGoalInput, 'name' | 'impact' | 'delay'>>,
  ) => {
    setGoals((prev) =>
      prev.map((g, idx) => (idx === index ? { ...g, ...patch } : g)),
    );
    setHasSubmitted(false);
    setFormError('');
  };

  const handleCompareSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (filledGoals.length === 0) {
      setFormError('Vul minstens één strategisch doel in.');
      setHasSubmitted(false);
      return;
    }
    setFormError('');
    setBlockId('3');
    setEmailReady(false);
    setHasSubmitted(true);
  };

  const buildMailBody = () => {
    if (!winner) return '';
    return [
      `Strategisch doel: ${winner.name} (${winner.score}/9)`,
      `Knelpunt: ${activeBlock.label}`,
      ...activeBlock.steps.map((s, idx) => `${idx + 1}. ${s}`),
      `U kunt mij bereiken op ${replyEmail.trim()}`,
    ].join('\n\n');
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyEmail.trim());
    if (!validEmail) {
      setEmailError('Geef een geldig professioneel e-mailadres op.');
      setEmailReady(false);
      return;
    }
    setEmailError('');
    setEmailReady(true);
    setCopiedMail(false);
  };

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(buildMailBody());
      setCopiedMail(true);
    } catch {
      setCopiedMail(false);
    }
  };

  const mailtoHref = winner
    ? `mailto:info@grow-faster.be?subject=${encodeURIComponent(
        'Bespreking van mijn strategisch doel',
      )}&body=${encodeURIComponent(buildMailBody())}`
    : '#contact';

  return (
    <section
      id="prioriteitenkompas"
      aria-labelledby="kompas-heading"
      className="bg-white py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#0b2545]/10 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#174b90] uppercase">
              Interactief beslisinstrument
            </p>
            <h2
              id="kompas-heading"
              className="text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.1] font-bold tracking-[-0.035em] text-[#0b2545] [text-wrap:balance]"
            >
              Vergelijk uw doelen en bepaal uw focus
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            <button
              type="button"
              onClick={handleLoadSample}
              className="min-h-[40px] rounded-lg border border-[#174b90]/25 bg-[#edf4fc] px-4 py-2 text-xs font-bold text-[#174b90] whitespace-nowrap transition-colors hover:bg-[#dcefff]"
            >
              Laad voorbeeldvergelijking (3 doelen)
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#0b2545]/12 px-3.5 py-2 text-xs font-semibold text-[#3c5676] whitespace-nowrap transition-colors hover:bg-[#f8fafc] hover:text-[#0b2545]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Wis invoer</span>
            </button>
          </div>
        </div>

        {/* Two-Column Interactive Compass Grid */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Panel: Compare Goals Form */}
          <form id="compare"
            onSubmit={handleCompareSubmit}
            noValidate
            className="rounded-2xl border border-[#0b2545]/12 bg-[#f8fafc] p-6 lg:col-span-6 lg:p-8"
          >
            <div className="mb-5 flex items-baseline justify-between gap-2">
              <h3 className="text-lg font-bold text-[#0b2545]">Vergelijk uw doelen</h3>
              <span className="font-mono text-xs font-semibold text-[#3c5676] tabular-nums">
                {goals.length} / 3 doelen
              </span>
            </div>

            <div className="space-y-4">
              {goals.map((goal, idx) => (
                <fieldset
                  key={goal.id}
                  className="rounded-xl border border-[#0b2545]/10 bg-white p-5"
                >
                  <legend className="px-1.5 font-mono text-xs font-bold text-[#174b90] tabular-nums">
                    Doel {idx + 1}
                  </legend>

                  <label className="mb-3 block">
                    <span className="mb-1.5 block text-xs font-bold text-[#0b2545]">
                      Wat wilt u bereiken?
                    </span>
                    <input
                      type="text"
                      maxLength={120}
                      value={goal.name}
                      onChange={(e) => handleGoalChange(idx, { name: e.target.value })}
                      placeholder="Bijv. offertes binnen twee werkdagen bezorgen"
                      className="w-full rounded-lg border border-[#0b2545]/18 bg-white px-3.5 py-2.5 text-sm text-[#0b2545] placeholder:text-[#3c5676]/55 focus:border-[#174b90] focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold text-[#3c5676]">
                        Bedrijfsimpact
                      </span>
                      <select
                        value={goal.impact}
                        onChange={(e) =>
                          handleGoalChange(idx, {
                            impact: Number(e.target.value) as LevelValue,
                          })
                        }
                        className="w-full rounded-lg border border-[#0b2545]/18 bg-white px-3 py-2 text-sm font-medium text-[#0b2545] focus:border-[#174b90] focus:outline-none"
                      >
                        <option value={1}>Beperkt (1)</option>
                        <option value={2}>Gemiddeld (2)</option>
                        <option value={3}>Groot (3)</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold text-[#3c5676]">
                        Achterstand op plan
                      </span>
                      <select
                        value={goal.delay}
                        onChange={(e) =>
                          handleGoalChange(idx, {
                            delay: Number(e.target.value) as LevelValue,
                          })
                        }
                        className="w-full rounded-lg border border-[#0b2545]/18 bg-white px-3 py-2 text-sm font-medium text-[#0b2545] focus:border-[#174b90] focus:outline-none"
                      >
                        <option value={1}>Beperkt (1)</option>
                        <option value={2}>Gemiddeld (2)</option>
                        <option value={3}>Groot (3)</option>
                      </select>
                    </label>
                  </div>
                </fieldset>
              ))}
            </div>

            {formError && (
              <p role="alert" className="mt-4 text-xs font-semibold text-[#b91c1c]">
                {formError}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {goals.length < 3 && (
                <button
                  type="button"
                  onClick={handleAddGoal}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#0b2545]/20 bg-white px-4 py-2 text-sm font-semibold text-[#0b2545] transition-colors hover:bg-[#edf4fc]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Doel toevoegen</span>
                </button>
              )}

              {goals.length > 1 && (
                <button
                  type="button"
                  onClick={handleRemoveLast}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#0b2545]/15 bg-white px-4 py-2 text-sm font-medium text-[#3c5676] transition-colors hover:text-[#0b2545]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Laatste doel verwijderen</span>
                </button>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#174b90] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0b2545]"
              >
                <span>Bepaal mijn prioriteit</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          {/* Right Panel: Live 3x3 Priority Quadrant Plot */}
          <aside
            id="prioriteitenkaart"
            className="rounded-2xl border border-[#0b2545]/12 bg-[#f8fafc] p-6 lg:col-span-6 lg:p-8"
          >
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <h3 className="text-lg font-bold text-[#0b2545]">Uw prioriteitenkaart</h3>
              <span className="text-xs font-semibold text-[#174b90]">
                Grotere achterstand ↑
              </span>
            </div>

            {/* 3x3 Matrix Canvas */}
            <div className="relative mb-3 aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#0b2545]/15 bg-white">
              {/* Top-Right Priority Quadrant Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 h-1/3 w-1/3 bg-[#edf4fc]"
              />
              {/* 3x3 Hairline Grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
              >
                {Array.from({ length: 9 }).map((_, cellIdx) => (
                  <div key={cellIdx} className="border border-[#0b2545]/8" />
                ))}
              </div>

              {/* Axis Guide Labels inside Corners */}
              <span className="pointer-events-none absolute top-2.5 right-3 text-[11px] font-bold text-[#174b90]">
                Hoogste focus (9/9)
              </span>

              {/* Plotted Goal Markers */}
              {filledGoals.map((goal) => {
                const sameCell = filledGoals.filter(
                  (other) => other.impact === goal.impact && other.delay === goal.delay,
                );
                const idxInCell = sameCell.findIndex((o) => o.id === goal.id);
                const offsetPx = (idxInCell - (sameCell.length - 1) / 2) * 34;
                const leftPct = ((goal.impact - 0.5) * 100) / 3;
                const bottomPct = ((goal.delay - 0.5) * 100) / 3;
                const isWinner = hasSubmitted && winner?.id === goal.id;

                return (
                  <div
                    key={goal.id}
                    style={{
                      left: `calc(${leftPct}% + ${offsetPx}px)`,
                      bottom: `${bottomPct}%`,
                    }}
                    className={`absolute flex h-9 w-9 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full font-mono text-sm font-bold tabular-nums shadow-sm transition-all ${
                      isWinner
                        ? 'bg-[#0b2545] text-white ring-4 ring-[#84cbff]'
                        : 'bg-[#174b90] text-white'
                    }`}
                    title={`${goal.number}. ${goal.name} (${goal.score}/9)`}
                  >
                    {goal.number}
                  </div>
                );
              })}

              {filledGoals.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-[#3c5676]">
                  Uw doelen verschijnen hier zodra u ze invult.
                </div>
              )}
            </div>

            <div className="mb-4 flex items-center justify-between text-xs font-semibold text-[#174b90]">
              <span>Beperkt (1)</span>
              <span>Gemiddeld (2)</span>
              <span>Grotere bedrijfsimpact →</span>
            </div>

            {filledGoals.length > 0 && (
              <ul className="mb-4 divide-y divide-[#0b2545]/10 rounded-xl border border-[#0b2545]/10 bg-white px-4">
                {filledGoals.map((g) => (
                  <li
                    key={g.id}
                    className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
                  >
                    <span className="font-medium text-[#0b2545]">
                      <span className="mr-2 font-mono font-bold text-[#174b90] tabular-nums">
                        {g.number} ·
                      </span>
                      {g.name}
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold text-[#3c5676] tabular-nums">
                      {LEVEL_LABELS[g.impact]} / {LEVEL_LABELS[g.delay]} ({g.score}/9)
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <p className="text-xs leading-relaxed text-[#3c5676]">
              Rechtsboven staan doelen met zowel grote bedrijfsimpact als grote achterstand.
            </p>
          </aside>
        </div>

        {/* Result & 2-Week Trial Plan Panel */}
        <article
          id="proefplan"
          aria-labelledby="winner-heading"
          className="mt-10 rounded-2xl border border-[#0b2545]/15 bg-[#edf4fc] p-6 lg:p-10"
        >
          {hasSubmitted && winner ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left: Focus Ranking & Two-Week Trial Steps */}
              <div className="lg:col-span-7">
                <p className="mb-1 text-xs font-bold tracking-wide text-[#174b90] uppercase">
                  Aanbevolen prioriteit
                </p>
                <h3
                  id="winner-heading"
                  className="mb-2 text-2xl font-bold tracking-tight text-[#0b2545]"
                >
                  Uw focus · {winner.name}
                </h3>
                <p className="mb-3 text-xs leading-relaxed text-[#3c5676]">
                  De score is uw inschatting van impact maal achterstand (elk 1–3). Bij een gelijke
                  score telt impact eerst, daarna de invoervolgorde.
                </p>

                <div className="mb-6 flex flex-wrap gap-2">
                  {rankedGoals.map((g, i) => (
                    <span
                      key={g.id}
                      className={`font-mono text-xs font-bold tabular-nums ${
                        i === 0 ? 'text-[#0b2545]' : 'text-[#3c5676]'
                      }`}
                    >
                      {g.name} ({g.score}/9){i < rankedGoals.length - 1 ? ' · ' : ''}
                    </span>
                  ))}
                </div>

                {/* Bottleneck Selector */}
                <div className="mb-6 rounded-xl border border-[#0b2545]/12 bg-white p-5">
                  <label
                    htmlFor="kompas-block"
                    className="mb-2 block text-xs font-bold tracking-wide text-[#0b2545] uppercase"
                  >
                    Wat merkt uw team bij dit doel?
                  </label>
                  <select
                    id="kompas-block"
                    value={blockId}
                    onChange={(e) =>
                      setBlockId(e.target.value as '0' | '1' | '2' | '3')
                    }
                    className="w-full rounded-lg border border-[#0b2545]/18 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0b2545] focus:border-[#174b90] focus:outline-none"
                  >
                    {BOTTLENECK_TRIALS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <h4 className="mb-3 text-base font-bold text-[#0b2545]">
                  Uw proef voor twee weken
                </h4>
                <ol className="space-y-3">
                  {activeBlock.steps.map((stepText, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3.5 rounded-xl border border-[#0b2545]/10 bg-white p-4"
                    >
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#174b90] font-mono text-xs font-bold text-white tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-sm leading-relaxed text-[#0b2545]">{stepText}</span>
                    </li>
                  ))}
                </ol>

                <div className="mt-6 print:hidden">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#0b2545]/20 bg-white px-5 py-2 text-sm font-bold text-[#0b2545] transition-colors hover:bg-[#f8fafc]"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Bewaar als PDF of druk af</span>
                  </button>
                </div>
              </div>

              {/* Right: Conceptmail & Executive Review Request */}
              <div className="print:hidden rounded-2xl border border-[#0b2545]/12 bg-white p-6 lg:col-span-5">
                <h4 className="mb-2 text-lg font-bold text-[#0b2545]">
                  Laat Grow Faster met u meekijken
                </h4>
                <p className="mb-5 text-sm leading-relaxed text-[#3c5676]">
                  Bespreek uw proef met Grow Faster. U kunt de conceptmail met uw doel, knelpunt en
                  actieplan aanpassen vóór u verzendt naar{' '}
                  <span className="font-semibold text-[#0b2545]">info@grow-faster.be</span>.
                </p>

                <form onSubmit={handleReviewSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="kompas-email"
                      className="mb-1.5 block text-xs font-bold tracking-wide text-[#0b2545] uppercase"
                    >
                      Op welk e-mailadres wilt u antwoord?
                    </label>
                    <input
                      id="kompas-email"
                      type="email"
                      value={replyEmail}
                      onChange={(e) => setReplyEmail(e.target.value)}
                      placeholder="naam@bedrijf.be"
                      autoComplete="email"
                      className="w-full rounded-lg border border-[#0b2545]/18 bg-white px-3.5 py-2.5 text-sm text-[#0b2545] placeholder:text-[#3c5676]/60 focus:border-[#174b90] focus:outline-none"
                    />
                  </div>

                  {emailError && (
                    <p role="alert" className="text-xs font-semibold text-[#b91c1c]">
                      {emailError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#174b90] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0b2545]"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Genereer mijn conceptmail</span>
                  </button>
                </form>

                {emailReady && (
                  <div className="mt-5 rounded-xl border border-[#174b90]/25 bg-[#f8fafc] p-4">
                    <div className="mb-2 flex items-center gap-2 text-[#174b90]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span className="text-xs font-bold">Conceptmail klaar voor verzending</span>
                    </div>
                    <pre className="max-h-44 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#0b2545]/10 bg-white p-3 font-sans text-xs leading-relaxed text-[#0b2545]">
                      {buildMailBody()}
                    </pre>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={mailtoHref}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0b2545] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#174b90]"
                      >
                        <span>Open in e-mailprogramma</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyDraft}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#0b2545]/15 bg-white px-4 py-1.5 text-xs font-bold text-[#0b2545] hover:bg-[#edf4fc]"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copiedMail ? 'Gekopieerd' : 'Kopieer tekst'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3
                  id="winner-heading"
                  className="text-lg font-bold text-[#0b2545]"
                >
                  Nog geen prioriteit berekend
                </h3>
                <p className="mt-1 text-sm text-[#3c5676]">
                  Vul uw doelen links in en klik op <strong>Bepaal mijn prioriteit</strong> — of
                  laad de voorbeeldvergelijking om direct een tweewekelijkse proef te verkennen.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLoadSample}
                className="shrink-0 rounded-full bg-[#174b90] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0b2545]"
              >
                Toon met voorbeelddoelen
              </button>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
