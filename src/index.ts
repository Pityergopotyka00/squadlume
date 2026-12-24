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

    return env.ASSETS.fetch(request);
  }
};
