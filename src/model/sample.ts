import { addDays, fromKey } from './dates';
import { QUESTIONS } from './questions';
import type { Entry, Peg, Treatment } from './types';

/** 90 days of made-up entries with realistic gaps. The same numbers as the web prototype. */
const GAPS = new Set([1, 5, 6, 12, 19, 20, 21, 30, 37, 44, 45, 53, 60, 66, 67, 75, 82, 88]);
const clamp = (n: number, hi = 10) => Math.max(1, Math.min(hi, Math.round(n)));

export function sampleEntries(today: string): Entry[] {
  const out: Entry[] = [];
  for (let n = 1; n <= 90; n++) {
    if (GAPS.has(n)) continue;
    const day = addDays(today, -n);
    const at = (h: number, m: number) => fromKey(day).setHours(h, m, 0, 0);
    const affected = clamp((n > 35 ? 6.4 : 4.3 + n * 0.05) + Math.sin(n * 2.3) * 1.5 + Math.sin(n * 0.7), 9);
    const stamp = (ms: number) => ({ day, occurredAt: ms, createdAt: ms, updatedAt: ms });

    const e: Entry = { id: `sample-day-${n}`, kind: 'day', ...stamp(at(19, 30)), affected };
    if (n % 3) e.intensity = clamp(affected + Math.cos(n * 1.7) * 1.2);
    if (n % 2) e.sleep = QUESTIONS.sleep.options![affected > 6 ? 1 : affected > 4 ? 2 : 3];
    if (n % 4 === 0) e.mood = QUESTIONS.mood.options![affected > 6 ? 1 : affected > 3 ? 2 : 3];
    if (n % 3 === 0) e.managed = [QUESTIONS.managed.options![n % 5]!];
    if (n % 2 === 0) {
      e.where = { 'Lower back': e.intensity ?? null };
      if (n % 4 === 0) e.where['Left hip'] = Math.max(1, affected - 2);
    }
    out.push(e);

    if (n % 3 === 1) continue;
    [[9, 5], [13, 20], [18, 40]].forEach(([h, m], j) => {
      if ((n + j) % 4 === 3) return;
      const after = j && (n + j) % 2 ? QUESTIONS.after.options![(Math.floor(n / 2) + j) % 4] : undefined;
      const extra = after === 'Housework' ? 2 : after === 'Desk work' ? 1 : 0;
      const intensity = clamp(affected + [0, -1, 1][j]! + extra);
      const where: Record<string, number> = after === 'Short walk' || n % 5 === 0 ? { 'Right knee': Math.max(1, affected - 1) } : { 'Lower back': intensity };
      out.push({ id: `sample-log-${n}-${j}`, kind: 'log', ...stamp(at(h!, m!)), intensity, where, ...(after ? { after } : {}) });
    });
  }
  return out;
}

export const sampleTreatments = (today: string): Treatment[] => [
  { name: 'Hydrotherapy, once a week', startDay: addDays(today, -70) },
  { name: 'Physio exercises, daily', startDay: addDays(today, -35) },
];
const PEG = [6.7, 6.3, 7, 6.7, 6.3, 6, 6.3, 5.7, 5.3, 5.7, 5, 4.7];
export const samplePeg = (today: string): Peg[] =>
  PEG.map((score, i) => ({ day: addDays(today, -7 * (PEG.length - i)), score }));
