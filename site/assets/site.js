// WerQ: tabbladen en het gesprek op de startpagina, het menu en de demoknop op de gsm, en het demoformulier.
const rustig = matchMedia('(prefers-reduced-motion: reduce)');

// Het gesprek speelt zich zin per zin af. Alles staat van bij het begin in de pagina: we maken het alleen zichtbaar.
const speelknop = document.getElementById('speel');
let klok = 0;
function toonAlles(paneel) {
  clearTimeout(klok);
  paneel.classList.remove('speelt');
  for (const e of paneel.querySelectorAll('.nu')) e.classList.remove('nu');
  speelknop.textContent = 'Speel opnieuw';
}
function speel(paneel) {
  toonAlles(paneel);
  if (rustig.matches) return;
  const zinnen = [...paneel.querySelectorAll('.gesprek li')];
  paneel.classList.add('speelt');
  speelknop.hidden = false;
  speelknop.textContent = 'Toon alles meteen';
  const volgende = i => {
    if (i === zinnen.length) {
      paneel.querySelector('.toestel').classList.add('nu');
      klok = setTimeout(() => toonAlles(paneel), 900);
      return;
    }
    zinnen[i].classList.add('nu');
    klok = setTimeout(volgende, Math.min(1900, 700 + zinnen[i].textContent.length * 11), i + 1);
  };
  klok = setTimeout(volgende, 350, 0);
}
const open = () => document.querySelector('.oproep:not([hidden])');
if (speelknop) {
  speelknop.addEventListener('click', () => { const p = open(); if (p.classList.contains('speelt')) toonAlles(p); else speel(p); });
  rustig.addEventListener('change', () => { if (rustig.matches) { toonAlles(open()); speelknop.hidden = true; } });
  if (!rustig.matches) {
    speelknop.hidden = false;
    new IntersectionObserver((e, kijker) => {
      if (!e[0].isIntersecting) return;
      kijker.disconnect();
      speel(open());
    }, { rootMargin: '0px 0px -30% 0px' }).observe(document.querySelector('.tabs'));
  }
}

const tablijst = document.querySelector('[role=tablist]');
if (tablijst) {
  const tabs = [...tablijst.querySelectorAll('[role=tab]')];
  const kies = (tab, focus) => {
    if (tab.getAttribute('aria-selected') === 'true') return;
    toonAlles(open());
    for (const t of tabs) {
      const aan = t === tab;
      t.setAttribute('aria-selected', String(aan));
      t.tabIndex = aan ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !aan;
    }
    if (focus) tab.focus();
    speel(open());
  };
  tablijst.addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) kies(t); });
  tablijst.addEventListener('keydown', e => {
    const i = tabs.indexOf(document.activeElement);
    const naar = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (i < 0 || naar === undefined) return;
    e.preventDefault();
    kies(tabs[(naar + tabs.length) % tabs.length], true);
  });
}

// Op de startpagina ligt de menubalk op de foto. Zodra je scrolt, schuift hij mee en krijgt hij een donkere achtergrond.
const heroKop = document.querySelector('.kop-hero');
if (heroKop) {
  const kleur = () => heroKop.classList.toggle('vast', scrollY > 24);
  heroKop.classList.add('loopt-mee');
  addEventListener('scroll', kleur, { passive: true });
  kleur();
}

const menu = document.querySelector('.menu');
if (menu) {
  menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
}

// Op de gsm loopt de demoknop onderaan mee zodra de knop bovenaan uit beeld is, en verdwijnt hij bij de slotvraag.
const balk = document.getElementById('balk');
if (balk) {
  const zien = new Set();
  const kijker = new IntersectionObserver(lijst => {
    for (const e of lijst) if (e.isIntersecting) zien.add(e.target); else zien.delete(e.target);
    balk.hidden = zien.size > 0;
  });
  for (const e of document.querySelectorAll('main > :first-child, .slot, .voet')) kijker.observe(e);
}

const formulier = document.getElementById('demo-formulier');
if (formulier && window.crypto?.randomUUID && window.fetch) {
  // Alleen de echte site schrijft naar de echte database; elke andere omgeving gebruikt het testproject.
  const live = ['werq.be', 'www.werq.be', 'grow-faster.be', 'www.grow-faster.be'].includes(location.hostname);
  const project = live ? 'dbooobckaqbkrmkpcuem' : 'gqsvoioccvklzfmdmexy';
  const publicKey = live ? 'sb_publishable_HXfGzzlpKOo8oh7Fjo4N-Q_lI418Hat' : 'sb_publishable_PrzDBgnoLtpUjOLnAM0lfw_up3URiTf';
  const fout = document.getElementById('demo-fout');
  const klaar = document.getElementById('demo-klaar');
  const knop = formulier.querySelector('button');
  let aanvraagId = crypto.randomUUID();
  formulier.addEventListener('input', () => { aanvraagId = crypto.randomUUID(); fout.textContent = ''; });
  formulier.addEventListener('submit', async e => {
    e.preventDefault();
    if (knop.disabled) return;
    const v = naam => formulier.elements[naam].value.trim();
    // Vaste sleutel, geen productnaam: de mail bij een aanvraag (Supabase) herkent aanvragen hieraan. Niet wijzigen.
    const vraag = ['Demo Assisto AI', 'Naam: ' + v('naam'), 'Gsm: ' + v('gsm'), 'Vak: ' + v('vak'), 'Gemeente: ' + (v('gemeente') || 'niet ingevuld')].join('\n');
    knop.disabled = true;
    fout.textContent = '';
    try {
      const antwoord = await fetch('https://' + project + '.supabase.co/rest/v1/rpc/submit_strategy_request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: publicKey },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({ request_id: aanvraagId, reply_email: v('email'), question: vraag, language: 'nl' }),
      });
      if (!antwoord.ok || await antwoord.json() !== true) throw new Error('Niet bevestigd');
      formulier.hidden = true;
      klaar.hidden = false;
      klaar.focus();
    } catch {
      fout.textContent = 'Je aanvraag is niet doorgekomen. Probeer het opnieuw of mail naar info@grow-faster.be.';
    } finally {
      knop.disabled = false;
    }
  });
}
