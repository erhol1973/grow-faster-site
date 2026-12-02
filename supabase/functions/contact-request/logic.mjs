const maxBodyBytes = 14000;
const testEmail = /^[A-Z0-9._%+-]+@example\.(com|org|net)$/i;
const requestIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const messages = {
  nl: {
    subject: 'Uw aanvraag bij Grow Faster',
    greeting: 'Bedankt voor uw aanvraag. Erlend Hollebosch reageert persoonlijk binnen twee werkdagen.',
    result: 'Welk resultaat blijft achter?',
    decision: 'Welke beslissing ligt voor?',
  },
  fr: {
    subject: 'Votre demande à Grow Faster',
    greeting: 'Merci pour votre demande. Erlend Hollebosch vous répondra personnellement sous deux jours ouvrables.',
    result: 'Quel résultat reste en deçà de l’objectif ?',
    decision: 'Quelle décision devez-vous prendre ?',
  },
  en: {
    subject: 'Your request to Grow Faster',
    greeting: 'Thank you for your request. Erlend Hollebosch will reply personally within two working days.',
    result: 'Which result is falling short?',
    decision: 'Which decision do you need to make?',
  },
};

export function confirmationDraft({lang, result, decision}) {
  const copy = messages[lang];
  return {
    subject: copy.subject,
    text: [
      copy.greeting, '', copy.result, result, '', copy.decision, decision, '',
      'Erlend Hollebosch', 'Grow Faster', 'info@grow-faster.be',
    ].join('\n'),
  };
}

function answer(value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return text.length >= 2 && text.length <= 1000 && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)
    ? text : null;
}

function readFields(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      !Object.hasOwn(messages, input.lang) ||
      !['erp', 'journal', 'other'].includes(input.source) ||
      !['mobile', 'desktop'].includes(input.device) ||
      typeof input.requestId !== 'string' || !requestIdPattern.test(input.requestId) ||
      typeof input.website !== 'string' || input.website !== '' ||
      typeof input.email !== 'string') return null;
  const email = input.email.trim();
  const result = answer(input.result);
  const decision = answer(input.decision);
  if (email.length > 254 || !testEmail.test(email) || !result || !decision) return null;
  return {email, result, decision, lang: input.lang, source: input.source, device: input.device};
}

async function parseBody(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', {fatal: true});
  let bytes = 0;
  let body = '';
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) return JSON.parse(body + decoder.decode());
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(value, {stream: true});
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function previewContactHandler(isAllowedOrigin, authorize = () => true) {
  return async request => {
    const origin = request.headers.get('origin');
    const headers = {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Vary': 'Origin',
    };
    const respond = (status, data) => new Response(JSON.stringify(data), {status, headers});
    if (!origin || !isAllowedOrigin(origin)) return respond(403, {error: 'origin'});
    headers['Access-Control-Allow-Origin'] = origin;
    if (request.method === 'OPTIONS') {
      headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
      headers['Access-Control-Allow-Headers'] = 'content-type, apikey';
      return new Response(null, {status: 204, headers});
    }
    if (request.method !== 'POST') return respond(405, {error: 'method'});
    if (!authorize(request)) return respond(401, {error: 'unauthorized'});
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return respond(415, {error: 'content-type'});
    }
    const input = readFields(await parseBody(request));
    if (!input) return respond(400, {error: 'input'});
    return respond(200, {
      ok: true,
      preview: true,
      confirmation: confirmationDraft(input),
    });
  };
}