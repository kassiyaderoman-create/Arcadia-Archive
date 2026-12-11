import {createClient} from '@libsql/client/web';
import {readFile} from 'node:fs/promises';

const schemaPath = new URL('../drizzle/0000_admin.sql', import.meta.url);

export function remoteOptions(env) {
  if (!env.TURSO_DATABASE_URL && !env.TURSO_AUTH_TOKEN) return null;
  if (!env.TURSO_DATABASE_URL || !env.TURSO_AUTH_TOKEN) {
    throw new Error('Turso URL and token must be set together.');
  }
  const url = new URL(env.TURSO_DATABASE_URL);
  if (!['libsql:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Turso database URL must use libsql:// or https://.');
  }
  return {url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN};
}

export const connectDatabase = options => createClient(options);

export async function initDatabase(client) {
  const sql = await readFile(schemaPath, 'utf8');
  const statements = sql.split('--> statement-breakpoint').map(text => text.trim()).filter(Boolean);
  await client.batch(statements, 'write');
}

export function adaptDatabase(client) {
  function makeStatement(sql, values = []) {
    const statement = {
      sql: sql.replace(/\?(\d+)/g, ':arcadia_p$1'),
      args: Object.fromEntries(values.map((value, index) => [`arcadia_p${index+1}`, value]))
    };
    return {
      statement,
      bind: (...args) => makeStatement(sql, args),
      async first() { return (await client.execute(statement)).rows[0] ?? null; },
      async run() { return client.execute(statement); }
    };
  }
  return {
    prepare: makeStatement,
    batch: queries => client.batch(queries.map(query => query.statement), 'write')
  };
}
