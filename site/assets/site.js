// Assisto AI: tabbladen op de startpagina, het menu op de gsm en het demoformulier.
const tablijst = document.querySelector('[role=tablist]');
if (tablijst) {
  const tabs = [...tablijst.querySelectorAll('[role=tab]')];
  const kies = (tab, focus) => {
    for (const t of tabs) {
      const aan = t === tab;
      t.setAttribute('aria-selected', String(aan));
      t.tabIndex = aan ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !aan;
    }
    if (focus) tab.focus();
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

const menu = document.querySelector('.menu');
if (menu) {
  menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
}

const formulier = document.getElementById('demo-formulier');
if (formulier && window.crypto?.randomUUID && window.fetch) {
  // Alleen de echte site schrijft naar de echte database; elke andere omgeving gebruikt het testproject.
  const live = ['grow-faster.be', 'www.grow-faster.be'].includes(location.hostname);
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
