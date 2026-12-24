// Mailt de eigenaar bij een demoaanvraag. De database roept deze functie op na elke aanvraag en daarna elk uur.
// De oproep bevat geen gegevens en het antwoord ook niet. Wie ze zelf oproept, start hoogstens een extra controle.
// Geheim, door de eigenaar in Supabase gezet en nooit in de repository: SMTP_PASS (mailbox info@), gedeeld met `booking`.
import nodemailer from 'npm:nodemailer@6.9.16';
import { verwerk } from './verwerk.js';

const env = (k: string, d = '') => Deno.env.get(k) ?? d;
const URL_ = env('SUPABASE_URL'), KEY = env('SUPABASE_SERVICE_ROLE_KEY');

async function rpc(naam: string, args: Record<string, unknown> = {}) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${naam}`, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args), signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`${naam} ${r.status}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

async function ronde(pass: string) {
  const van = env('MAIL_FROM', 'info@grow-faster.be'), naar = env('OWNER_EMAIL', 'erlend@grow-faster.be'), port = Number(env('SMTP_PORT', '465'));
  const post = nodemailer.createTransport({ host: env('SMTP_HOST', 'v031.belgianhosting.be'), port, secure: port === 465, auth: { user: env('SMTP_USER', van).trim(), pass }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 });
  try {
    const uit = await verwerk({ rpc, verstuur: (mail: object) => post.sendMail({ from: `Assisto AI <${van}>`, to: naar, ...mail }), log: (...a: unknown[]) => console.error(...a) });
    console.log(JSON.stringify(uit));
  } catch (e) { console.error('demo-melding', (e as Error).message); }
  finally { post.close(); }
}

Deno.serve(async req => {
  const antwoord = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
  if (req.method !== 'POST') return antwoord(405);
  const pass = env('SMTP_PASS').replace(/[\r\n]+$/, '');
  if (!pass) { console.error('SMTP_PASS ontbreekt'); return antwoord(500); }
  // Meteen antwoorden en daarna mailen: de database wacht niet op de mailserver.
  const werk = ronde(pass), edge = (globalThis as any).EdgeRuntime;
  if (edge?.waitUntil) edge.waitUntil(werk); else await werk;
  return antwoord(202);
});
