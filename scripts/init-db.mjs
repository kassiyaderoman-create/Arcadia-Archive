import {connectDatabase, initDatabase, remoteOptions} from '../worker/database.mjs';

const options = remoteOptions(process.env);
if (!options) {
  console.error('Avval .env fayliga TURSO_DATABASE_URL va TURSO_AUTH_TOKEN qiymatlarini kiriting.');
  process.exitCode = 1;
} else {
  const client = connectDatabase(options);
  try {
    await initDatabase(client);
    console.log('Arcadia ma’lumotlar bazasi tayyor.');
  } catch (error) {
    console.error('Bazani sozlashda xato:', error.code ?? error.name);
    process.exitCode = 1;
  } finally {
    client.close();
  }
}
