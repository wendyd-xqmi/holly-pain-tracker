import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as SQLite from 'expo-sqlite';
import { openDiary, type Storage } from './diary';
import { memoryStorage } from './memory';

const DB = 'diary.db';
const KEY = 'diary-key';

/** A random 256-bit key, kept by the Android Keystore. Without it the diary can't be read. */
async function getKey(): Promise<string> {
  const saved = await SecureStore.getItemAsync(KEY);
  if (saved) return saved;
  const key = [...(await Crypto.getRandomBytesAsync(32))].map((b) => b.toString(16).padStart(2, '0')).join('');
  await SecureStore.setItemAsync(KEY, key);
  return key;
}

/**
 * Opens the encrypted diary, or throws. It must never fall back to a plain file:
 * if SQLCipher is missing from a build, SQLite ignores the key and saves unencrypted with no error.
 */
export async function openStorage(): Promise<Storage> {
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return memoryStorage();

  const key = await getKey();
  if (!/^[0-9a-f]{64}$/.test(key)) throw new Error('The diary key is damaged.');
  const db = await SQLite.openDatabaseAsync(DB);
  try {
    await db.execAsync(`PRAGMA key = "x'${key}'"`);
    const cipher = await db.getFirstAsync<{ cipher_version?: string }>('PRAGMA cipher_version');
    if (!cipher?.cipher_version) throw new Error('Encryption is missing from this build.');
    // The first real read. It fails here if the key doesn't match the file.
    await db.getFirstAsync('SELECT count(*) FROM sqlite_master');
    await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA secure_delete = ON;');
    return await openDiary({
      exec: (sql) => db.execAsync(sql),
      run: async (sql, ...p) => void (await db.runAsync(sql, p)),
      all: (sql, ...p) => db.getAllAsync(sql, p),
      transaction: (work) => db.withTransactionAsync(work),
    });
  } catch (e) {
    await db.closeAsync().catch(() => {});
    throw e;
  }
}
