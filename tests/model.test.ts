import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALL_PLACES, shapes, sideFor } from '../src/model/body';
import { addDays, dayKey, lastDays } from '../src/model/dates';
import { buildReport, reportHtml } from '../src/model/report';
import { sampleEntries, samplePeg, sampleTreatments } from '../src/model/sample';
import { byPlace, byTime } from '../src/model/stats';
import type { Entry } from '../src/model/types';

const day = (d: string, affected: number, more: Partial<Entry> = {}): Entry =>
  ({ id: d, kind: 'day', day: d, occurredAt: 0, createdAt: 0, updatedAt: 0, affected, ...more });
const log = (h: number, more: Partial<Entry>): Entry =>
  ({ id: `l${h}`, kind: 'log', day: '2026-12-30', occurredAt: +new Date(2026, 11, 30, h), createdAt: 0, updatedAt: 0, intensity: 5, ...more });
const base = { treatments: [], peg: [], today: '2026-12-31', weeks: 4, notes: false, sample: false };

test('days stay correct across year ends and daylight saving', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-10-03', 1), '2026-10-04');
  assert.equal(addDays('2026-10-04', 1), '2026-10-05');
  assert.equal(new Set(lastDays('2026-12-31', 365)).size, 365);
  assert.equal(dayKey(new Date(2026, 0, 5, 0, 1)), '2026-01-05');
});

test("left and right are the person's own", () => {
  const x = (side: 'front' | 'back', n: string) => shapes(side).find((s) => s.name === n)!.x;
  assert.ok(x('front', 'Right knee') < x('front', 'Left knee'));
  assert.ok(x('back', 'Left knee') < x('back', 'Right knee'));
  assert.equal(sideFor(['Lower back']), 'back');
  assert.equal(sideFor(['Left knee']), 'front');
  assert.equal(new Set(ALL_PLACES).size, ALL_PLACES.length);
});

test('unrated places are counted but never averaged as zero', () => {
  const [b] = byPlace([log(9, { where: { 'Left knee': 6 } }), log(10, { where: { 'Left knee': null } })]);
  assert.deepEqual(b, { name: 'Left knee', count: 2, rated: 1, mean: 6 });
});

test('logs after midnight count as evening and night', () => {
  assert.deepEqual(byTime([log(1, {}), log(9, {}), log(13, {})]).map((b) => b.name), ['Morning', 'Middle of the day', 'Evening and night']);
});

test('missing days are gaps, and today is left out of the report', () => {
  const r = buildReport({ ...base, entries: [day('2026-12-30', 4), day('2026-12-29', 6), day('2026-12-31', 10)] });
  assert.deepEqual(r.summary, { average: '5.0', range: '4 to 6', days: '2 of 28' });
  assert.equal(r.weeks[0]!.mean, null);
});

test('daily scores and pain logs are kept apart', () => {
  const r = buildReport({ ...base, entries: [day('2026-12-30', 2), log(9, { intensity: 10 })] });
  assert.equal(r.summary!.average, '2.0');
  assert.equal(r.logs!.count, 1);
});

test('private notes are left out unless asked for, and typed text is escaped', () => {
  const entries = [day('2026-12-30', 2, { note: '<img src=x>', managed: ['<b>x</b>'] })];
  assert.ok(!reportHtml(buildReport({ ...base, entries })).includes('img src'));
  const html = reportHtml(buildReport({ ...base, entries, notes: true }));
  assert.ok(html.includes('&#60;img src=x&#62;') && !html.includes('<img') && !html.includes('<b>x</b>'));
});

test('an empty diary still makes a report', () => {
  assert.match(reportHtml(buildReport({ ...base, entries: [] })), /No daily check-ins/);
});

test('the sample diary is valid and stays in the past', () => {
  const t = '2026-12-31';
  const s = sampleEntries(t);
  assert.equal(new Set(s.map((e) => e.id)).size, s.length);
  assert.ok(s.every((e) => e.day < t && dayKey(new Date(e.occurredAt)) === e.day));
  for (const e of s) for (const n of [e.affected, e.intensity, ...Object.values(e.where ?? {})]) assert.ok(n == null || (n >= 0 && n <= 10));
  const r = buildReport({ ...base, entries: s, treatments: sampleTreatments(t), peg: samplePeg(t), weeks: 12, sample: true });
  assert.match(r.peg!, /First week 6\.7, latest week 4\.7/);
});
