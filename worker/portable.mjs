import {isIP} from 'node:net';
import {routeAdmin} from './admin.mjs';
import {adaptDatabase, connectDatabase, remoteOptions} from './database.mjs';
import {defaultCopy} from '../site-copy.mjs';
import games from '../content/games.json' with {type:'json'};

const config = {home: defaultCopy, games: games.map(({id,short,tagline,art}) => ({id,short,tagline,art}))};
const endpoints = new Map([
  ['admin','/admin'], ['login','/admin/login'], ['save','/admin/save'],
  ['logout','/admin/logout'], ['content','/api/site-content']
]);
const paths = new Set(endpoints.values());
let remote;
export function isAppPath(path) {
  return paths.has(path.replace(/\/$/, ''));
}
export async function serveAdmin(request, {platform, ip = '', client, environment = process.env} = {}) {
  const url = new URL(request.url);
  if (platform === 'vercel' && url.pathname === '/api/arcadia-admin') {
    const path = endpoints.get(url.searchParams.get('arcadia_endpoint'));
    if (!path) return new Response('Not found', {status:404});
    url.pathname = path;
  }
  url.searchParams.delete('arcadia_endpoint');
  if (!isAppPath(url.pathname)) return new Response('Not found', {status:404});

  const headers = new Headers(request.headers);
  headers.delete('oai-authenticated-user-id');
  headers.delete('arcadia-login-ip');
  if (isIP(ip)) headers.set('arcadia-login-ip', ip);

  const clean = new Request(url, new Request(request, {headers}));
  try {
    const options = !client && remoteOptions(environment);
    if (!client && options) {
      remote ??= connectDatabase(options);
      client = remote;
    }
    if (!client && url.pathname === '/api/site-content' && request.method === 'GET') {
      return Response.json({}, {headers:{'Cache-Control':'no-store'}});
    }
    return await routeAdmin(clean, {DB:client ? adaptDatabase(client) : null, ARCADIA_ADMIN_PASSWORD:environment.ARCADIA_ADMIN_PASSWORD}, config);
  } catch (error) {
    console.error('Arcadia database request failed:', error.code ?? error.name);
    if (url.pathname === '/api/site-content' && request.method === 'GET') {
      return Response.json({}, {headers:{'Cache-Control':'no-store'}});
    }
    return new Response('Admin paneli vaqtincha ishlamayapti. Ma’lumotlar bazasi sozlamalarini tekshiring.', {
      status:503, headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
    });
  }
}
