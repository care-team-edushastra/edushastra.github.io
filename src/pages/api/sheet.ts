export const prerender = false;

export async function GET({ request }) {
  const u = new URL(request.url).searchParams.get('u') || '';
  let target;
  try { target = new URL(u); } catch { return new Response('Bad link', { status: 400 }); }

  // Only allow the CAT response sheet host, so this can't be used to fetch other sites.
  if (target.protocol !== 'https:' || target.hostname !== 'cdn.digialm.com') {
    return new Response('Link not allowed', { status: 400 });
  }

  const r = await fetch(target.toString(), { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!r.ok) return new Response('Could not fetch the sheet', { status: 502 });

  const body = await r.arrayBuffer();
  if (body.byteLength > 5_000_000) return new Response('Too large', { status: 413 });

  return new Response(body, {
    headers: {
      'content-type': r.headers.get('content-type') || 'text/html; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}
