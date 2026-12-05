import type { ReactNode } from 'react';
import { DEPARTMENT_LENSES, DIAGNOSTIC_LAYERS, DECISION_STEPS, TECHNIQUES } from './data/homepageContent';

type Locale = { href: string; language: string; label: string };
const links = [
  ['/', 'Home'], ['/uitdagingen/', 'Uitdagingen'], ['/diensten/', 'Diensten'],
  ['/framework/', 'Werkwijze'], ['/uitvoering-resultaat/', 'Resultaten'],
  ['/inzichten/', 'Inzichten'], ['/tools/', 'Tools'],
];
const intake = '/contact/#strategy-request';

function Navigation() {
  return links.map(([href, label]) => <a key={href} href={href} aria-current={href === '/' ? 'page' : undefined}>{label}</a>);
}

function Image({ file, alt, hero = false }: { file: string; alt: string; hero?: boolean }) {
  return <img src={'/img/gemini/' + file} alt={alt} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined} />;
}

function Panel({ id, index, children }: { id: string; index: number; children: ReactNode }) {
  return <div id={id} data-panel="" hidden={index !== 0}>{children}</div>;
}

function Choice({ target, index, id, children }: { target?: string; index: number; id?: string; children: ReactNode }) {
  return <button id={id} type="button" data-choice="" aria-controls={target} aria-pressed={index === 0}>{children}</button>;
}

export default function HomePage({ locales }: { locales: Locale[] }) {
  return <>
    <a className="skip" href="#top">Naar de inhoud</a>
    <header className="top">
      <div className="bar shell">
        <a className="brand" href="/">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="2" y="13" width="4" height="8" rx="1" opacity=".5" /><rect x="9" y="8" width="4" height="13" rx="1" opacity=".78" /><rect x="16" y="4" width="4" height="17" rx="1" fill="#84cbff" />
          </svg>
          Grow Faster
        </a>
        <nav id="site-menu" className="desktop" aria-label="Hoofdmenu"><Navigation /><a className="pill" href="/contact/">Bespreek uw strategisch doel</a></nav>
        <nav className="languages" aria-label="Talen">{locales.map(locale => <a key={locale.language} href={locale.href} hrefLang={locale.language} lang={locale.language}>{locale.label}</a>)}</nav>
        <details className="menu">
          <summary aria-label="Open menu"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg></summary>
          <nav aria-label="Mobiel menu"><Navigation /><a className="pill" href="/contact/">Bespreek uw strategisch doel</a></nav>
        </details>
      </div>
    </header>
    <main id="top" tabIndex={-1}>
      <section className="hero dark" aria-labelledby="hero-title">
        <div className="shell split hero-grid">
          <div>
            <p className="kicker">Strategy Execution Intelligence · België</p>
            <h1 id="hero-title">Waarom blijft uw strategisch doel buiten bereik?</h1>
            <p className="lead">Met uw directieteam volgen we één strategisch doel tot op de werkvloer. Ontdek waar afdelingsprioriteiten botsen, toets één gerichte ingreep en maak het effect meetbaar voor klant én resultaat.</p>
            <div className="actions"><a className="pill" href="#contact">Bespreek uw doelstelling&nbsp; →</a><a href="#approach">Bekijk ons beslismodel</a></div>
            <nav className="quick" aria-label="Directienavigatie"><a href="#questions">01. Herken uw knelpunt</a><a href="#case">02. Schaarse capaciteit</a><a href="#techniques">03. Diagnose &amp; AI</a></nav>
          </div>
          <Image hero file="grow-faster-hero.webp" alt="Een strategisch adviseur overlegt met een directieteam naast een scherm met de voortgang van strategische doelstellingen." />
        </div>
        <div className="orientation"><div className="shell">
          <div><strong>Enterprise Coherentie</strong><p>Breng afdelingsdoelen op één lijn zodat teams elkaar versterken in plaats van afremmen.</p></div>
          <div><strong>Procesanalyse &amp; Process Mining</strong><p>Maak wachttijden, herwerk en overdracht tussen systemen feitelijk zichtbaar.</p></div>
          <div><strong>Beslismodellen &amp; Gerichte AI</strong><p>Leg uitzonderingsmandaten vast en schakel AI-ondersteuning in binnen duidelijke grenzen.</p></div>
        </div></div>
      </section>
      <section id="questions" className="shell split section">
        <div>
          <p className="kicker">De verborgen frictie</p>
          <h2>Elke afdeling haalt haar doel. Waarom wacht uw klant dan langer?</h2>
          <p>Een klant vraagt een offerte met een afwijkende levertermijn. Verkoop antwoordt snel, Finance bewaakt de marge en Operations bevestigt de planning. In dit fictieve voorbeeld haalt elke afdeling haar doel. Toch wacht de klant dagen op een toezegging.</p>
          <div className="card lens" data-group="">
            <div className="row"><strong className="kicker">Perspectief per afdeling</strong>
              <div className="segments">{DEPARTMENT_LENSES.map((item, index) => <Choice key={item.id} index={index} target={'lens-' + item.id}>{item.label}</Choice>)}</div>
            </div>
            {DEPARTMENT_LENSES.map((item, index) => <Panel key={item.id} index={index} id={'lens-' + item.id}>
              <p className="row"><strong>Afdelingsdoelstelling</strong><span className="number">{item.kpi}</span></p>
              <p><strong>Wat zij doen: </strong>{item.reality}</p><p><strong>Waar het botst: </strong>{item.friction}</p>
            </Panel>)}
          </div>
          <div className="actions"><a href="#approach">Bekijk hoe we dit besluitvormingspatroon onderzoeken →</a><a href="/visie/">Lees onze visie</a><a href="/diensten/#erp-praktijkcase">Lees de ERP-praktijkcase</a></div>
        </div>
        <div className="card tinted">
          <p className="kicker">Diagnosekader</p>
          <h3>Wie mag de klant uitsluitsel geven?</h3>
          <p><strong>Misschien blijft de aanvraag liggen omdat niemand tegelijk over prijs en levertermijn mag beslissen. Met process mining zien we aan de tijdstippen in het dossier waar de wachttijd oploopt. De teams helpen verklaren waarom.</strong></p>
          <p>De directie kan testen of Verkoop bepaalde uitzonderingen zelf mag goedkeuren binnen een afgesproken marge. Krijgt de klant dan sneller antwoord en blijft de marge op peil?</p>
          <div className="layers" data-group="">
            <p className="kicker">Wat we samen in kaart brengen</p>
            {DIAGNOSTIC_LAYERS.map((item, index) => <Choice key={item.label} index={index}>
              <span className="row"><strong>{item.label}</strong><span className="number">0{index + 1}</span></span><span>{item.detail}</span>
            </Choice>)}
          </div>
        </div>
      </section>
      <section id="approach" className="model section" aria-labelledby="method-title">
        <div className="shell">
          <div className="split approach-intro"><div>
            <p className="kicker">Directie-beslismodel</p><h2 id="method-title">Van strategisch doel naar onderbouwd besluit</h2>
          </div><p>Stel dat klanten binnen twee dagen een offerte moeten krijgen. Spreek af hoe u de wachttijd meet, wie uitzonderingen mag goedkeuren en wanneer de directie beslist of de proef wordt uitgebreid.</p></div>
          <figure className="card" data-group="">
            <figcaption className="kicker">Ons beslismodel</figcaption>
            <ol className="steps model-flow">
              {DECISION_STEPS.map((item, index) => <li key={item.step}><Choice index={index} id={index === 1 ? 'model-verify' : undefined} target={'step-' + item.step}>
                <span className="row"><span className="badge">{item.step}</span><span className="number">{item.owner}</span></span>
                <span className="step-title">{item.title}</span><span>{item.summary}</span>
              </Choice></li>)}
            </ol>
            {DECISION_STEPS.map((item, index) => <Panel key={item.step} index={index} id={'step-' + item.step}>
              <div className="pair"><div><p className="kicker">Kernvraag in stap {item.step} · {item.title}</p><p><strong>“{item.boardQuestion}”</strong></p></div>
                <div><p className="kicker">Directie-oplevering</p><p>{item.deliverable}</p></div></div>
            </Panel>)}
            <div className="outcome-block"><h3>Wat beslist de directie na de proef?</h3>
              <dl className="outcomes">
                <div><dt>Opschalen</dt><dd>Het resultaat verbetert en de neveneffecten zijn aanvaardbaar.</dd></div>
                <div><dt>Bijsturen</dt><dd>Het effect is onzeker. Verfijn de verklaring en herhaal de proef.<br /><a className="model-loop" href="#model-verify"><span aria-hidden="true">↶&nbsp;</span>Terug naar stap 02</a></dd></div>
                <div><dt>Stoppen</dt><dd>De ingreep schaadt het resultaat of verplaatst het probleem.</dd></div>
              </dl>
            </div>
          </figure>
          <nav className="actions" aria-label="Verder met het beslismodel"><a href="#case">Bekijk het praktijkvoorbeeld</a><a href="/framework/#twee-sporen">Lees over de twee diagnosesporen</a></nav>
        </div>
      </section>
      <section className="shell section stories">
        <div id="case" className="split">
          <Image file="case_capacity_allocation_1796372960861.webp" alt="Twee directieleden bekijken op een laptop de toewijzing van schaarse specialistencapaciteit." />
          <div><p className="kicker">Praktijkvoorbeeld</p><h2>Welk initiatief krijgt de schaarse capaciteit?</h2>
            <p>Fictief voorbeeld. Drie programma’s rekenen op dezelfde specialisten. Elk programma ligt volgens de eigen planning op koers, maar de gezamenlijke mijlpaal schuift op. De directie test wat er verandert als één initiatief voorrang krijgt en meet vooraf de impact op de overige lopende projecten.</p>
            <div className="actions"><a href="#approach">Bekijk hoe de directie dit toetst →</a><a href="#contact">Bespreek een gelijkaardig vraagstuk</a></div>
            <nav id="verder-lezen" className="actions" aria-label="Verder lezen"><a href="/blog/">Zes directievraagstukken</a><a href="/executive-journal/">Lees de huidige editie</a></nav>
          </div>
        </div>
        <div id="about" className="split">
          <div><p className="kicker">Over Grow Faster</p><h2>Hoe wij met directieteams werken</h2>
            <p>Grow Faster brengt directie en betrokken teams samen rond één strategisch doel. Zonder dikke rapporten of vrijblijvende workshops onderzoeken we feitelijk welke keuzes de uitvoering bepalen en volgen we samen het effect van elke ingreep.</p>
            <div className="pair"><div><strong>Geen theoretische blauwdrukken</strong><p>We starten vanuit uw eigen dossiers, tijdstippen en concrete directiebesluiten.</p></div>
              <div><strong>Meetbare doorwerking</strong><p>Elke proef heeft vooraf een nulmeting, eigenaar en helder evaluatiemoment.</p></div></div>
          </div>
          <Image file="about_executive_alignment_1796372961177.webp" alt="Een strategisch adviseur en operationeel directeur overleggen in een Brusselse kantoorruimte." />
        </div>
      </section>
      <section id="techniques" className="dark section">
        <div className="shell">
          <p className="kicker">Instrumentarium</p><h2>Welke techniek beantwoordt uw vraag?</h2>
          <div className="split techniques" data-group="">
            <div className="tech-list">{TECHNIQUES.map((item, index) => <Choice key={item.id} index={index} target={'tech-' + item.id}>
              <span className="number">{item.index}</span><strong>{item.title}</strong><span aria-hidden="true">→</span>
            </Choice>)}</div>
            {TECHNIQUES.map((item, index) => <Panel key={item.id} index={index} id={'tech-' + item.id}>
              <div className="card"><p className="number">Techniek {item.index}</p><h3>{item.title}</h3>
                <p><strong>{item.lead}</strong></p><p>{item.description}</p>
                <div className="pair"><div><p className="kicker">Directievraag</p><p>{item.executiveQuestion}</p></div>
                  <div><p className="kicker">Concreet resultaat</p><p>{item.outcome}</p></div></div>
                {item.href && <a href={item.href}>{item.linkLabel} →</a>}
              </div>
            </Panel>)}
          </div>
        </div>
      </section>
      <section id="contact" className="contact section" aria-labelledby="audience-title">
        <div className="shell split">
          <div><p className="kicker">Eerste directiegesprek</p><h2 id="audience-title">Welk doel schuift op, ondanks alle inspanningen?</h2>
            <p>Breng één doelstelling mee die achterblijft en één beslissing waarover uw directieteam twijfelt. In een vertrouwelijk gesprek bekijken we wat u al weet, welke verklaring nog onzeker is en of een SEI-diagnose u helpt om te kiezen.</p>
            <p>Liever rechtstreeks mailen? <a href="mailto:info@grow-faster.be">info@grow-faster.be</a></p>
            <p>Discreet kennismakingsgesprek voor CEO, COO, CFO en directieteams · België</p>
          </div>
          <div className="card"><p>Vermeld het resultaat dat achterblijft en de beslissing die voorligt.</p>
            <a className="pill" href={intake}>Open het contactformulier</a>
            <p><a href="/diensten/#diagnose-start">Diagnose uitgelegd</a></p>
            <p><a href="/contact/#gegevens">Hoe we uw gegevens gebruiken</a></p>
          </div>
        </div>
      </section>
    </main>
    <footer className="dark"><div className="shell"><strong>Grow Faster</strong><nav aria-label="Voetnavigatie website">
      <Navigation /><a href="/executive-journal/">Executive Journal</a><a href="/tools/prioriteitenkompas/">Prioriteitenkompas</a>
      <a href="/contact/">Contact</a><a href="/contact/#gegevens">Privacy bij contact</a>
    </nav></div></footer>
  </>;
}
