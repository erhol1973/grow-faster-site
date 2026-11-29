(() => {
  'use strict';
  const find = selector => document.querySelector(selector);
  const dialog = find('[data-journal-dialog]');
  const panel = find('[data-journal-access]');
  const reader = find('[data-journal-reader]');
  const cover = find('[data-journal-cover]');
  if (!dialog || !panel || !reader || !cover) return;

  const locale = document.documentElement.lang.split('-')[0];
  const words = {
    nl: {
      login: 'Aanmelden', register: 'Een lezersaccount aanmaken', email: 'E-mailadres', password: 'Wachtwoord',
      createPassword: 'Kies een wachtwoord van minstens 12 tekens.', wait: 'Even geduld…',
      confirm: 'Controleer uw mailbox. Na bevestiging kunt u zich hier aanmelden.',
      signed: 'Uw e-mailadres is bevestigd. Meld u aan om de editie te openen.',
      invalid: 'Aanmelden is niet gelukt. Controleer uw gegevens en bevestig uw e-mailadres.',
      unavailable: 'De volledige editie is momenteel niet beschikbaar. U kunt het inkijkexemplaar lezen.',
      error: 'De aanvraag is niet gelukt. Probeer opnieuw.', logout: 'Afmelden', resume: 'Lees de volledige editie'
    },
    fr: {
      login: 'Se connecter', register: 'Créer un compte lecteur', email: 'Adresse e-mail', password: 'Mot de passe',
      createPassword: 'Choisissez un mot de passe de 12 caractères minimum.', wait: 'Un instant…',
      confirm: 'Consultez votre messagerie. Après confirmation, connectez-vous ici.',
      signed: 'Votre adresse e-mail est confirmée. Connectez-vous pour ouvrir le numéro.',
      invalid: 'Connexion impossible. Vérifiez vos identifiants et confirmez votre adresse e-mail.',
      unavailable: 'Le numéro complet est momentanément indisponible. Vous pouvez lire l’extrait.',
      error: 'La demande a échoué. Veuillez réessayer.', logout: 'Se déconnecter', resume: 'Lire le numéro complet'
    },
    en: {
      login: 'Sign in', register: 'Create a reader account', email: 'Email address', password: 'Password',
      createPassword: 'Choose a password of at least 12 characters.', wait: 'One moment…',
      confirm: 'Check your inbox. After confirming your email address, sign in here.',
      signed: 'Your email address is confirmed. Sign in to open the issue.',
      invalid: 'Sign-in failed. Check your details and confirm your email address.',
      unavailable: 'The full issue is currently unavailable. You can still read the sample.',
      error: 'The request failed. Please try again.', logout: 'Sign out', resume: 'Read the full issue'
    }
  };
  const t = words[locale] || words.nl;
  const pages = reader.querySelector('[data-journal-pages]');
  if (!pages) return;
  const publicReader = reader.cloneNode(true);
  const newsstand = cover.closest('.ej-layout') || cover;
  let activeReader = reader;
  let token;
  let expiryTimer;
  let activeRequest;
  let openingDialog = false;

  const host = location.hostname;
  const live = ['grow-faster.be', 'www.grow-faster.be'].includes(host);
  const test = /^(?:[a-z0-9-]+\.)?grow-faster-site\.pages\.dev$/.test(host) ||
    ['localhost', '127.0.0.1', '[::1]'].includes(host);
  const project = live ? window.GF_SUPABASE_PROJECTS?.prod : test ? window.GF_SUPABASE_PROJECTS?.test : null;

  const slot = panel.querySelector('[data-journal-form-slot]') || panel.appendChild(document.createElement('div'));
  const feedback = document.createElement('p');
  feedback.dataset.journalFeedback = '';
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');
  slot.after(feedback);

  function focus(element) {
    element.setAttribute('tabindex', '-1');
    element.focus();
  }

  function showPanel() {
    activeReader.hidden = true;
    newsstand.hidden = true;
    panel.hidden = false;
    focus(panel.querySelector('h1,h2') || panel);
  }

  function freshReader() {
    const next = publicReader.cloneNode(true);
    window.GrowFasterJournalReader?.unmount?.(activeReader);
    activeReader.replaceWith(next);
    activeReader = next;
    return next;
  }

  function forgetSession() {
    token = null;
    clearTimeout(expiryTimer);
  }

  function cancelRequest() {
    activeRequest?.abort();
    activeRequest = null;
  }

  function leaveReader() {
    cancelRequest();
    freshReader().hidden = true;
    showPanel();
    if (token) accountActions();
  }

  function showCover(target = cover) {
    cancelRequest();
    freshReader().hidden = true;
    panel.hidden = true;
    newsstand.hidden = false;
    slot.replaceChildren();
    feedback.textContent = '';
    focus(target);
  }

  function startReader(newPages) {
    if (!window.GrowFasterJournalReader) {
      feedback.textContent = t.unavailable;
      return;
    }
    const next = freshReader();
    if (newPages) {
      next.querySelector('[data-journal-pages]').replaceChildren(...newPages);
      const logout = button(t.logout, signOut);
      logout.className = 'ej-alt ej-signout';
      next.append(logout);
    }
    slot.replaceChildren();
    feedback.textContent = '';
    if (dialog.open) dialog.close();
    newsstand.hidden = panel.hidden = true;
    next.hidden = false;
    window.GrowFasterJournalReader.mount(next);
    focus(next);
  }

  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  function button(label, handler) {
    const node = element('button', label);
    node.type = 'button';
    node.addEventListener('click', handler);
    return node;
  }

  async function signOut() {
    cancelRequest();
    const previousToken = token;
    forgetSession();
    freshReader().hidden = true;
    slot.replaceChildren();
    feedback.textContent = '';
    showPanel();
    if (previousToken && project) {
      try { await request('/auth/v1/logout?scope=local', { method: 'POST' }, previousToken); } catch {}
    }
  }

  function accountActions() {
    slot.replaceChildren(button(t.resume, () => loadEdition()), button(t.logout, signOut));
  }

  function request(path, options = {}, accessToken) {
    if (!project) throw new Error('environment');
    return fetch(project.url + path, {
      ...options, credentials: 'omit', cache: 'no-store', redirect: 'error',
      headers: { apikey: project.key, ...(accessToken ? {Authorization: 'Bearer ' + accessToken} : {}),
        ...(options.body ? {'Content-Type': 'application/json'} : {}) },
      signal: options.signal || AbortSignal.timeout(15000)
    });
  }

  async function loadEdition() {
    if (!token) { showForm('login'); return; }
    cancelRequest();
    const pending = new AbortController();
    activeRequest = pending;
    const timeout = setTimeout(() => pending.abort(), 15000);
    feedback.textContent = t.wait;
    try {
      const response = await request('/storage/v1/object/authenticated/member-content/journal/2026-11/' + locale + '.json',
        {signal: pending.signal}, token);
      if (!response.ok) throw new Error('edition');
      const data = await response.json();
      if (!Array.isArray(data) || !data.length || data.length > 128) throw new Error('edition');
      const sheets = data.map(page => {
        if (!page || typeof page.title !== 'string' || !Array.isArray(page.paragraphs) ||
            !page.paragraphs.every(line => typeof line === 'string')) throw new Error('edition');
        const article = document.createElement('article');
        article.dataset.journalPage = '';
        article.append(element('h2', page.title), ...page.paragraphs.map(line => element('p', line)));
        return article;
      });
      if (activeRequest === pending && token) startReader(sheets);
    } catch {
      if (activeRequest === pending) {
        feedback.textContent = t.unavailable;
        accountActions();
      }
    } finally { clearTimeout(timeout); }
  }

  function showForm(mode) {
    cancelRequest();
    if (dialog.open) dialog.close();
    showPanel();
    slot.replaceChildren();
    feedback.textContent = '';
    if (token) { accountActions(); return; }
    if (!project) { feedback.textContent = t.unavailable; return; }
    const signup = mode === 'register';
    const form = document.createElement('form');
    form.dataset.journalForm = '';
    form.append(element('h3', signup ? t.register : t.login));
    function field(name, title, type, auto) {
      const label = element('label', title);
      const input = document.createElement('input');
      input.type = type;
      input.name = name;
      input.autocomplete = auto;
      input.required = true;
      label.append(input);
      form.append(label);
      return input;
    }
    const email = field('email', t.email, 'email', 'email');
    const password = field('password', t.password, 'password', signup ? 'new-password' : 'current-password');
    if (signup) { password.minLength = 12; form.append(element('small', t.createPassword)); }
    const submit = element('button', signup ? t.register : t.login);
    submit.type = 'submit';
    form.append(submit);
    slot.append(form);
    email.focus();
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submit.disabled) return;
      submit.disabled = true;
      feedback.textContent = t.wait;
      const pending = new AbortController();
      activeRequest = pending;
      const timeout = setTimeout(() => pending.abort(), 15000);
      try {
        const endpoint = signup ? '/auth/v1/signup?redirect_to=' +
          encodeURIComponent(location.origin + location.pathname) : '/auth/v1/token?grant_type=password';
        const response = await request(endpoint, {method: 'POST', signal: pending.signal,
          body: JSON.stringify({email: email.value.trim(), password: password.value})});
        password.value = '';
        if (!response.ok) throw new Error('account');
        const data = await response.json();
        if (activeRequest !== pending) return;
        if (signup && !data.access_token) {
          showForm('login');
          feedback.textContent = t.confirm;
          return;
        }
        if (!data.access_token || !(Number(data.expires_in) > 0)) throw new Error('account');
        const verified = await request('/auth/v1/user', {signal: pending.signal}, data.access_token);
        if (!verified.ok) throw new Error('account');
        const user = await verified.json();
        if (!user.id || !user.email_confirmed_at || user.is_anonymous) throw new Error('account');
        if (activeRequest !== pending) return;
        token = data.access_token;
        expiryTimer = setTimeout(() => { forgetSession(); leaveReader(); slot.replaceChildren(); }, Math.min(3600, data.expires_in) * 1000);
        await loadEdition();
      } catch {
        if (activeRequest === pending) feedback.textContent = signup ? t.error : t.invalid;
      } finally {
        clearTimeout(timeout);
        password.value = '';
        submit.disabled = false;
      }
    });
  }

  document.addEventListener('click', event => {
    const action = event.target.closest('[data-journal-open],[data-journal-close],[data-journal-sample],[data-journal-login],[data-journal-register],[data-journal-back]');
    if (!action) {
      const link = event.target.closest('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (newsstand.hidden && target && newsstand.contains(target)) showCover(target);
      return;
    }
    event.preventDefault();
    if (action.hasAttribute('data-journal-open')) {
      showPanel();
      if (token) { loadEdition(); return; }
      openingDialog = true;
      dialog.showModal();
    } else if (action.hasAttribute('data-journal-close')) {
      dialog.close();
    } else if (action.hasAttribute('data-journal-sample')) {
      cancelRequest();
      startReader();
    } else if (action.hasAttribute('data-journal-back')) {
      showCover();
    } else {
      showForm(action.hasAttribute('data-journal-login') ? 'login' : 'register');
    }
  });

  dialog.addEventListener('close', () => {
    if (!openingDialog) return;
    openingDialog = false;
    if (!panel.hidden && !slot.contains(document.activeElement)) focus(panel.querySelector('h1,h2') || panel);
  });

  // Confirmation links establish the address at the provider. Sign in here afresh.
  const callback = new URLSearchParams(location.hash.slice(1));
  if (callback.has('access_token') || callback.has('error_description')) {
    history.replaceState(null, '', location.pathname + location.search);
    showForm('login');
    feedback.textContent = callback.get('type') === 'signup' && callback.has('access_token') ? t.signed : t.invalid;
  }
})();
