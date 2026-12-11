import {routeAdmin} from './admin.mjs';
import {config} from './site-config.mjs';

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const contentRequest = path === '/api/site-content';
    if (contentRequest || path === '/admin' || path.startsWith('/admin/')) {
      try {
        return await routeAdmin(request, env, config);
      } catch (error) {
        console.error('Arcadia request failed:', error.name);
        if (contentRequest && request.method === 'GET') {
          return Response.json({}, {headers:{'Cache-Control':'no-store'}});
        }
        return new Response('Boshqaruv panelida vaqtinchalik xato yuz berdi.', {
          status: 503,
          headers: {'Content-Type':'text/plain; charset=utf-8', 'Cache-Control':'no-store'}
        });
      }
    }
    return env.ASSETS.fetch(request);
  }
};
