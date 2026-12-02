import {previewContactHandler} from './logic.mjs';

// The review endpoint only returns a draft for synthetic submissions.
// Project identity comes from the Edge runtime, never the caller.
const testProject = 'https://gqsvoioccvklzfmdmexy.supabase.co';
const project = Deno.env.get('SUPABASE_URL')?.replace(/\/$/, '');
const previewOrigin = /^https:\/\/(?:[a-z0-9-]+\.)?grow-faster-site\.pages\.dev$/;
const testKey = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') ?? '{}').default;
const handlePreview = previewContactHandler(
  origin => previewOrigin.test(origin),
  (request: Request) => typeof testKey === 'string' && testKey.startsWith('sb_publishable_') &&
    request.headers.get('apikey') === testKey,
);

Deno.serve(request => {
  if (project === testProject) return handlePreview(request);
  return new Response(null, {status: 503, headers: {'Cache-Control': 'no-store'}});
});