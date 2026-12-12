import type { ReactNode } from 'react';
import { HOME_COPY, photoFile, type HomeLocale } from './data/homepageLocales';

function Image({ file, alt, hero = false }: { file: string; alt: string; hero?: boolean }) {
  if (!file) return null;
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
            <button type="button" className="hero-motion" aria-label={t.pause} aria-pressed="false" />
          </div>
        </div>
        <div className="orientation"><div className="shell">
          {t.pillars.map(({ title, text }) => <div key={title}><strong>{title}</strong><p>{text}</p></div>)}
        </div></div>
      </section>
      <section id="questions" className="shell section friction" aria-labelledby="friction-title">
        <p className="kicker">{t.questions.kicker}</p>
        <h2 id="friction-title">{t.questions.title}</h2>
        <p>{t.questions.text}</p>
      </section>
      <section id="approach" className="model section" aria-labelledby="method-title">
        <div className={'shell ' + (photoFile(t.approach.photo) ? 'split ' : '') + 'approach-photo'}>
          <div><p className="kicker">{t.approach.kicker}</p><h2 id="method-title">{t.approach.title}</h2>
            <p>{t.approach.text}</p></div>
          <Image file={photoFile(t.approach.photo)} alt={t.approach.photoAlt ?? ''} />
        </div>
      </section>
      <section className="shell section stories">
        <div id="case" className={photoFile(t.case.photo) ? 'split' : ''}>
          <Image file={photoFile(t.case.photo)} alt={t.case.photoAlt ?? ''} />
          <div><p className="kicker">{t.case.kicker}</p><h2>{t.case.title}</h2>
            <p>{t.case.text}</p>
            <div className="actions"><Links items={t.caseLinks} /></div>
            <nav id="verder-lezen" className="actions" aria-label={t.readLabel}><Links items={t.readLinks} /></nav>
          </div>
        </div>
        <div id="about" className={photoFile(t.about.photo) ? 'split' : ''}>
          <div><p className="kicker">{t.about.kicker}</p><h2>{t.about.title}</h2>
            <p>{t.about.text}</p>
            {t.about.points.length > 0 && <div className="pair">{t.about.points.map(({ title, text }) => <div key={title}><strong>{title}</strong><p>{text}</p></div>)}</div>}
          </div>
          <Image file={photoFile(t.about.photo)} alt={t.about.photoAlt ?? ''} />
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
              <div className="card"><p className="number">{t.labels.technique} {item.index}</p><h3>{item.title}</h3>
                <p><strong>{item.lead}</strong></p><p>{item.description}</p>
                <div className="pair"><div><p className="kicker">{t.labels.question}</p><p>{item.question}</p></div>
                  <div><p className="kicker">{t.labels.result}</p><p>{item.outcome}</p></div></div>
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
            {t.contactLinks.map(([href, label]) => <p key={href}><a href={href}>{label}</a></p>)}
          </div>
        </div>
      </section>
    </main>
    <footer className="dark"><div className="shell"><strong>Grow Faster</strong><nav aria-label={t.footer.label}>
      {t.nav.map(([href, label]) => <a key={href} href={href} aria-current={href === t.home ? 'page' : undefined}>{label}</a>)}<Links items={t.footer.extra} />
    </nav></div></footer>
  </>;
}
