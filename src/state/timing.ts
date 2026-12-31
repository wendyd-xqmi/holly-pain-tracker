import { useSyncExternalStore } from 'react';

/** Times one entry from "Start" to its first save, for the PRD's 30-second test. Kept in memory only. */
export type Run = { kind: 'Check-in' | 'Pain log'; seconds: number; taps: number };
let started: { at: number; taps: number } | null = null;
let runs: Run[] = [];
const listeners = new Set<() => void>();

export const timing = {
  start: () => { started = { at: Date.now(), taps: 0 }; },
  tap: () => { if (started) started.taps++; },
  finish(kind: Run['kind']) {
    if (!started) return;
    runs = [...runs, { kind, seconds: (Date.now() - started.at) / 1000, taps: started.taps }];
    started = null;
    listeners.forEach((l) => l());
  },
};
export const useRuns = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => void listeners.delete(l); }, () => runs, () => runs);
