import * as characters from '../functions/api/characters.js';
import * as search from '../functions/api/search.js';
import * as submit from '../functions/api/submit.js';
import * as admin from '../functions/api/admin.js';

const ROUTES = {
  '/api/characters': characters,
  '/api/search': search,
  '/api/submit': submit,
  '/api/admin': admin,
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const mod = ROUTES[url.pathname];
    if (!mod) return env.ASSETS.fetch(request);
    const handler = request.method === 'GET' ? mod.onRequestGet
      : request.method === 'POST' ? mod.onRequestPost : null;
    if (!handler) return new Response('Method not allowed', { status: 405 });
    return handler({ request, env });
  },
};
