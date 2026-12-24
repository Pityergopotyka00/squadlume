interface Env {
  ASSETS: Fetcher;
  TWITCH_CLIENT_ID?: string;
  TWITCH_CLIENT_SECRET?: string;
}

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
const redirectUrl = (request: Request) => `${new URL(request.url).origin}/auth/twitch/callback`;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/auth/twitch/start') {
      const state = crypto.randomUUID();
      const params = new URLSearchParams({ client_id: env.TWITCH_CLIENT_ID || '', redirect_uri: redirectUrl(request), response_type: 'code', scope: 'user:read:broadcast channel:manage:clips', state });
      return new Response(null, { status: 302, headers: { location: `https://id.twitch.tv/oauth2/authorize?${params}`, 'set-cookie': `squadlume_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600` } });
    }

    if (url.pathname === '/auth/twitch/callback') {
      const code = url.searchParams.get('code');
      const state = url.searchParams.get('state');
      const saved = (request.headers.get('cookie') || '').match(/(?:^|; )squadlume_oauth_state=([^;]+)/)?.[1];
      if (!code || !state || state !== saved) return new Response('Érvénytelen Twitch OAuth állapot.', { status: 400 });
      const token = await fetch('https://id.twitch.tv/oauth2/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: env.TWITCH_CLIENT_ID || '', client_secret: env.TWITCH_CLIENT_SECRET || '', code, grant_type: 'authorization_code', redirect_uri: redirectUrl(request) }) });
      if (!token.ok) return new Response('A Twitch-belépés nem sikerült.', { status: 502 });
      const data = await token.json() as { access_token?: string };
      if (!data.access_token) return new Response('Hiányzó Twitch-token.', { status: 502 });
      return new Response(null, { status: 302, headers: { location: '/?twitch=connected', 'set-cookie': `squadlume_twitch_token=${data.access_token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000` } });
    }

    if (url.pathname === '/api/twitch/status') return json({ connected: /squadlume_twitch_token=/.test(request.headers.get('cookie') || '') });

    if (url.pathname === '/api/twitch/clip' && request.method === 'POST') {
      const token = (request.headers.get('cookie') || '').match(/(?:^|; )squadlume_twitch_token=([^;]+)/)?.[1];
      if (!token) return json({ error: 'Jelentkezz be Twitch-cel először.' }, 401);
      const body = await request.json() as { vodId?: string; offset?: number; duration?: number; title?: string };
      if (!body.vodId) return json({ error: 'Hiányzik a Twitch VOD azonosítója.' }, 400);
      const headers = { Authorization: `Bearer ${token}`, 'Client-Id': env.TWITCH_CLIENT_ID || '' };
      const vod = await fetch(`https://api.twitch.tv/helix/videos?id=${encodeURIComponent(body.vodId)}`, { headers });
      const vodData = await vod.json() as { data?: Array<{ user_id: string }> };
      const broadcasterId = vodData.data?.[0]?.user_id;
      if (!broadcasterId) return json({ error: 'A VOD nem található vagy nincs hozzáférés.' }, 404);
      const clip = await fetch('https://api.twitch.tv/helix/videos/clips', { method: 'POST', headers: { ...headers, 'content-type': 'application/json' }, body: JSON.stringify({ broadcaster_id: broadcasterId, editor_id: broadcasterId, vod_id: body.vodId, vod_offset: Math.max(Number(body.offset) || 30, Number(body.duration) || 30), duration: Math.min(Math.max(Number(body.duration) || 30, 5), 60), title: body.title || 'SquadLume highlight' }) });
      const result = await clip.json();
      return json(result, clip.status);
    }

    return env.ASSETS.fetch(request);
  }
};
