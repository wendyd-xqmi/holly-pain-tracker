import * as Crypto from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { dayKey, fromKey } from '../model/dates';
import { sampleEntries, samplePeg, sampleTreatments } from '../model/sample';
import { DEFAULT_SETTINGS, type Details, type Entry, type Peg, type Settings, type Treatment } from '../model/types';
import type { Storage } from '../storage/diary';
import { openStorage } from '../storage/open';
import { timing } from './timing';

export type Message = { text: string; ok: boolean; undo: boolean };
type Patch = Partial<Details & Pick<Entry, 'affected' | 'occurredAt'>>;

type Diary = {
  storage: Storage['kind'];
  today: string;
  entries: Entry[];
  settings: Settings;
  treatments: Treatment[];
  peg: Peg[];
  message: Message | null;
  clearMessage(): void;
  checkIn(day: string): Entry | undefined;
  logs(day: string): Entry[];
  /** Each of these resolves only once the change is stored. They resolve to false or null if it failed. */
  addCheckIn(day: string, affected: number): Promise<Entry | null>;
  addLog(day: string, intensity: number, after?: string): Promise<Entry | null>;
  update(id: string, patch: Patch, text?: string): Promise<boolean>;
  remove(id: string): Promise<boolean>;
  undo(): Promise<boolean>;
  saveSettings(patch: Partial<Settings>): Promise<boolean>;
  loadSample(): Promise<boolean>;
  wipe(): Promise<boolean>;
};
const Context = createContext<Diary | null>(null);
export function useDiary(): Diary {
  const d = useContext(Context);
  if (!d) throw new Error('useDiary needs a DiaryProvider');
  return d;
}

const byDay = (a: Entry, b: Entry) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.occurredAt - b.occurredAt);

export type OpenState = { status: 'opening' } | { status: 'failed'; reason: string } | { status: 'open' };

export function DiaryProvider({ children }: { children: (s: OpenState, retry: () => void) => ReactNode }) {
  const [storage, setStorage] = useState<Storage | null>(null);
  const [open, setOpen] = useState<OpenState>({ status: 'opening' });
  const [entries, setEntries] = useState<Entry[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [message, setMessage] = useState<Message | null>(null);
  const [today, setToday] = useState(() => dayKey(new Date()));
  const last = useRef<{ id: string; before: Entry | null } | null>(null);
  const busy = useRef(false);

  const start = useCallback(async () => {
    setOpen({ status: 'opening' });
    try {
      const s = await openStorage();
      let data = await s.load();
      if (s.kind === 'demo') {
        await s.put(sampleEntries(dayKey(new Date())));
        await s.saveSettings({ ...DEFAULT_SETTINGS, sample: true });
        data = await s.load();
      }
      setEntries([...data.entries].sort(byDay));
      setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      setStorage(s);
      setOpen({ status: 'open' });
    } catch (e) {
      setOpen({ status: 'failed', reason: e instanceof Error ? e.message : String(e) });
    }
  }, []);
  useEffect(() => void start(), [start]);

  // Moves on to the new day if the app is left open past midnight.
  useEffect(() => {
    const check = () => setToday(dayKey(new Date()));
    const timer = setInterval(check, 30_000);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    return () => { clearInterval(timer); sub.remove(); };
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 12_000);
    return () => clearTimeout(timer);
  }, [message]);

  /** Runs one change at a time, so a double tap can't save twice, and reports any failure. */
  const attempt = useCallback(async (work: (s: Storage) => Promise<void>): Promise<boolean> => {
    if (!storage || busy.current) return false;
    busy.current = true;
    try {
      await work(storage);
      return true;
    } catch {
      setMessage({ text: "That didn't save. Your earlier entries are safe. Try again.", ok: false, undo: false });
      return false;
    } finally {
      busy.current = false;
    }
  }, [storage]);

  const value = useMemo<Diary | null>(() => {
    if (!storage) return null;
    const saved = storage.kind === 'encrypted' ? 'Saved on this phone' : 'Saved for this session';
    const show = (list: Entry[]) => setEntries([...list].sort(byDay));

    const write = (before: Entry | null, after: Entry, text: string) =>
      attempt(async (s) => {
        await s.put([after]);
        last.current = { id: after.id, before };
        show([...entries.filter((e) => e.id !== after.id), after]);
        setMessage({ text, ok: true, undo: true });
      });
    const create = async (kind: Entry['kind'], day: string, answers: Partial<Entry>) => {
      const now = Date.now();
      const at = new Date(now);
      // Something filled in for an earlier day is given that day's date; createdAt still shows when it was written.
      const occurredAt = day === dayKey(at) ? now : kind === 'day' ? +fromKey(day) : fromKey(day).setHours(at.getHours(), at.getMinutes(), 0, 0);
      const e: Entry = { id: Crypto.randomUUID(), kind, day, occurredAt, createdAt: now, updatedAt: now, ...answers };
      if (!(await write(null, e, saved))) return null;
      timing.finish(kind === 'day' ? 'Check-in' : 'Pain log');
      return e;
    };
    const checkIn = (day: string) => entries.find((e) => e.kind === 'day' && e.day === day);

    return {
      storage: storage.kind, today, entries, settings, message,
      treatments: settings.sample ? sampleTreatments(today) : [],
      peg: settings.sample ? samplePeg(today) : [],
      clearMessage: () => setMessage(null),
      checkIn,
      logs: (day) => entries.filter((e) => e.kind === 'log' && e.day === day),
      addCheckIn: async (day, affected) => (checkIn(day) ? null : create('day', day, { affected })),
      addLog: (day, intensity, after) => create('log', day, { intensity, ...(after ? { after } : {}) }),
      async update(id, patch, text = saved) {
        const before = entries.find((e) => e.id === id);
        if (!before) return false;
        const after = { ...before, ...patch, updatedAt: Date.now() };
        for (const k of Object.keys(patch) as (keyof Patch)[]) if (patch[k] === undefined) delete after[k];
        return write(before, after, text);
      },
      async remove(id) {
        const before = entries.find((e) => e.id === id);
        if (!before) return false;
        return attempt(async (s) => {
          await s.remove(id);
          last.current = { id, before };
          show(entries.filter((e) => e.id !== id));
          setMessage({ text: 'Deleted', ok: true, undo: true });
        });
      },
      async undo() {
        const step = last.current;
        if (!step) return false;
        return attempt(async (s) => {
          if (step.before) await s.put([step.before]);
          else await s.remove(step.id);
          last.current = null;
          show([...entries.filter((e) => e.id !== step.id), ...(step.before ? [step.before] : [])]);
          setMessage({ text: 'Undone', ok: true, undo: false });
        });
      },
      saveSettings: (patch) =>
        attempt(async (s) => {
          const next = { ...settings, ...patch };
          await s.saveSettings(next);
          setSettings(next);
        }),
      loadSample: () =>
        attempt(async (s) => {
          if (entries.length) return;
          const list = sampleEntries(today);
          await s.put(list);
          await s.saveSettings({ ...settings, sample: true });
          last.current = null;
          show(list);
          setSettings({ ...settings, sample: true });
          setMessage({ text: 'Made-up entries added', ok: true, undo: false });
        }),
      wipe: () =>
        attempt(async (s) => {
          await s.wipe();
          last.current = null;
          setEntries([]);
          setSettings(DEFAULT_SETTINGS);
          setMessage({ text: 'Everything has been deleted', ok: true, undo: false });
        }),
    };
  }, [storage, entries, settings, message, today, attempt]);

  return <Context.Provider value={value}>{children(open, start)}</Context.Provider>;
}
