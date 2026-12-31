import type { Entry, Settings } from '../model/types';

/** The few database calls the diary needs, so the same code runs on the phone and in tests. */
export interface Driver {
  exec(sql: string): Promise<void>;
  run(sql: string, ...params: (string | number | null)[]): Promise<void>;
  all<T>(sql: string, ...params: (string | number | null)[]): Promise<T[]>;
  /** Runs the work as one unit: all of it is saved, or none of it. */
  transaction(work: () => Promise<void>): Promise<void>;
}

export interface Storage {
  /** "encrypted" is saved on this phone. "demo" is kept in memory and lost on closing. */
  kind: 'encrypted' | 'demo';
  load(): Promise<{ entries: Entry[]; settings: Partial<Settings> }>;
  /** Adds or replaces entries. */
  put(entries: Entry[]): Promise<void>;
  remove(id: string): Promise<void>;
  saveSettings(s: Settings): Promise<void>;
  /** Permanently deletes every entry, the change log and the settings. */
  wipe(): Promise<void>;
}

const VERSION = 1;
type Row = { id: string; data: string; deleted_at: number | null };

/**
 * Every addition, edit and deletion is written to `changes` in the same transaction as the entry.
 * That gives edit history now, and is what phone-to-phone sync will send later.
 * Deleted entries stay marked, so a later sync can't bring them back.
 */
export async function openDiary(db: Driver, now: () => number = Date.now): Promise<Storage> {
  const version = (await db.all<{ user_version: number }>('PRAGMA user_version'))[0]?.user_version ?? 0;
  if (version > VERSION) throw new Error('This diary was made by a newer version of the app.');
  if (version < 1) {
    await db.transaction(async () => {
      await db.exec(`
        CREATE TABLE entries (id TEXT PRIMARY KEY NOT NULL, kind TEXT NOT NULL, day TEXT NOT NULL,
          created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER, data TEXT NOT NULL);
        CREATE INDEX entries_day ON entries (day);
        CREATE TABLE changes (seq INTEGER PRIMARY KEY AUTOINCREMENT, entry_id TEXT NOT NULL,
          op TEXT NOT NULL CHECK (op IN ('add', 'edit', 'delete', 'restore')), at INTEGER NOT NULL, data TEXT);
        CREATE TABLE settings (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL);
        PRAGMA user_version = 1;`);
    });
  }
  const find = async (id: string) => (await db.all<Row>('SELECT id, data, deleted_at FROM entries WHERE id = ?', id))[0];
  const log = (id: string, op: string, data: string | null) =>
    db.run('INSERT INTO changes (entry_id, op, at, data) VALUES (?, ?, ?, ?)', id, op, now(), data);

  return {
    kind: 'encrypted',
    async load() {
      const rows = await db.all<Row>('SELECT id, data, deleted_at FROM entries WHERE deleted_at IS NULL ORDER BY day, created_at');
      const s = await db.all<{ data: string }>('SELECT data FROM settings WHERE id = 1');
      return { entries: rows.map((r) => JSON.parse(r.data) as Entry), settings: s[0] ? JSON.parse(s[0].data) : {} };
    },
    put: (entries) =>
      db.transaction(async () => {
        for (const e of entries) {
          const old = await find(e.id);
          const data = JSON.stringify(e);
          await db.run(
            `INSERT INTO entries (id, kind, day, created_at, updated_at, deleted_at, data) VALUES (?, ?, ?, ?, ?, NULL, ?)
             ON CONFLICT (id) DO UPDATE SET day = excluded.day, updated_at = excluded.updated_at, deleted_at = NULL, data = excluded.data`,
            e.id, e.kind, e.day, e.createdAt, e.updatedAt, data,
          );
          await log(e.id, !old ? 'add' : old.deleted_at !== null ? 'restore' : 'edit', data);
        }
      }),
    remove: (id) =>
      db.transaction(async () => {
        await db.run('UPDATE entries SET deleted_at = ? WHERE id = ?', now(), id);
        await log(id, 'delete', null);
      }),
    saveSettings: (s) =>
      db.run('INSERT INTO settings (id, data) VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data', JSON.stringify(s)),
    async wipe() {
      await db.transaction(() => db.exec('DELETE FROM entries; DELETE FROM changes; DELETE FROM settings;'));
      await db.exec('VACUUM');
    },
  };
}
