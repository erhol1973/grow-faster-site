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
      confirm: 'Nieuw account? Controleer uw mailbox. Had u al een account, gebruik dan uw bestaande wachtwoord of kies ‘Wachtwoord vergeten?’.',
      signed: 'Uw e-mailadres is bevestigd. Meld u aan om de editie te openen.',
      invalid: 'Aanmelden is niet gelukt. Controleer uw e-mailadres en wachtwoord. Kies ‘Wachtwoord vergeten?’ om een nieuw wachtwoord in te stellen.',
      unavailable: 'De volledige editie is momenteel niet beschikbaar. U kunt het inkijkexemplaar lezen.',
      error: 'De aanvraag is niet gelukt. Probeer opnieuw.', logout: 'Afmelden', resume: 'Lees de volledige editie'
    },
    fr: {
      login: 'Se connecter', register: 'Créer un compte lecteur', email: 'Adresse e-mail', password: 'Mot de passe',
      createPassword: 'Choisissez un mot de passe de 12 caractères minimum.', wait: 'Un instant…',
      confirm: 'Nouveau compte ? Consultez votre messagerie. Si vous avez déjà un compte, utilisez votre mot de passe actuel ou choisissez « Mot de passe oublié ? ».',
      signed: 'Votre adresse e-mail est confirmée. Connectez-vous pour ouvrir le numéro.',
      invalid: 'Connexion impossible. Vérifiez votre adresse e-mail et votre mot de passe ou choisissez « Mot de passe oublié ? ».',
      unavailable: 'Le numéro complet est momentanément indisponible. Vous pouvez lire l’extrait.',
      error: 'La demande a échoué. Veuillez réessayer.', logout: 'Se déconnecter', resume: 'Lire le numéro complet'
    },
    en: {
      login: 'Sign in', register: 'Create a reader account', email: 'Email address', password: 'Password',
      createPassword: 'Choose a password of at least 12 characters.', wait: 'One moment…',
      confirm: 'New account? Check your inbox. If you already have an account, use your existing password or select Forgot your password?.',
      signed: 'Your email address is confirmed. Sign in to open the issue.',
      invalid: 'Sign-in failed. Check your email and password, or select Forgot your password? to reset it.',
      unavailable: 'The full issue is currently unavailable. You can still read the sample.',
      error: 'The request failed. Please try again.', logout: 'Sign out', resume: 'Read the full issue'
    }
  };
  Object.assign(words.nl, {
    show: 'Wachtwoord tonen', hide: 'Wachtwoord verbergen', forgot: 'Wachtwoord vergeten?',
    reset: 'Herstellink aanvragen', resetSent: 'Als dit adres een lezersaccount heeft, ontvangt u een herstellink. Open de link in dezelfde browser.',
    change: 'Nieuw wachtwoord instellen', changed: 'Uw wachtwoord is gewijzigd. Meld u opnieuw aan.',
    social: 'Aanmelden met', providerOff: 'Deze aanmeldmethode is momenteel niet beschikbaar. U kunt zich aanmelden met uw e-mailadres.',
    two: 'Verificatie in twee stappen', enroll: 'Voeg Grow Faster toe aan uw authenticator. Scan de QR-code of voer de sleutel handmatig in.',
    enter: 'Voer de zescijferige code van uw authenticator in.', code: 'Verificatiecode', verify: 'Code verifiëren',
    factor: 'Kies uw authenticator', failed: 'Verificatie is niet gelukt. Probeer een nieuwe code uit uw authenticator.',
    expired: 'De link is verlopen of is in een andere browser geopend. Start opnieuw vanuit deze pagina.'
  });
  Object.assign(words.fr, {
    show: 'Afficher le mot de passe', hide: 'Masquer le mot de passe', forgot: 'Mot de passe oublié ?',
    reset: 'Envoyer un lien de réinitialisation', resetSent: 'Si ce compte existe, vous recevrez un lien. Ouvrez-le dans le même navigateur.',
    change: 'Définir un nouveau mot de passe', changed: 'Votre mot de passe a été modifié. Reconnectez-vous.',
    social: 'Se connecter avec', providerOff: 'Ce mode de connexion est momentanément indisponible. Vous pouvez utiliser votre adresse e-mail.',
    two: 'Vérification en deux étapes', enroll: 'Ajoutez Grow Faster à votre application d’authentification. Scannez le code QR ou saisissez la clé.',
    enter: 'Saisissez le code à six chiffres de votre application.', code: 'Code de vérification', verify: 'Vérifier le code',
    factor: 'Choisissez votre application', failed: 'La vérification a échoué. Essayez un nouveau code dans votre application.',
    expired: 'Ce lien a expiré ou a été ouvert dans un autre navigateur. Recommencez depuis cette page.'
  });
  Object.assign(words.en, {
    show: 'Show password', hide: 'Hide password', forgot: 'Forgot your password?',
    reset: 'Send reset link', resetSent: 'If this account exists, you will receive a reset link. Open it in the same browser.',
    change: 'Set a new password', changed: 'Your password has been changed. Sign in again.',
    social: 'Continue with', providerOff: 'This sign-in method is currently unavailable. You can use your email address.',
    two: 'Two-step verification', enroll: 'Add Grow Faster to your authenticator app. Scan the QR code or enter the setup key.',
    enter: 'Enter the six-digit code from your authenticator app.', code: 'Verification code', verify: 'Verify code',
    factor: 'Choose your authenticator', failed: 'Verification failed. Try a new code from your authenticator app.',
    expired: 'This link has expired or was opened in another browser. Start again from this page.'
  });
  const t = words[locale] || words.nl;
  const pages = reader.querySelector('[data-journal-pages]');
  if (!pages) return;
  const publicReader = reader.cloneNode(true);
  const newsstand = cover.closest('.ej-layout') || cover;
  let activeReader = reader;
  let token;
  let secondStep = false;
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
    if (!secondStep && !slot.children.length) addProviders(slot);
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
    secondStep = false;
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
    if (secondStep) accountActions();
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
    if (!token || !secondStep) { showForm('login'); return; }
    cancelRequest();
    const pending = new AbortController();
    activeRequest = pending;
    const timeout = setTimeout(() => pending.abort(), 15000);
    feedback.textContent = t.wait;
    try {
      const response = await request('/rest/v1/journal_editions?issue=eq.2026-11&locale=eq.' + locale + '&select=pages',
        {signal: pending.signal}, token);
      if (!response.ok) throw new Error('edition');
      const rows = await response.json();
      const data = rows.length === 1 ? rows[0].pages : null;
      if (!Array.isArray(data) || data.length < 30) throw new Error('edition');
      const sheets = data.map(page => {
        if (!page || typeof page.title !== 'string' || !Array.isArray(page.paragraphs) ||
            !page.paragraphs.every(line => typeof line === 'string')) throw new Error('edition');
        const article = document.createElement('article');
        article.dataset.journalPage = '';
        article.append(element('h2', page.title));
        if ([1, 2, 3].some(i => page.image === '/img/journal-' + locale + '-' + i + '.webp')) {
          const photo = document.createElement('img');
          photo.src = page.image;
          photo.alt = typeof page.alt === 'string' ? page.alt : '';
          photo.loading = 'lazy';
          photo.width = 552;
          photo.height = 310;
          article.append(photo);
        }
        article.append(...page.paragraphs.map(line => element('p', line)));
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

  const callbackUrl = location.origin + location.pathname;
  const flowKey = 'gf.journal.pkce:' + callbackUrl;
  function base64url(bytes) {
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function prepareFlow(mode) {
    const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    // Email links can open in a new tab. Only the temporary PKCE verifier is stored.
    localStorage.setItem(flowKey, JSON.stringify({mode, verifier, started: Date.now()}));
    return {code_challenge: base64url(new Uint8Array(digest)), code_challenge_method: 's256'};
  }

  async function run(action, failure = t.error, control) {
    cancelRequest();
    const pending = new AbortController();
    activeRequest = pending;
    const timeout = setTimeout(() => pending.abort(), 20000);
    if (control) control.disabled = true;
    feedback.textContent = t.wait;
    try {
      await action(pending.signal);
    } catch {
      if (activeRequest === pending) feedback.textContent = failure;
    } finally {
      clearTimeout(timeout);
      if (activeRequest === pending) activeRequest = null;
      if (control) control.disabled = false;
    }
  }

  async function json(path, method, body, bearer, signal) {
    const response = await request(path, {method, signal, ...(body ? {body: JSON.stringify(body)} : {})}, bearer);
    if (!response.ok) throw new Error('request');
    const data = await response.json();
    signal.throwIfAborted();
    return data;
  }

  function remember(session) {
    if (typeof session.access_token !== 'string' || !(Number(session.expires_in) > 0)) throw new Error('session');
    clearTimeout(expiryTimer);
    token = session.access_token;
    expiryTimer = setTimeout(() => {
      forgetSession();
      leaveReader();
      slot.replaceChildren();
    }, Math.min(3600, Number(session.expires_in)) * 1000);
  }

  function formFor(heading) {
    const form = document.createElement('form');
    form.dataset.journalForm = '';
    form.append(element('h3', heading));
    slot.replaceChildren(form);
    feedback.textContent = '';
    return form;
  }

  function addField(form, name, title, type, autocomplete) {
    const label = element('label', title);
    const input = document.createElement('input');
    Object.assign(input, {name, type, autocomplete, required: true});
    label.append(input);
    form.append(label);
    if (type === 'password') {
      const toggle = button(t.show, () => {
        const visible = input.type === 'password';
        input.type = visible ? 'text' : 'password';
        toggle.textContent = visible ? t.hide : t.show;
        toggle.setAttribute('aria-pressed', String(visible));
      });
      toggle.dataset.journalTogglePassword = '';
      toggle.setAttribute('aria-pressed', 'false');
      form.append(toggle);
      if (autocomplete === 'new-password') {
        input.minLength = 12;
        form.append(element('small', t.createPassword));
      }
    }
    return input;
  }

  function onSubmit(form, title, action, failure) {
    const submit = element('button', title);
    submit.type = 'submit';
    form.append(submit);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!submit.disabled) run(action, failure, submit);
    });
  }

  function addProviders(container) {
    document.querySelectorAll('[data-journal-providers]').forEach(group => group.remove());
    const choices = document.createElement('div');
    choices.dataset.journalProviders = '';
    for (const [provider, brand] of [['google', 'Google'], ['linkedin_oidc', 'LinkedIn']]) {
      const choice = button(t.social + ' ' + brand, () => {
        if (container.tagName !== 'FORM') showForm('login');
        const current = find('[data-journal-provider="' + provider + '"]');
        run(async signal => {
          const settings = await json('/auth/v1/settings', 'GET', null, null, signal);
          if (!settings.external?.[provider]) throw new Error('provider');
          const pkce = await prepareFlow('oauth');
          signal.throwIfAborted();
          const target = new URL('/auth/v1/authorize', project.url);
          target.search = new URLSearchParams({provider, redirect_to: callbackUrl, ...pkce}).toString();
          location.assign(target.href);
        }, t.providerOff, current);
      });
      choice.dataset.journalProvider = provider;
      const logo = document.createElement('img');
      logo.src = provider === 'google' ? '/img/google-g.png' : '/img/linkedin-in.svg';
      logo.alt = '';
      logo.width = logo.height = 20;
      choice.prepend(logo);
      choices.append(choice);
    }
    container.append(choices);
  }

  function showForm(mode) {
    cancelRequest();
    if (dialog.open) dialog.close();
    showPanel();
    if (secondStep && mode !== 'change') { accountActions(); return; }
    if (!project) { feedback.textContent = t.unavailable; return; }
    const signup = mode === 'register';
    const form = formFor({register: t.register, login: t.login, reset: t.reset, change: t.change}[mode]);
    const email = mode === 'change' ? null : addField(form, 'email', t.email, 'email', 'email');
    const password = mode === 'reset' ? null : addField(form, 'password', t.password, 'password',
      signup || mode === 'change' ? 'new-password' : 'current-password');
    if (mode === 'reset') {
      onSubmit(form, t.reset, async signal => {
        const pkce = await prepareFlow('recovery');
        await json('/auth/v1/recover?redirect_to=' + encodeURIComponent(callbackUrl), 'POST',
          {email: email.value.trim(), ...pkce}, null, signal);
        showForm('login');
        feedback.textContent = t.resetSent;
      }, t.error);
    } else if (mode === 'change') {
      onSubmit(form, t.change, async signal => {
        await json('/auth/v1/user', 'PUT', {password: password.value}, token, signal);
        const old = token;
        forgetSession();
        try { await request('/auth/v1/logout?scope=local', {method: 'POST', signal}, old); } catch {}
        if (signal.aborted) return;
        showForm('login');
        feedback.textContent = t.changed;
      }, t.error);
    } else {
      onSubmit(form, signup ? t.register : t.login, async signal => {
        const endpoint = signup ? '/auth/v1/signup?redirect_to=' + encodeURIComponent(callbackUrl)
          : '/auth/v1/token?grant_type=password';
        const body = {email: email.value.trim(), password: password.value};
        password.value = '';
        const data = await json(endpoint, 'POST', body, null, signal);
        if (signup && !data.access_token) {
          showForm('login');
          feedback.textContent = t.confirm;
          return;
        }
        await beginVerification(data, 'login', signal);
      }, signup ? t.error : t.invalid);
      const forgot = button(t.forgot, () => showForm('reset'));
      forgot.dataset.journalForgot = '';
      form.append(forgot);
      addProviders(form);
    }
    (email || password).focus();
  }

  async function beginVerification(session, mode, signal) {
    if (!session.access_token) throw new Error('session');
    const user = await json('/auth/v1/user', 'GET', null, session.access_token, signal);
    if (!user.id || !user.email_confirmed_at || user.is_anonymous) throw new Error('identity');
    const factors = (user.factors || []).filter(f => f.status === 'verified' && f.factor_type === 'totp');
    remember(session);
    secondStep = false;
    if (mode === 'recovery' && !factors.length) { showForm('change'); return; }
    let enrollment;
    if (!factors.length) {
      enrollment = await json('/auth/v1/factors', 'POST', {factor_type: 'totp', issuer: 'Grow Faster'}, token, signal);
      if (!enrollment.id || !enrollment.totp?.secret) throw new Error('factor');
      factors.push(enrollment);
    }
    showChallenge(factors, enrollment, mode);
  }

  function showChallenge(factors, enrollment, mode) {
    const form = formFor(t.two);
    if (enrollment) {
      const info = element('p', t.enroll);
      info.dataset.journalMfaInfo = '';
      form.append(info);
      const svg = enrollment.totp.qr_code;
      const qrSource = typeof svg === 'string' && svg.trimStart().startsWith('<svg')
        ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
        : typeof svg === 'string' && /^data:image\/svg\+xml(?:;charset=utf-8|;base64)?,/i.test(svg) ? svg : null;
      if (qrSource) {
        const qr = document.createElement('img');
        qr.dataset.journalQr = '';
        qr.alt = '';
        qr.width = qr.height = 176;
        qr.src = qrSource;
        form.append(qr);
      }
      const secret = element('code', enrollment.totp.secret);
      secret.dataset.journalSecret = '';
      form.append(secret);
    }
    let factor = factors[0].id;
    if (factors.length > 1) {
      const label = element('label', t.factor);
      const select = document.createElement('select');
      factors.forEach((f, i) => select.add(new Option(f.friendly_name || (t.factor + ' ' + (i + 1)), f.id)));
      select.addEventListener('change', () => { factor = select.value; });
      label.append(select);
      form.append(label);
    }
    form.append(element('p', t.enter));
    const code = addField(form, 'code', t.code, 'text', 'one-time-code');
    code.inputMode = 'numeric';
    code.pattern = '[0-9]{6}';
    code.maxLength = 6;
    onSubmit(form, t.verify, async signal => {
      const path = '/auth/v1/factors/' + encodeURIComponent(factor);
      const challenge = await json(path + '/challenge', 'POST', {}, token, signal);
      const session = await json(path + '/verify', 'POST', {challenge_id: challenge.id, code: code.value}, token, signal);
      code.value = '';
      remember(session);
      // Only a successful server-side challenge unlocks the reader. RLS independently requires aal2.
      secondStep = true;
      if (mode === 'recovery') showForm('change');
      else await loadEdition();
    }, t.failed);
    form.append(button(t.logout, signOut));
    code.focus();
  }

  async function exchangeCode(code) {
    await run(async signal => {
      const flow = JSON.parse(localStorage.getItem(flowKey) || 'null');
      localStorage.removeItem(flowKey);
      if (!flow || !['oauth', 'recovery'].includes(flow.mode) || Date.now() - flow.started > 3600000 ||
          !/^[\w-]{64}$/.test(flow.verifier)) throw new Error('flow');
      const session = await json('/auth/v1/token?grant_type=pkce', 'POST',
        {auth_code: code, code_verifier: flow.verifier}, null, signal);
      await beginVerification(session, flow.mode, signal);
    }, t.expired);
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
      if (secondStep) { loadEdition(); return; }
      openingDialog = true;
      addProviders(dialog.querySelector('.ej-dialog-actions') || dialog);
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
    if (!panel.hidden && !slot.children.length && !token) addProviders(slot);
    if (!panel.hidden && !slot.contains(document.activeElement)) focus(panel.querySelector('h1,h2') || panel);
  });

  const url = new URL(location.href);
  const fragment = new URLSearchParams(url.hash.slice(1));
  const authCode = url.searchParams.get('code');
  if (authCode || fragment.has('access_token') || fragment.has('error') || fragment.has('error_description') || url.searchParams.has('error') || url.searchParams.has('error_description')) {
    history.replaceState(null, '', location.pathname);
    showForm('login');
    if (authCode) exchangeCode(authCode);
    else feedback.textContent = fragment.get('type') === 'signup' && fragment.has('access_token') ? t.signed : t.expired;
  } else if (url.searchParams.get('account') === 'recover') {
    showForm('reset');
  }
})();
