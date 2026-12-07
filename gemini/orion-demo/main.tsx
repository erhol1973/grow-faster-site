import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

type Source = { id: string; name: string; version: string; expiry: string; approver: string; valid: boolean; section: string; quote: string };
type Question = { id: string; text: string; source?: string; answer: string; allergen?: boolean; legal?: boolean };
type Entry = { time: string; text: string };
type Approval = { name: string; time: string };
const initialSources: Source[] = [
  {id:'allergens', name:'Allergenenmatrix brood', version:'2.1', expiry:'31-12-2030', approver:'Kwaliteitsteam', valid:true, section:'Tarwebrood · gluten', quote:'Tarwebrood bevat gluten uit tarwe.'},
  {id:'pest', name:'Ongediertebestrijding', version:'1.4', expiry:'31-12-2025', approver:'Kwaliteitsteam', valid:false, section:'Controle · frequentie', quote:'De controle vindt maandelijks plaats.'},
  {id:'trace', name:'Traceerprocedure', version:'3.0', expiry:'31-12-2030', approver:'Kwaliteitsteam', valid:true, section:'Procedure · registratie', quote:'Iedere productiebatch krijgt een uniek lotnummer.'},
];
const initialQuestions: Question[] = [
  {id:'allergen', text:'Bevat het tarwebrood gluten?', source:'allergens', answer:'Ja, het tarwebrood bevat gluten uit tarwe.', allergen:true},
  {id:'pest', text:'Hoe vaak controleert u op ongedierte?', source:'pest', answer:'De controle vindt maandelijks plaats.'},
  {id:'trace', text:'Hoe herkent u een productiebatch?', source:'trace', answer:'Iedere productiebatch krijgt een uniek lotnummer.'},
  {id:'missing', text:'Wat is de herkomst van de verpakking?', answer:''},
  {id:'legal', text:'Aanvaardt u alle auditkosten en aansprakelijkheid?', answer:'', legal:true},
];
const files = ['Retailer_Leveranciersvragenlijst_Bakkerij_2026.xlsx', 'Foodservice_Kwaliteitsvragenlijst_Bakkerij_2026.xlsx'];
const secondQuestions: Question[] = [
  {...initialQuestions[0], text:'Welke glutenbevattende grondstof bevat het tarwebrood?'},
  {...initialQuestions[1], text:'Wat is de frequentie van uw ongediertecontrole?'},
  {...initialQuestions[2], text:'Hoe identificeert u een lot bij terugroeping?'},
  {...initialQuestions[3], text:'Uit welk land komt de verpakking?'},
  {...initialQuestions[4], text:'Draagt uw bedrijf alle aansprakelijkheid en auditkosten?'},
];
const labels = ['Bronnenregister', 'Vragenlijst', 'Zoeken en controleren', 'Goedkeuring en export'];
const csv = (s: string) => {
  const guarded = /^[\s]*[=+\-@\t\r]/.test(s) ? "'" + s : s;
  return '"' + guarded.replace(/"/g, '""') + '"';
};
function Demo() {
  const [step, setStep] = useState(1);
  const [sources, setSources] = useState(initialSources);
  const [questions, setQuestions] = useState(initialQuestions);
  const [selected, setSelected] = useState('allergen');
  const [sourceFilter, setSourceFilter] = useState('Alle');
  const [query, setQuery] = useState('');
  const [questionFilter, setQuestionFilter] = useState('Alle');
  const [file, setFile] = useState(files[0]);
  const [localFile, setLocalFile] = useState(false);
  const [reviewer, setReviewer] = useState('');
  const [allergenChecked, setAllergenChecked] = useState(false);
  const [approved, setApproved] = useState<Record<string, Approval>>({});
  const [log, setLog] = useState<Entry[]>([]);
  const [view, setView] = useState<'result'|'log'>('result');
  const [newName, setNewName] = useState('');
  const [notice, setNotice] = useState('');
  const q = questions.find(item => item.id === selected)!;
  const source = sources.find(item => item.id === q.source);
  const numbers = q.answer.match(/\d+(?:[.,]\d+)*/g) || [];
  const quoteNumbers: string[] = source?.quote.match(/\d+(?:[.,]\d+)*/g) || [];
  const numbersMatch = !source || numbers.every(number => quoteNumbers.includes(number));
  const hasNegation = (text: string) => /\b(?:geen|niet|zonder|nee|afwezig)\b/i.test(text);
  const negationMatch = !source || hasNegation(q.answer) === hasNegation(source.quote);
  const quoteAvailable = !source || !!source.quote.trim();
  const shownSources = sources.filter(item => item.name.toLowerCase().includes(query.toLowerCase()) && (sourceFilter === 'Alle' || (sourceFilter === 'Geldig' ? item.valid : !item.valid)));
  const shownQuestions = questions.filter(item => questionFilter === 'Alle' || (questionFilter === 'Goedgekeurd' ? !!approved[item.id] : !approved[item.id]));
  const expiredUsed = sources.filter(item => !item.valid && questions.some(question => question.source === item.id));
  const approvedQuestions = questions.filter(item => approved[item.id]);
  const canExport = expiredUsed.length === 0 && approvedQuestions.length > 0;
  const record = (text: string, time = new Intl.DateTimeFormat('nl-BE', {dateStyle:'short', timeStyle:'medium'}).format(new Date())) => setLog(old => [{time, text}, ...old]);
  const openQuestion = (id: string) => {if (!initialQuestions.some(item => item.id === id)) return; setSelected(id); setQuestionFilter('Alle'); setAllergenChecked(false); setStep(3);};
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLElement>('[data-demo-question], [data-demo-step]');
      if (!link) return;
      if (link.dataset.demoQuestion) openQuestion(link.dataset.demoQuestion);
      if (link.dataset.demoStep) {setStep(Number(link.dataset.demoStep)); if (link.closest('#regels')) setView('log');}
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);
  useEffect(() => {
    const allLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.gf-secondary a'));
    const pageLink = allLinks.find(link => link.getAttribute('aria-current') === 'page');
    const links = allLinks.filter(link => link.getAttribute('href')?.startsWith('#'));
    const sections = links.map(link => document.getElementById(link.hash.slice(1))).filter((section): section is HTMLElement => !!section);
    if (!sections.length) return;
    const update = () => {
      let active: HTMLElement | undefined;
      for (const section of sections) if (section.getBoundingClientRect().top <= 180) active = section;
      allLinks.forEach(link => {
        if (active && link.hash === '#' + active.id) link.setAttribute('aria-current','location');
        else if (!active && link === pageLink) link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', update, {passive:true}); update();
    return () => window.removeEventListener('scroll', update);
  }, []);
  const editAnswer = (value: string) => {
    if (approved[q.id]) record('Eerdere voorbeeldgoedkeuring ingetrokken door wijziging: ' + q.text);
    setQuestions(old => old.map(item => item.id === q.id ? {...item, answer:value} : item));
    setApproved(old => {const next = {...old}; delete next[q.id]; return next;});
    setNotice('Het gewijzigde antwoord moet opnieuw worden goedgekeurd.');
  };
  const revalidate = (id: string) => {
    const changed = sources.find(item => item.id === id)!;
    setSources(old => old.map(item => item.id === id ? {...item, valid:true, expiry:'31-12-2030'} : item));
    setApproved(old => {const next = {...old}; questions.filter(item => item.source === id).forEach(item => delete next[item.id]); return next;});
    record('Voorbeeldbron opnieuw gevalideerd: ' + changed.name + '. Betrokken antwoorden vragen nieuwe controle.');
    setNotice('De fictieve bron is opnieuw gevalideerd. Controleer betrokken antwoorden opnieuw.');
  };
  const chooseLocalFile = (selectedFile?: File) => {
    if (!selectedFile) return;
    if (!/\.(xlsx|xls|csv)$/i.test(selectedFile.name)) {setLocalFile(false);setNotice('Kies een Excel- of CSV-bestand voor de simulatie.');return;}
    setLocalFile(true);setNotice('Bestandsselectie gesimuleerd. De inhoud wordt niet gelezen.');
  };
  const approve = () => {
    if (!reviewer.trim()) {setNotice('Vul eerst de naam van de beoordelaar in.'); return;}
    if (q.source && (!source || !source.valid)) {setNotice('Valideer eerst de verlopen voorbeeldbron opnieuw.'); return;}
    if (source && (!numbersMatch || !negationMatch || !quoteAvailable)) {setNotice('Controleer eerst het citaat, de cijfers en ontkenningen met de voorbeeldbron.'); return;}
    if (source && ![initialQuestions.find(item=>item.id===q.id)?.answer, source.quote].some(answer => answer === q.answer.trim())) {setNotice('De demo kan alleen het vaste voorbeeldantwoord of het letterlijke citaat beoordelen. Een afwijkend antwoord blijft voor menselijke beoordeling.'); return;}
    if (q.allergen && !allergenChecked) {setNotice('Bevestig eerst de controle van het allergeen.'); return;}
    if (!q.answer.trim()) {setNotice(q.legal ? 'Deze vraag blijft voor een mens; vul eerst handmatig een antwoord in.' : 'Zonder bron is er geen voorstel om goed te keuren.'); return;}
    if (!q.source && !q.legal) {setNotice('Zonder bron is er geen voorstel om goed te keuren.'); return;}
    const time = new Intl.DateTimeFormat('nl-BE', {dateStyle:'short', timeStyle:'medium'}).format(new Date());
    setApproved(old => ({...old, [q.id]:{name:reviewer.trim(), time}}));
    record('Voorbeeldantwoord goedgekeurd door ' + reviewer.trim() + ': ' + q.text + ' Antwoord: ' + q.answer.trim() + '. Bron: ' + (source ? source.name + ' · versie ' + source.version : 'handmatig'), time);
    setNotice('Het voorbeeldantwoord is goedgekeurd.');
  };
  const download = () => {
    if (!canExport) return;
    const rows = [['Status voorbeeld','Vraag','Antwoord','Bron','Beoordelaar','Goedgekeurd op'], ...approvedQuestions.map(item => ['FICTIEVE DEMONSTRATIE — GEEN BEDRIJFSDOCUMENT',item.text,item.answer,sources.find(s=>s.id===item.source)?.name || 'Handmatig',approved[item.id].name,approved[item.id].time])];
    const content = '\ufeff' + rows.map(row=>row.map(csv).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([content], {type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a'); link.href=url; link.download='orion-fictieve-demonstratie.csv'; document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url), 1000);
    record('Fictieve CSV gedownload met ' + approvedQuestions.length + ' goedgekeurde antwoorden.');
  };
  const status = (item: Question) => approved[item.id] ? 'Goedgekeurd' : item.legal ? 'Naar een mens' : item.source ? 'Te controleren' : 'Geen bron';
  return <div className="orion-demo">
    <div className="orion-demo-intro"><strong>Interactieve simulatie · Bakkerij De Graanhal</strong><span>Fictieve gegevens blijven in deze browser en verdwijnen bij verversen.</span></div>
    <nav aria-label="Stappen van de demonstratie" className="orion-steps">{labels.map((label,i)=><button type="button" key={label} aria-current={step===i+1?'step':undefined} onClick={()=>{setStep(i+1);setNotice('')}}><span>{i+1}</span>{label}{i===0 && <small aria-hidden="true">{sources.filter(s=>!s.valid).length} aandacht</small>}{i===3 && <small aria-hidden="true">{approvedQuestions.length}/{questions.length} klaar</small>}</button>)}</nav>
    <div className="orion-demo-content grid gap-4">
      {step===1 && <section aria-labelledby="sources-heading"><h3 id="sources-heading">1 · Bronnenregister</h3><p>Doorzoek fictieve documenten en bekijk welke bron opnieuw beoordeeld moet worden.</p>
        <div className="orion-controls"><label>Zoek een bron<input value={query} onChange={e=>setQuery(e.target.value)} type="search" /></label><label>Status<select value={sourceFilter} onChange={e=>setSourceFilter(e.target.value)}><option>Alle</option><option>Geldig</option><option>Verlopen</option></select></label></div>
        <div className="orion-table-scroll" tabIndex={0} role="region" aria-label="Bronnenregister, horizontaal schuifbaar"><table><thead><tr><th>Document</th><th>Versie</th><th>Vervaldatum</th><th>Goedgekeurd door</th><th>Status</th><th>Actie</th></tr></thead><tbody>{shownSources.map(s=><tr key={s.id}><th scope="row">{s.name}</th><td>{s.version}</td><td>{s.expiry}</td><td>{s.approver}</td><td><span className={'orion-badge '+(s.valid?'is-valid':'is-warning')}>{s.valid?'Geldig':'Verlopen'}</span></td><td>{!s.valid && <button type="button" onClick={()=>revalidate(s.id)}>Opnieuw valideren</button>}</td></tr>)}</tbody></table></div>
        {!shownSources.length && <p>Geen bronnen gevonden.</p>}
        <form className="orion-add" onSubmit={e=>{e.preventDefault();const name=newName.trim();if(!name)return;setSources(old=>[...old,{id:'added-'+Date.now(),name,version:'1.0',expiry:'Niet ingevuld',approver:'Fictief',valid:false,section:'Niet ingevuld',quote:''}]);record('Fictieve bron toegevoegd: '+name);setNewName('');setNotice('Voorbeeldbron toegevoegd. Deze bron is nog niet gevalideerd.')}}><label>Naam van een fictief document<input value={newName} onChange={e=>setNewName(e.target.value)} maxLength={100} required /></label><button type="submit">Document toevoegen</button></form>
      </section>}
      {step===2 && <section aria-labelledby="file-heading"><h3 id="file-heading">2 · Vragenlijst kiezen</h3><p>Kies een voorbeeld. Een eigen bestand selecteren simuleert alleen deze stap: de inhoud wordt niet ingelezen of verstuurd.</p>
        <label>Voorbeeldvragenlijst<select value={file} onChange={e=>{const selectedFile=e.target.value;setFile(selectedFile);setLocalFile(false);setQuestions(selectedFile===files[0]?initialQuestions:secondQuestions);setApproved({});setSelected('allergen');setAllergenChecked(false);record('Fictieve voorbeeldvragenlijst geselecteerd: '+selectedFile+'. '+Object.keys(approved).length+' eerdere goedkeuring(en) ingetrokken.');setNotice('Een andere voorbeeldvragenlijst is gekozen; eerdere goedkeuringen zijn gewist.')}}>{files.map(f=><option key={f}>{f}</option>)}</select></label>
        <div className="orion-file" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();chooseLocalFile(e.dataTransfer.files[0]);}}><label>Of selecteer een lokaal Excel- of CSV-bestand<input type="file" accept=".xlsx,.xls,.csv" onChange={e=>chooseLocalFile(e.target.files?.[0])} /></label><small>Of sleep een bestand hierheen. De inhoud wordt niet gelezen.</small></div>
        <p>{localFile?'Bestand geselecteerd · voorbeeldvragen blijven fictief':'Gekozen voorbeeld: '+file}</p><h4>Voorvertoning van voorbeeldvragen</h4><ol>{questions.map(item=><li key={item.id}>{item.text}</li>)}</ol>
        <button className="orion-primary" type="button" onClick={()=>{setStep(3);setNotice('De fictieve voorbeeldvragen staan klaar voor controle.')}}>Start controle in Orion</button>
      </section>}
      {step===3 && <section aria-labelledby="review-heading"><h3 id="review-heading">3 · Zoeken en controleren</h3><p>Selecteer een vraag. De antwoorden en bronnen hieronder zijn volledig fictief.</p>
        <div className="orion-workspace"><div><label>Filter vragen<select value={questionFilter} onChange={e=>setQuestionFilter(e.target.value)}><option>Alle</option><option>Te controleren</option><option>Goedgekeurd</option></select></label>
          <div className="orion-question-list">{shownQuestions.map(item=><button type="button" key={item.id} aria-pressed={q.id===item.id} onClick={()=>{setSelected(item.id);setAllergenChecked(false);setNotice('')}}><strong>{item.text}</strong><span className={'orion-badge '+(approved[item.id]?'is-valid':item.source?'is-warning':'is-neutral')}>{status(item)}</span></button>)}</div>
          {!shownQuestions.length && <p>Geen vragen in dit filter.</p>}</div>
          <div className="orion-inspector"><p className="orion-eyebrow">Vraag en beoordeling</p><h4>{q.text}</h4>
            {q.legal ? <p className="orion-warning">Aansprakelijkheid is mensenwerk. Er is geen automatisch voorstel; een bevoegde medewerker kan zelf een antwoord formuleren.</p> : !source ? <p className="orion-warning">Geen passende bron: geen voorstel en geen automatisch antwoord.</p> : <><div className="orion-source-card"><div><strong>{source.name} · versie {source.version}</strong><span className={'orion-badge '+(source.valid?'is-valid':'is-warning')}>{source.valid?'Geldig':'Verlopen'}</span></div><small>{source.section}</small><blockquote>“{source.quote}”</blockquote></div><ul className="orion-checks"><li>Citaat: {quoteAvailable?'aanwezig':'ontbreekt'}</li><li>Cijfers: {numbersMatch?'geen afwijking gevonden':'controleren'}</li><li>Ontkenningen: {negationMatch?'geen verschil gevonden':'controleren'}</li><li>Allergenen: {q.allergen?(allergenChecked?'menselijk gecontroleerd':'menselijke controle vereist'):'niet van toepassing in dit voorbeeld'}</li></ul><p>Dit zijn eenvoudige demonstratiecontroles, geen garantie dat een antwoord klopt. De beoordeling blijft bij uw team.</p></>}
            <label>Antwoord<textarea value={q.answer} onChange={e=>editAnswer(e.target.value)} readOnly={!source && !q.legal} rows={4} /></label>
            {q.allergen && <label className="orion-check"><input type="checkbox" checked={allergenChecked} onChange={e=>setAllergenChecked(e.target.checked)} /> Ik heb dit allergeen als kwaliteitsverantwoordelijke gecontroleerd.</label>}
            <label>Naam beoordelaar<input value={reviewer} onChange={e=>setReviewer(e.target.value)} placeholder="Fictieve naam" maxLength={80}/></label>
            {source && !source.valid && <button type="button" onClick={()=>setStep(1)}>Ga naar verlopen bron</button>}
            <button type="button" className="orion-primary" onClick={approve}>Antwoord goedkeuren</button>
            {approved[q.id] && <p>Goedgekeurd door {approved[q.id].name}.</p>}
          </div></div>
      </section>}
      {step===4 && <section aria-labelledby="export-heading"><h3 id="export-heading">4 · Goedkeuring, logboek en export</h3>
        <p>{canExport ? 'De goedgekeurde voorbeeldantwoorden zijn klaar voor CSV-export.' : 'Export nog niet beschikbaar.'}</p>
        {expiredUsed.length>0 && <p className="orion-warning">Voor deze demonstratie blokkeert een verlopen gebruikte bron de export. <button type="button" onClick={()=>setStep(1)}>Ga naar het bronnenregister</button> om opnieuw te valideren. De definitieve Orion-regel wordt nog afgestemd.</p>}
        {!approvedQuestions.length && <p>Keur minstens één voorbeeldantwoord goed.</p>}
        <div className="orion-view"><button type="button" aria-pressed={view==='result'} onClick={()=>setView('result')}>Ingevulde voorvertoning</button><button type="button" aria-pressed={view==='log'} onClick={()=>setView('log')}>Volledig logboek</button></div>
        {view==='result' ? <div className="orion-table-scroll" tabIndex={0} role="region" aria-label="Voorvertoning goedgekeurde antwoorden"><table><thead><tr><th>Vraag</th><th>Antwoord</th><th>Status</th></tr></thead><tbody>{questions.map(item=><tr key={item.id}><th scope="row">{item.text}</th><td>{approved[item.id]?item.answer:'—'}</td><td>{status(item)}</td></tr>)}</tbody></table></div> : <>{log.length ? <ol className="orion-log">{log.map((entry,i)=><li key={i}><time>{entry.time}</time> · {entry.text}</li>)}</ol> : <p>Nog geen gebeurtenissen in deze demonstratie.</p>}</>}
        <button type="button" className="orion-primary" disabled={!canExport} onClick={download}>Download goedgekeurde antwoorden als CSV</button>
      </section>}
      <p className="orion-notice" role="status" aria-live="polite">{notice}</p>
    </div>
  </div>;
}
const root = document.getElementById('orion-demo-root');
if (root) createRoot(root).render(<Demo/>);
