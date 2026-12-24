interface Env {
  ASSETS: Fetcher;
  TWITCH_CLIENT_ID?: string;
  TWITCH_CLIENT_SECRET?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/auth/twitch/callback') {
      return new Response('Twitch kapcsolat előkészítve.', {
        headers: { 'content-type': 'text/plain; charset=utf-8' }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
