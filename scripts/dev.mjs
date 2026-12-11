import '../build.mjs';
import {createServer, STATUS_CODES} from 'node:http';
import {createReadStream} from 'node:fs';
import {mkdir, stat} from 'node:fs/promises';
import {isAbsolute, relative, resolve, sep} from 'node:path';
import {Readable} from 'node:stream';
import {createClient} from '@libsql/client';
import {initDatabase, remoteOptions} from '../worker/database.mjs';
import {isAppPath, serveAdmin} from '../worker/portable.mjs';

const port = 4173;
const base = `http://localhost:${port}`;
const root = resolve('dist');
const types = {
  html:'text/html; charset=utf-8', css:'text/css; charset=utf-8', js:'text/javascript; charset=utf-8',
  json:'application/json; charset=utf-8', webp:'image/webp', mp4:'video/mp4', woff2:'font/woff2', txt:'text/plain; charset=utf-8'
};

let client;
if (process.env.ARCADIA_ADMIN_PASSWORD && !remoteOptions(process.env)) {
  await mkdir('.data', {recursive:true});
  client = createClient({url:'file:.data/arcadia.db'});
  await initDatabase(client);
}

async function serveStatic(url, req, out) {
  const decoded = decodeURIComponent(url.pathname);
  const pathname = decoded.endsWith('/') ? `${decoded}index.html` : decoded;
  let target = resolve(root, `.${pathname}`);
  const relativeTarget = relative(root, target);
  if (isAbsolute(relativeTarget) || relativeTarget === '..' || relativeTarget.startsWith(`..${sep}`)) {
    out.writeHead(404).end('Not found');
    return;
  }
  const info = await stat(target).catch(() => null);
  if (!info?.isFile()) {
    if (!pathname.includes('.')) target += '.html';
  }
  const file = await stat(target).catch(() => null);
  if (!file?.isFile()) { out.writeHead(404).end('Not found'); return; }
  const media = types[target.split('.').at(-1)] || 'application/octet-stream';
  const headers = {'Content-Type':media,'Accept-Ranges':'bytes'};
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  const start = range ? Number(range[1]) : 0;
  const end = range && range[2] ? Math.min(Number(range[2]),file.size-1) : file.size-1;
  if (start >= file.size || end < start) { out.writeHead(416,{'Content-Range':`bytes */${file.size}`}).end();return; }
  headers['Content-Length'] = end-start+1;
  if (range) headers['Content-Range'] = `bytes ${start}-${end}/${file.size}`;
  out.writeHead(range?206:200,headers);
  if (req.method === 'HEAD') out.end();
  else createReadStream(target,{start,end}).pipe(out);
}

createServer(async (req,out) => {
  try {
    const url=new URL(req.url,base);
    if (!isAppPath(url.pathname)) {
      await serveStatic(url,req,out);
      return;
    }
    const options={method:req.method,headers:req.headers};
    if (req.method !== 'GET' && req.method !== 'HEAD') Object.assign(options,{body:Readable.toWeb(req),duplex:'half'});
    const reply=await serveAdmin(new Request(url,options),{client,ip:req.socket.remoteAddress});
    out.writeHead(reply.status,STATUS_CODES[reply.status],Object.fromEntries(reply.headers));
    if (reply.body) Readable.fromWeb(reply.body).pipe(out);
    else out.end();
  } catch (error) {
    if (!out.headersSent) out.writeHead(500,{'Content-Type':'text/plain; charset=utf-8'});
    out.end('Mahalliy serverda xatolik yuz berdi.');
    console.error(error.code ?? error.name);
  }
}).listen(port,'localhost',()=>console.log(`Arcadia Archive: ${base}`));
