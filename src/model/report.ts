import { addDays, lastDays, shortDate, fromKey } from './dates';
import { average, between, byActivity, byPlace, byTime, one, type Bar } from './stats';
import type { Entry, Peg, Treatment } from './types';

export type Report = {
  from: string;
  to: string;
  sample: boolean;
  summary: { average: string; range: string; days: string } | null;
  weeks: { start: string; mean: number | null }[];
  intensity: string;
  peg: string | null;
  treatments: string[];
  logs: { count: number; places: Bar[]; times: Bar[]; activities: Bar[] } | null;
  sleepMood: string | null;
  managed: string | null;
  /** Private notes, or null when they are left out. */
  notes: { date: string; text: string }[] | null;
};

export const DISCLAIMER = "This is a personal record. It doesn't diagnose or treat, or show that one thing caused another.";

/** Full weeks ending yesterday, so a half-finished today doesn't skew it. */
export function buildReport(p: {
  entries: Entry[]; treatments: Treatment[]; peg: Peg[]; today: string; weeks: number; notes: boolean; sample: boolean;
}): Report {
  const to = addDays(p.today, -1);
  const days = lastDays(to, p.weeks * 7);
  const from = days[0]!;
  const all = between(p.entries, from, to);
  const daily = all.filter((e) => e.kind === 'day' && e.affected !== undefined);
  const logs = all.filter((e) => e.kind === 'log');
  const score = daily.map((e) => e.affected!);
  const rated = daily.flatMap((e) => (e.intensity === undefined ? [] : [e.intensity]));

  const weeks = Array.from({ length: p.weeks }, (_, w) => {
    const start = days[w * 7]!;
    const s = between(daily, start, addDays(start, 6)).map((e) => e.affected!);
    return { start, mean: s.length ? average(s) : null };
  });
  const share = (key: 'sleep' | 'mood', bad: string[]) => {
    const a = daily.filter((e) => e[key]);
    return [a.filter((e) => bad.includes(e[key]!)).length, a.length] as const;
  };
  const [badSleep, sleep] = share('sleep', ['Very badly', 'Badly']);
  const [lowMood, mood] = share('mood', ['Very low', 'Low']);
  const managed = new Map<string, number>();
  for (const m of daily.flatMap((e) => e.managed ?? [])) managed.set(m, (managed.get(m) ?? 0) + 1);
  const top = [...managed].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const peg = p.peg.filter((x) => x.day >= from && x.day <= to);

  return {
    from, to, sample: p.sample,
    summary: score.length
      ? { average: average(score).toFixed(1), range: `${Math.min(...score)} to ${Math.max(...score)}`, days: `${new Set(daily.map((e) => e.day)).size} of ${days.length}` }
      : null,
    weeks,
    intensity: rated.length
      ? `Average ${average(rated).toFixed(1)}, from ${Math.min(...rated)} to ${Math.max(...rated)}. Logged in ${rated.length} daily check-ins.`
      : 'Not logged in this period.',
    peg: peg.length ? `First week ${peg[0]!.score.toFixed(1)}, latest week ${peg.at(-1)!.score.toFixed(1)}.` : null,
    treatments: p.treatments.map((t) => `${t.name}, started ${shortDate(t.startDay)}`),
    logs: logs.length ? { count: logs.length, places: byPlace(logs).slice(0, 3), times: byTime(logs), activities: byActivity(logs) } : null,
    sleepMood: [
      sleep ? `Slept badly in ${badSleep} of ${sleep} entries that recorded sleep.` : '',
      mood ? `Low mood in ${lowMood} of ${mood} entries that recorded mood.` : '',
    ].filter(Boolean).join(' ') || null,
    managed: top.length ? top.map(([m, n]) => `${m} (${n})`).join(', ') : null,
    notes: p.notes
      ? all.filter((e) => e.note).sort((a, b) => a.occurredAt - b.occurredAt).map((e) => ({ date: shortDate(e.day), text: e.note! }))
      : null,
  };
}

export const period = (r: Report) => `${shortDate(r.from)} to ${shortDate(r.to)} ${fromKey(r.to).getFullYear()}`;
export const barNote = (b: Bar) => `${b.count} ${b.count === 1 ? 'time' : 'times'}${b.rated && b.rated < b.count ? `, ${b.rated} rated` : ''}`;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const bar = (label: string, note: string, v: number | null) =>
  `<div class="bar"><span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</span><span class="track"><i style="width:${(v ?? 0) * 10}%"></i></span><b>${one(v)}</b></div>`;
const section = (title: string, body: string) => `<section><h2>${title}</h2>${body}</section>`;
const bars = (list: Bar[]) => list.map((b) => bar(b.name, barNote(b), b.mean)).join('');

/** The printable A4 version. Every value the person typed is escaped. */
export function reportHtml(r: Report): string {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Pain diary summary</title><style>
@page{size:A4;margin:16mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:11pt/1.45 Roboto,"Segoe UI",Arial,sans-serif;color:#121716;margin:0}h1{font-size:22pt;font-weight:400;margin:0}h2{font-size:12pt;margin:0 0 4pt}p{margin:0 0 4pt}
section{margin-top:14pt;break-inside:avoid}.soft,small{color:#5c615f;font-size:9.5pt}small{display:block}.keys{display:flex;gap:16pt;margin-top:14pt}.keys div{flex:1}.keys b{display:block;font-size:19pt;font-weight:400}
.bar{display:grid;grid-template-columns:130pt 1fr 26pt;gap:8pt;align-items:center;margin:4pt 0}.track{background:#eee;border-radius:6pt}.track i{display:block;height:10pt;border-radius:6pt;background:#dd4f17}ul{margin:0;padding-left:16pt}
</style></head><body><h1>Pain diary summary</h1><p>${period(r)}</p><p class="soft">${r.sample ? 'Made-up data. ' : ''}Self-reported.</p>
${r.summary ? `<div class="keys"><div><b>${r.summary.average}</b>average for how much pain affected the day, 0 to 10</div><div><b>${r.summary.range}</b>lowest to highest day</div><div><b>${r.summary.days}</b>days logged</div></div>
${section('How much pain affected the day, weekly average', r.weeks.map((w) => bar(shortDate(w.start), '', w.mean)).join('') + '<p class="soft">Each date is the start of a week. A dash means nothing was logged.</p>')}` : '<section><p>No daily check-ins in this period.</p></section>'}
${section('Pain intensity', `<p>${r.intensity}</p>`)}
${r.peg ? section('Weekly function check (PEG score, 0 to 10, lower is better)', `<p>${r.peg}</p>`) : ''}
${r.treatments.length ? section('Treatments', `<ul>${r.treatments.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`) : ''}
${r.logs ? `${r.logs.places.length ? section('Where it hurt most often, average intensity', bars(r.logs.places)) : ''}${section('Average intensity by time of day', bars(r.logs.times))}${r.logs.activities.length ? section('Average intensity after activities', bars(r.logs.activities)) : ''}<p class="soft">From ${r.logs.count} logs made during the day. A dash means not rated.</p>` : ''}
${r.sleepMood ? section('Sleep and mood', `<p>${r.sleepMood}</p>`) : ''}
${r.managed ? section('Things managed most often', `<p>${esc(r.managed)}</p>`) : ''}
${r.notes ? section('Private notes', r.notes.map((n) => `<p><b>${n.date}:</b> ${esc(n.text)}</p>`).join('') || '<p>No notes in this period.</p>') : ''}
<section><p class="soft">${DISCLAIMER}</p></section></body></html>`;
}
