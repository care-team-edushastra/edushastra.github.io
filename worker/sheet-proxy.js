// Cloudflare Worker: fetches a CAT response sheet page so the browser can read it.
// Route it at /api/sheet (or proxy /api/sheet to it from Apache).
const ALLOWED_HOSTS = ['digialm.com']; // set to the real host of the response sheet link
const SITE = 'https://www.edushastra.com';

export default {
  async fetch(req) {
    const cors = { 'access-control-allow-origin': SITE, 'vary': 'origin' };
    const u = new URL(req.url).searchParams.get('u');
    let t;
    try { t = new URL(u); } catch { return new Response('bad url', { status: 400, headers: cors }); }
    const ok = t.protocol === 'https:' && ALLOWED_HOSTS.some((h) => t.hostname === h || t.hostname.endsWith('.' + h));
    if (!ok) return new Response('host not allowed', { status: 400, headers: cors });

    const r = await fetch(t, { redirect: 'manual' });
    if (!r.ok) return new Response('upstream error', { status: 502, headers: cors });
    const body = await r.text();
    if (body.length > 3_000_000) return new Response('too large', { status: 413, headers: cors });
    return new Response(body, { headers: { ...cors, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  },
};
