import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import type { Entry } from '../src/model/types';
import { DEFAULT_SETTINGS } from '../src/model/types';
import { openDiary, type Driver } from '../src/storage/diary';

function driver(db: DatabaseSync): Driver {
  return {
    exec: async (sql) => db.exec(sql),
    run: async (sql, ...p) => void db.prepare(sql).run(...p),
    all: async <T>(sql: string, ...p: (string | number | null)[]) => db.prepare(sql).all(...p) as T[],
    async transaction(work) {
      db.exec('BEGIN');
      try { await work(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  };
}
const entry = (id: string, affected: number): Entry =>
  ({ id, kind: 'day', day: '2026-12-30', occurredAt: 1, createdAt: 1, updatedAt: 1, affected });
const ops = (db: DatabaseSync) => db.prepare('SELECT op FROM changes ORDER BY seq').all().map((r) => r.op);

test('entries and settings survive closing and reopening', async () => {
  const db = new DatabaseSync(':memory:');
  const a = await openDiary(driver(db));
  await a.put([{ ...entry('a', 6), where: { 'Left knee': null }, note: "it's sore" }]);
  await a.saveSettings({ ...DEFAULT_SETTINGS, paused: true });
  const b = await (await openDiary(driver(db))).load();
  assert.deepEqual(b.entries, [{ ...entry('a', 6), where: { 'Left knee': null }, note: "it's sore" }]);
  assert.equal(b.settings.paused, true);
});

test('every add, edit, delete and restore is logged', async () => {
  const db = new DatabaseSync(':memory:');
  const s = await openDiary(driver(db));
  await s.put([entry('a', 6)]);
  await s.put([entry('a', 7)]);
  await s.remove('a');
  assert.equal((await s.load()).entries.length, 0);
  await s.put([entry('a', 7)]);
  assert.equal((await s.load()).entries[0]!.affected, 7);
  assert.deepEqual(ops(db), ['add', 'edit', 'delete', 'restore']);
});

test('a failed save leaves nothing half-written', async () => {
  const db = new DatabaseSync(':memory:');
  const s = await openDiary(driver(db));
  await assert.rejects(s.put([entry('a', 6), { ...entry('b', 6), day: null as never }]));
  assert.equal((await s.load()).entries.length, 0);
  assert.deepEqual(ops(db), []);
});

test('deleting everything also clears the change log', async () => {
  const db = new DatabaseSync(':memory:');
  const s = await openDiary(driver(db));
  await s.put([entry('a', 6)]);
  await s.wipe();
  assert.deepEqual([(await s.load()).entries, ops(db)], [[], []]);
});

test('a diary from a newer app version is refused, not overwritten', async () => {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA user_version = 99');
  await assert.rejects(openDiary(driver(db)), /newer version/);
});
