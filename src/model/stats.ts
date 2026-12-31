import type { Entry } from './types';

export const average = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
export const one = (n: number | null) => (n === null ? '–' : n.toFixed(1));

/** `count` includes unrated records; `mean` uses only the rated ones and is null when there are none. */
export type Bar = { name: string; count: number; rated: number; mean: number | null };

function group(entries: Entry[], pick: (e: Entry) => [string, number | null | undefined][]): Bar[] {
  const groups = new Map<string, (number | null | undefined)[]>();
  for (const e of entries) for (const [name, v] of pick(e)) groups.set(name, [...(groups.get(name) ?? []), v]);
  return [...groups]
    .map(([name, all]) => {
      const rated = all.filter((v): v is number => typeof v === 'number');
      return { name, count: all.length, rated: rated.length, mean: rated.length ? average(rated) : null };
    })
    .sort((a, b) => b.count - a.count);
}

export const DAY_PARTS = ['Morning', 'Middle of the day', 'Evening and night'] as const;
export const dayPart = (ms: number) => {
  const h = new Date(ms).getHours();
  return DAY_PARTS[h >= 4 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : 2];
};
export const byTime = (logs: Entry[]) =>
  group(logs, (e) => [[dayPart(e.occurredAt), e.intensity]]).sort(
    (a, b) => DAY_PARTS.indexOf(a.name as never) - DAY_PARTS.indexOf(b.name as never),
  );
export const byActivity = (logs: Entry[]) => group(logs, (e) => (e.after ? [[e.after, e.intensity]] : [])).slice(0, 5);
export const byPlace = (logs: Entry[]) => group(logs, (e) => Object.entries(e.where ?? {})).slice(0, 5);

export const between = (entries: Entry[], from: string, to: string) => entries.filter((e) => e.day >= from && e.day <= to);
