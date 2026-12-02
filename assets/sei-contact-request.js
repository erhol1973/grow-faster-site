(() => {
  const form = document.getElementById('aanvraag');
  if (!form || typeof crypto.randomUUID !== 'function') return;

  const hostname = location.hostname;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
  const hostedPreview = location.protocol === 'https:' &&
    /^(?:[a-z0-9-]+\.)?grow-faster-site\.pages\.dev$/.test(hostname);
  const endpoint = local ? '/api/contact-request' : hostedPreview
    ? 'https://gqsvoioccvklzfmdmexy.supabase.co/functions/v1/contact-request'
    : null;
  const testKey = hostedPreview ? window.GF_SUPABASE_PROJECTS?.test?.key : null;
  if (!endpoint || (hostedPreview && !testKey?.startsWith('sb_publishable_'))) return;

  const language = document.documentElement.lang;
  const messages = {
    'nl-BE': {
      required: 'Vul hier uw antwoord in.',
      previewEmail: 'Gebruik voor deze proef een adres op example.com, example.org of example.net.',
      sending: 'Bezig met verzenden…',
      invalid: 'Controleer uw e-mailadres en beide antwoorden en probeer opnieuw.',
      busy: 'Er zijn te veel aanvragen. Wacht even en probeer opnieuw, of stuur ons een e-mail.',
      offline: 'Het formulier is tijdelijk niet beschikbaar. Probeer opnieuw of stuur ons een e-mail.',
      failed: 'Verzenden is niet gelukt. Uw antwoorden staan er nog. Probeer opnieuw of stuur ons een e-mail.',
      sent: 'Uw aanvraag is ontvangen.'
    },
    'fr-BE': {
      required: 'Saisissez votre réponse.',
      previewEmail: 'Pour ce test, utilisez une adresse sur example.com, example.org ou example.net.',
      sending: 'Envoi en cours…',
      invalid: 'Vérifiez votre adresse e-mail et vos deux réponses, puis réessayez.',
      busy: 'Les demandes sont trop nombreuses. Patientez avant de réessayer ou envoyez-nous un e-mail.',
      offline: 'Le formulaire est temporairement indisponible. Réessayez ou envoyez-nous un e-mail.',
      failed: 'Votre demande n’a pas pu être envoyée. Vos réponses sont toujours affichées. Réessayez ou envoyez-nous un e-mail.',
      sent: 'Votre demande a été reçue.'
    },
    'en-GB': {
      required: 'Enter your answer.',
      previewEmail: 'For this test, use an address at example.com, example.org or example.net.',
      sending: 'Sending…',
      invalid: 'Check your email address and both answers, then try again.',
      busy: 'There are too many requests. Wait a moment and try again, or email us.',
      offline: 'The form is temporarily unavailable. Try again or email us.',
      failed: 'Your request could not be sent. Your answers are still here. Try again or email us.',
      sent: 'Your request was received.'
    }
  }[language];

  const sourceParam = new URLSearchParams(location.search).get('from');
  const source = ['erp', 'journal'].includes(sourceParam) ? sourceParam : 'other';
  if (source !== 'other') {
    for (const link of document.querySelectorAll('.language-options a')) {
      link.href += '?from=' + source + '#aanvraag';
    }
  }
  const lang = language.split('-')[0];
  const submitButton = form.querySelector('button[type="submit"]');
  const container = form.closest('.contact-request');
  const status = document.getElementById('contact-request-status');
  const confirmation = document.getElementById('contact-request-confirmation');
  const success = document.getElementById('contact-request-success');
  const answerNames = ['email', 'result', 'decision'];
  const fields = answerNames.map(name => form.elements.namedItem(name));
  const [email, result, decision] = fields;
  let sending = false;
  let sent = false;
  let lastRequest;

  document.getElementById('contact-request-preview').hidden = false;
  container.hidden = false;
  if (location.hash === '#aanvraag') form.scrollIntoView();

  fields.forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || sent) return;

    for (const field of [result, decision]) {
      field.setCustomValidity(field.value.trim() ? '' : messages.required);
    }
    const domain = email.value.trim().split('@').at(-1).toLowerCase();
    email.setCustomValidity(['example.com', 'example.org', 'example.net'].includes(domain)
      ? '' : messages.previewEmail);
    if (!form.reportValidity()) return;

    const answers = {email: email.value.trim(), result: result.value.trim(), decision: decision.value.trim()};
    const website = form.elements.namedItem('website').value;
    const payload = {...answers, lang, source, website};
    const signature = JSON.stringify(payload);
    if (lastRequest?.signature !== signature) {
      lastRequest = {
        signature,
        id: crypto.randomUUID(),
        device: matchMedia('(max-width: 720px)').matches ? 'mobile' : 'desktop'
      };
    }

    sending = true;
    form.setAttribute('aria-busy', 'true');
    submitButton.setAttribute('aria-disabled', 'true');
    fields.forEach(field => { field.readOnly = true; });
    status.textContent = messages.sending;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', ...(hostedPreview && {apikey: testKey})},
        body: JSON.stringify({...payload, requestId: lastRequest.id, device: lastRequest.device}),
        signal: controller.signal
      });
      if (!response.ok) {
        status.textContent = ({400: messages.invalid, 429: messages.busy, 503: messages.offline})[response.status]
          ?? messages.failed;
        return;
      }

      const reply = await response.json();
      const preview = reply?.preview === true;
      if (reply?.ok !== true || !preview) {
        status.textContent = messages.failed;
        return;
      }

      for (const name of answerNames) {
        confirmation.querySelector(`[data-contact-answer="${name}"]`).textContent = answers[name];
      }
      success.textContent = preview
        ? document.getElementById('contact-request-preview-success').textContent
        : messages.sent;
      if (preview && typeof reply.confirmation?.subject === 'string' &&
          typeof reply.confirmation.text === 'string') {
        document.getElementById('contact-request-email-subject').textContent = reply.confirmation.subject;
        document.getElementById('contact-request-email-text').textContent = reply.confirmation.text;
        document.getElementById('contact-request-preview-email').hidden = false;
      }
      status.textContent = '';
      sent = true;
      confirmation.hidden = false;
      form.hidden = true;
      success.focus();
      form.dispatchEvent(new CustomEvent('gf:contact-request-sent', {bubbles: true, detail: {lang, source, preview}}));
    } catch {
      status.textContent = messages.failed;
    } finally {
      clearTimeout(timeout);
      sending = false;
      form.removeAttribute('aria-busy');
      submitButton.removeAttribute('aria-disabled');
      fields.forEach(field => { field.readOnly = false; });
    }
  });
})();
