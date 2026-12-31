const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar day as YYYY-MM-DD. Never use toISOString for this: it shifts the day in Australia. */
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Noon on a day, which is safe to add and subtract days from across daylight saving changes. */
export function fromKey(key: string): Date {
  const [y = 1970, m = 1, d = 1] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
export function addDays(key: string, n: number): string {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}
/** `count` day keys ending on `last`, oldest first. */
export const lastDays = (last: string, count: number) =>
  Array.from({ length: count }, (_, i) => addDays(last, i - count + 1));

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const monthName = (d: Date) => MONTHS[d.getMonth()]!;
export const shortDate = (key: string) => {
  const d = fromKey(key);
  return `${d.getDate()} ${monthName(d).slice(0, 3)}`;
};
export const longDate = (key: string) => {
  const d = fromKey(key);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${monthName(d)}`;
};
export const clock = (ms: number) => {
  const d = new Date(ms);
  return `${d.getHours() % 12 || 12}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'am' : 'pm'}`;
};
export const hhmm = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
