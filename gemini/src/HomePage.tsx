import type { ReactNode } from 'react';
import { HOME_COPY, type HomeLocale } from './data/homepageLocales';

function Image({ file, alt, hero = false }: { file: string; alt: string; hero?: boolean }) {
  return <img src={'/img/gemini/' + file} alt={alt} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined} />;
}

function Panel({ id, index, children }: { id: string; index: number; children: ReactNode }) {
  return <div id={id} data-panel="" hidden={index !== 0}>{children}</div>;
}

function Choice({ target, index, id, children }: { target?: string; index: number; id?: string; children: ReactNode }) {
  return <button id={id} type="button" data-choice="" aria-controls={target} aria-pressed={index === 0}>{children}</button>;
}

function Links({ items }: { items: [string, string][] }) {
  return <>{items.map(([href, label]) => <a key={href} href={href}>{label}</a>)}</>;
}

export default function HomePage({ locale = 'nl' }: { locale?: HomeLocale }) {
  const t = HOME_COPY[locale];
  return <>
    <main id="top" tabIndex={-1}>
      <section className="hero dark" aria-labelledby="hero-title">
        <div className="shell split hero-grid">
          <div>
            <p className="kicker">{t.hero.kicker}</p>
            <h1 id="hero-title">{t.hero.title}</h1>
            <p className="lead">{t.hero.lead}</p>
            <div className="actions"><a className="pill" href="#contact">{t.hero.action}&nbsp; →</a></div>
          </div>
          <div className="hero-media">
            <Image hero file="grow-faster-hero.webp" alt={t.hero.photoAlt} />
            <video className="hero-video" muted loop playsInline preload="none" poster="/img/gemini/grow-faster-hero.webp" aria-hidden="true">
              <source src="/media/hero-home-1920.mp4" media="(min-width:62rem)" type="video/mp4" />
              <source src="/media/hero-home-1280.mp4" type="video/mp4" />
            </video>
            <button type="button" className="hero-motion" aria-label={t.hero.pause} aria-pressed="false" />
          </div>
        </div>
        <div className="orientation"><div className="shell">
          {t.pillars.map(([title, text]) => <div key={title}><strong>{title}</strong><p>{text}</p></div>)}
        </div></div>
      </section>
      <section id="questions" className="shell split section">
        <div>
          <p className="kicker">{t.questions.kicker}</p>
          <h2>{t.questions.title}</h2>
          <p>{t.questions.text}</p>
          <div className="card lens" data-group="">
            <div className="row"><strong className="kicker">{t.questions.lensKicker}</strong>
              <div className="segments">{t.lenses.map((item, index) => <Choice key={item.id} index={index} target={'lens-' + item.id}>{item.label}</Choice>)}</div>
            </div>
            {t.lenses.map((item, index) => <Panel key={item.id} index={index} id={'lens-' + item.id}>
              <p className="row"><strong>{t.questions.kpi}</strong><span className="number">{item.kpi}</span></p>
              <p><strong>{t.questions.does}</strong>{item.reality}</p><p><strong>{t.questions.clashes}</strong>{item.friction}</p>
            </Panel>)}
          </div>
          <div className="actions"><Links items={t.questions.links} /></div>
        </div>
        <div className="card tinted">
          <p className="kicker">{t.questions.frameKicker}</p>
          <h3>{t.questions.frameTitle}</h3>
          <p><strong>{t.questions.frameStrong}</strong></p>
          <p>{t.questions.frameText}</p>
          <div className="layers" data-group="">
            <p className="kicker">{t.questions.layersKicker}</p>
            {t.layers.map((item, index) => <Choice key={item.label} index={index}>
              <span className="row"><strong>{item.label}</strong><span className="number">0{index + 1}</span></span><span>{item.detail}</span>
            </Choice>)}
          </div>
        </div>
      </section>
      <section id="approach" className="model section" aria-labelledby="method-title">
        <div className="shell">
          <div className="split approach-intro"><div>
            <p className="kicker">{t.approach.kicker}</p><h2 id="method-title">{t.approach.title}</h2>
          </div><p>{t.approach.text}</p></div>
          <figure className="card" data-group="">
            <figcaption className="kicker">{t.approach.caption}</figcaption>
            <ol className="steps model-flow">
              {t.steps.map((item, index) => <li key={item.step}><Choice index={index} id={index === 1 ? 'model-verify' : undefined} target={'step-' + item.step}>
                <span className="row"><span className="badge">{item.step}</span><span className="number">{item.owner}</span></span>
                <span className="step-title">{item.title}</span><span>{item.summary}</span>
              </Choice></li>)}
            </ol>
            {t.steps.map((item, index) => <Panel key={item.step} index={index} id={'step-' + item.step}>
              <div className="pair"><div><p className="kicker">{t.approach.questionIn} {item.step} · {item.title}</p><p><strong>“{item.boardQuestion}”</strong></p></div>
                <div><p className="kicker">{t.approach.deliverable}</p><p>{item.deliverable}</p></div></div>
            </Panel>)}
            <div className="outcome-block"><h3>{t.approach.outcomeTitle}</h3>
              <dl className="outcomes">
                {t.approach.outcomes.map(([term, text], index) => <div key={term}><dt>{term}</dt><dd>{text}{index === 1 && <><br /><a className="model-loop" href="#model-verify"><span aria-hidden="true">↶&nbsp;</span>{t.approach.back}</a></>}</dd></div>)}
              </dl>
            </div>
          </figure>
          <nav className="actions" aria-label={t.approach.navLabel}><Links items={t.approach.links} /></nav>
        </div>
      </section>
      <section className="shell section stories">
        <div id="case" className="split">
          <Image file="case_capacity_allocation_1796372960861.webp" alt={t.stories.caseAlt} />
          <div><p className="kicker">{t.stories.caseKicker}</p><h2>{t.stories.caseTitle}</h2>
            <p>{t.stories.caseText}</p>
            <div className="actions"><Links items={t.stories.caseLinks} /></div>
            <nav id="verder-lezen" className="actions" aria-label={t.stories.readLabel}><Links items={t.stories.readLinks} /></nav>
          </div>
        </div>
        <div id="about" className="split">
          <div><p className="kicker">{t.stories.aboutKicker}</p><h2>{t.stories.aboutTitle}</h2>
            <p>{t.stories.aboutText}</p>
            <div className="pair">{t.stories.aboutPairs.map(([title, text]) => <div key={title}><strong>{title}</strong><p>{text}</p></div>)}</div>
          </div>
          <Image file="about_executive_alignment_1796372961177.webp" alt={t.stories.aboutAlt} />
        </div>
      </section>
      <section id="techniques" className="dark section">
        <div className="shell">
          <p className="kicker">{t.techniques.kicker}</p><h2>{t.techniques.title}</h2>
          <div className="split techniques" data-group="">
            <div className="tech-list">{t.methods.map((item, index) => <Choice key={item.id} index={index} target={'tech-' + item.id}>
              <span className="number">{item.index}</span><strong>{item.title}</strong><span aria-hidden="true">→</span>
            </Choice>)}</div>
            {t.methods.map((item, index) => <Panel key={item.id} index={index} id={'tech-' + item.id}>
              <div className="card"><p className="number">{t.techniques.technique} {item.index}</p><h3>{item.title}</h3>
                <p><strong>{item.lead}</strong></p><p>{item.description}</p>
                <div className="pair"><div><p className="kicker">{t.techniques.question}</p><p>{item.executiveQuestion}</p></div>
                  <div><p className="kicker">{t.techniques.result}</p><p>{item.outcome}</p></div></div>
                {item.href && <a href={item.href}>{item.linkLabel} →</a>}
              </div>
            </Panel>)}
          </div>
        </div>
      </section>
      <section id="contact" className="contact section" aria-labelledby="audience-title">
        <div className="shell split">
          <div><p className="kicker">{t.contact.kicker}</p><h2 id="audience-title">{t.contact.title}</h2>
            <p>{t.contact.text}</p>
            <p>{t.contact.mailPrompt} <a href="mailto:info@grow-faster.be">info@grow-faster.be</a></p>
            <p>{t.contact.audience}</p>
          </div>
          <div className="card"><p>{t.contact.card}</p>
            <a className="pill" href={t.intake}>{t.contact.form}</a>
            {t.contact.links.map(([href, label]) => <p key={href}><a href={href}>{label}</a></p>)}
          </div>
        </div>
      </section>
    </main>
    <footer className="dark"><div className="shell"><strong>Grow Faster</strong><nav aria-label={t.footer.label}>
      {t.nav.map(([href, label]) => <a key={href} href={href} aria-current={href === t.home ? 'page' : undefined}>{label}</a>)}<Links items={t.footer.extra} />
    </nav></div></footer>
  </>;
}
