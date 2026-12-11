const cookieName = '__Host-arcadia-admin';
const sessionSeconds = 8 * 60 * 60;
const loginWindow = 15 * 60;
const maxAttempts = 6;
const encoder = new TextEncoder();

const plainHeader = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow'
};
const htmlHeader = {
  ...plainHeader,
  'Content-Type': 'text/html; charset=utf-8',
  'Content-Security-Policy': "default-src 'none'; style-src 'self'; img-src 'self'; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  'Referrer-Policy': 'same-origin'
};
const fields = [
  ['homeLead', 'Bosh sahifa kirish matni', 360],
  ['startTitle', 'Boshlash bo‘limi sarlavhasi', 90],
  ['startDescription', 'Boshlash bo‘limi matni', 550]
];
const encode = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

function page(title, body, status = 200, editor = false) {
  return new Response(`<!doctype html>
<html lang="uz">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${encode(title)} · Arcadia Archive</title><link rel="stylesheet" href="/admin.css">${editor ? '<script src="/admin.js" defer></script>' : ''}</head>
<body class="${editor ? 'has-editor' : 'has-login'}"><header class="masthead"><a class="wordmark" href="/"><span class="archive-mark" aria-hidden="true"></span>Arcadia Archive</a><a class="site-link" href="/" target="_blank" rel="noopener">Saytni ochish</a></header><main>${body}</main></body>
</html>`, {status, headers: htmlHeader});
}

function redirect(path, extra = {}) {
  return new Response(null, {status: 303, headers: {...plainHeader, Location: path, ...extra}});
}

function loginPage(message = '', status = 200) {
  return page('Kirish', `<section class="login"><h1>Admin paneli</h1><p>Sayt matnlarini tahrirlash uchun parolni kiriting.</p>
    ${message ? `<p class="notice error" role="alert">${encode(message)}</p>` : ''}
    <form method="post" action="/admin/login">
      <label for="password">Parol</label><input id="password" type="password" name="password" required maxlength="256" autocomplete="current-password">
      <button type="submit">Kirish</button>
    </form></section>`, status);
}

function editorContext(config, params) {
  const section = params.get('section') === 'games' ? 'games' : 'home';
  const game = section === 'games' ? config.games.find(item => item.id === params.get('game')) ?? config.games[0] : null;
  return {section, game};
}

function editorPath({game}) {
  return game ? `/admin?section=games&game=${encodeURIComponent(game.id)}` : '/admin';
}

function dashboard(config, copy, context, {message = '', status = 200, draft = {}} = {}) {
  const {game} = context;
  const title = game ? 'O‘yinlar' : 'Bosh sahifa';
  const activeTitle = game ? game.short : 'Birinchi taassurot';
  const previewPath = game ? `/games/${encodeURIComponent(game.id)}.html#top` : '/#top';
  const homeValue = key => draft[key] ?? copy.data[key] ?? config.home[key];
  const gameValue = game && (draft[`game:${game.id}`] ?? copy.data.gameTaglines?.[game.id] ?? game.tagline);
  const input = (name, label, limit, value, rows = 3) => {
    const id = `field-${name.replace(':','-')}`;
    return `<div class="field"><label for="${encode(id)}">${encode(label)}</label>
      <textarea id="${encode(id)}" name="${encode(name)}" rows="${rows}" maxlength="${limit}" aria-describedby="${encode(id)}-count" required>${encode(value)}</textarea>
      <output class="field-count" id="${encode(id)}-count" for="${encode(id)}">${value.length} / ${limit}</output></div>`;
  };

  return page(title, `<div class="admin-layout">
    <aside class="admin-sidebar" aria-label="Boshqaruv menyusi">
      <div><p class="sidebar-title">Admin paneli</p><nav aria-label="Tahrirlash bo‘limlari">
        <a href="/admin"${!game ? ' aria-current="page"' : ''}>Bosh sahifa</a>
        <a href="/admin?section=games"${game ? ' aria-current="page"' : ''}>O‘yinlar</a>
      </nav></div>
      <form method="post" action="/admin/logout"><button class="quiet" type="submit">Chiqish</button></form>
    </aside>
    <section class="admin-workspace">
      <header class="workspace-head"><h1>${title}</h1><p>${game ? 'O‘yinni tanlang va sahifa boshidagi qisqa tanishtiruvni tahrirlang.' : 'Tashrifchi birinchi bo‘lib o‘qiydigan matnlar.'}</p></header>
      ${message ? `<p class="notice${status === 200 ? '' : ' error'}" role="${status === 200 ? 'status' : 'alert'}">${encode(message)}</p>` : ''}
      ${game ? `<form class="game-picker" method="get" action="/admin">
        <input type="hidden" name="section" value="games">
        <label for="game-picker">O‘yinni tanlash</label>
        <div><select id="game-picker" name="game">${config.games.map(item => `<option value="${encode(item.id)}"${item.id === game.id ? ' selected' : ''}>${encode(item.short)}</option>`).join('')}</select><button class="quiet" type="submit">Ochish</button></div>
      </form>` : ''}
      <div class="editor-layout">
        <form class="copy-editor" data-editor-form method="post" action="/admin/save" ${Object.keys(draft).length ? 'data-has-draft' : ''}>
          <input type="hidden" name="revision" value="${copy.revision}">
          <input type="hidden" name="section" value="${context.section}">
          ${game ? `<input type="hidden" name="game" value="${encode(game.id)}">` : ''}
          <fieldset><legend>${encode(activeTitle)}</legend>
            ${game ? input(`game:${game.id}`, 'Kirish matni', 320, gameValue, 6)
              : fields.map(([key, label, limit]) => input(key, label, limit, homeValue(key), key === 'startTitle' ? 2 : 4)).join('')}
          </fieldset>
          <div class="editor-actions"><span data-editor-status role="status"></span><button type="submit">Saqlash</button></div>
        </form>
        <aside class="preview" aria-labelledby="preview-title">
          <header><h2 id="preview-title">Ko‘rinish</h2><a href="${previewPath}" target="_blank" rel="noopener">Sahifani ochish</a></header>
          <figure class="preview-frame">
            <img src="${game ? `/assets/archive/${encode(game.art)}-0.webp` : '/assets/hero.webp'}" alt="" width="480" height="280">
            <figcaption><strong>${encode(game?.short ?? 'Life is Strange')}</strong>
              <p data-preview-field="${game ? `game:${encode(game.id)}` : 'homeLead'}">${encode(game ? gameValue : homeValue('homeLead'))}</p>
            </figcaption>
          </figure>
          ${!game ? `<div class="preview-start"><h3 data-preview-field="startTitle">${encode(homeValue('startTitle'))}</h3><p data-preview-field="startDescription">${encode(homeValue('startDescription'))}</p></div>` : ''}
        </aside>
      </div>
    </section>
  </div>`, status, true);
}

async function digest(value) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

async function passwordMatches(candidate, password) {
  const [left, right] = await Promise.all([digest(candidate), digest(password)]);
  let difference = 0;
  for (let index = 0; index < left.length; index++) difference |= left[index] ^ right[index];
  return difference === 0;
}

const toHex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
const seconds = () => Math.floor(Date.now() / 1000);
const sameOrigin = request => request.headers.get('Origin') === new URL(request.url).origin;
const accountId = () => 'arcadia-admin';

async function sessionHash(request) {
  const value = request.headers.get('Cookie')?.split(';').map(part => part.trim())
    .find(part => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value) ? toHex(await digest(value)) : '';
}

async function signedIn(request, db) {
  const hash = await sessionHash(request);
  if (!hash) return false;
  const session = await db.prepare('SELECT 1 AS active FROM arcadia_admin_session WHERE token_hash = ?1 AND account = ?2 AND expires_at > ?3')
    .bind(hash, accountId(request), seconds()).first();
  return session?.active === 1;
}

async function readCopy(db) {
  const row = await db.prepare('SELECT content, revision FROM arcadia_content WHERE id = 1').first();
  if (!row) throw new Error('Site content record missing');
  return {data: JSON.parse(row.content), revision: row.revision};
}

function fieldValue(form, name, limit) {
  const raw = form.get(name);
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  return value.length && value.length <= limit ? value : null;
}

async function requestForm(request, limit) {
  if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return null;
  if (Number(request.headers.get('Content-Length')) > limit || !request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let data = '';
  while (true) {
    const {done, value} = await reader.read();
    if (done) return new URLSearchParams(data + decoder.decode());
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    data += decoder.decode(value, {stream: true});
  }
}

async function login(request, env) {
  const form = await requestForm(request, 2048);
  const password = form?.get('password');
  if (typeof password !== 'string' || !password.length || password.length > 256) {
    return loginPage('Parolni kiriting.', 400);
  }
  const now = seconds();
  const account = accountId(request);
  const attemptKey = request.headers.get('arcadia-login-ip') || account;
  const attempt = await env.DB.prepare(`
    INSERT INTO arcadia_login_attempt (account, attempts, until) VALUES (?1, 1, ?2)
    ON CONFLICT (account) DO UPDATE SET
      attempts = CASE WHEN until <= ?3 THEN 1 ELSE MIN(attempts + 1, ?4) END,
      until = CASE WHEN until <= ?3 THEN ?2 ELSE until END
    RETURNING attempts
  `).bind(attemptKey, now + loginWindow, now, maxAttempts + 1).first();
  if (!attempt || attempt.attempts > maxAttempts) {
    return loginPage('Urinishlar chegarasiga yetdingiz. 15 daqiqadan keyin qayta urinib ko‘ring.', 429);
  }
  if (!await passwordMatches(password, env.ARCADIA_ADMIN_PASSWORD)) return loginPage('Parol xato.', 401);
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.batch([
    env.DB.prepare('DELETE FROM arcadia_admin_session WHERE expires_at <= ?1').bind(now),
    env.DB.prepare('INSERT INTO arcadia_admin_session (token_hash, account, expires_at) VALUES (?1, ?2, ?3)')
      .bind(toHex(await digest(token)), account, now + sessionSeconds),
    env.DB.prepare('DELETE FROM arcadia_login_attempt WHERE account = ?1').bind(attemptKey)
  ]);
  return redirect('/admin', {
    'Set-Cookie': `${cookieName}=${token}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${sessionSeconds}`
  });
}

async function saveContent(request, env, config) {
  const form = await requestForm(request, 42000);
  const context = editorContext(config, form ?? new URLSearchParams());
  const previous = await readCopy(env.DB);
  const revision = form?.get('revision');
  const legacyForm = form && !form.has('section');
  if (typeof revision !== 'string' || !/^\d{1,12}$/.test(revision) ||
      (form.has('section') && !['home', 'games'].includes(form.get('section'))) ||
      (context.game && form.get('game') !== context.game.id)) {
    return dashboard(config, previous, context, {message: 'Tahrir shaklini qayta oching.', status: 400});
  }
  const homeFields = !context.game || legacyForm ? fields : [];
  const selectedGames = legacyForm ? config.games : context.game ? [context.game] : [];
  const home = homeFields.map(([key,,limit]) => [key, fieldValue(form, key, limit)]);
  const games = selectedGames.map(game => [game.id, fieldValue(form, `game:${game.id}`, 320)]);
  if ([...home, ...games].some(([, value]) => value == null)) {
    const draft = Object.fromEntries([...homeFields.map(([key]) => key), ...selectedGames.map(game => `game:${game.id}`)]
      .map(key => [key, form.get(key) ?? '']));
    return dashboard(config, previous, context, {message: 'Matn uzunligi maydonda ko‘rsatilgan chegarada bo‘lishi kerak.', status: 400, draft});
  }
  const data = {...previous.data, ...Object.fromEntries(home),
    gameTaglines: {...previous.data.gameTaglines, ...Object.fromEntries(games)}};
  const updated = await env.DB.prepare(`
    UPDATE arcadia_content SET content = ?1, revision = revision + 1
    WHERE id = 1 AND revision = ?2 RETURNING revision
  `).bind(JSON.stringify(data), Number(revision)).first();
  if (!updated) {
    return dashboard(config, await readCopy(env.DB), context, {message: 'Matnlar boshqa oynada yangilangan. So‘nggi holatni ko‘rib, qayta tahrirlang.', status: 409});
  }
  const savedUrl = new URL(editorPath(context), request.url);
  savedUrl.searchParams.set('saved', '1');
  return redirect(savedUrl.pathname + savedUrl.search);
}

export async function routeAdmin(request, env, config) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, '');
  if (path === '/api/site-content' && request.method === 'GET') {
    return Response.json((await readCopy(env.DB)).data, {headers: plainHeader});
  }
  if (!env.DB || !env.ARCADIA_ADMIN_PASSWORD) {
    return page('Panel vaqtincha ishga tayyor emas', '<h1>Panel vaqtincha ishga tayyor emas</h1>', 503);
  }
  if (request.method === 'GET' && path === '/admin') {
    if (!await signedIn(request, env.DB)) return loginPage();
    return dashboard(config, await readCopy(env.DB), editorContext(config, url.searchParams), {message: url.searchParams.has('saved') ? 'O‘zgarishlar saqlandi.' : ''});
  }
  if (request.method !== 'POST') return new Response('Not found', {status: 404, headers: plainHeader});
  if (!sameOrigin(request)) return new Response('Forbidden', {status: 403, headers: plainHeader});
  if (path === '/admin/login') return login(request, env);
  if (path === '/admin/logout') {
    const hash = await sessionHash(request);
    if (hash) await env.DB.prepare('DELETE FROM arcadia_admin_session WHERE token_hash = ?1 AND account = ?2').bind(hash, accountId(request)).run();
    return redirect('/admin', {'Set-Cookie': `${cookieName}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`});
  }
  if (path === '/admin/save') {
    if (!await signedIn(request, env.DB)) return redirect('/admin');
    return saveContent(request, env, config);
  }
  return new Response('Not found', {status: 404, headers: plainHeader});
}
