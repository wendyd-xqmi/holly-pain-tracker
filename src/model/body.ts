export type Side = 'front' | 'back';
/** name, x, y, width, height and corner radius, on a 200 x 392 figure. */
export type Shape = { name: string; x: number; y: number; w: number; h: number; r: number };
type Row = [string, number, number, number, number, number];

const HEAD: Row[] = [['Head', 84, 4, 32, 44, 16], ['Neck', 89, 50, 22, 18, 6]];
const MIDDLE: Record<Side, Row[]> = {
  front: [...HEAD, ['Chest', 70, 70, 60, 56, 12], ['Stomach', 72, 128, 56, 46, 10]],
  back: [...HEAD, ['Upper back', 70, 70, 60, 56, 12], ['Lower back', 72, 128, 56, 46, 10]],
};
/** Drawn on the left of the picture, then mirrored. The last value is the name on the back. */
const PAIRS: [...Row, string?][] = [
  ['shoulder', 44, 70, 24, 28, 11], ['upper arm', 40, 100, 23, 42, 10], ['elbow', 36, 144, 23, 22, 9],
  ['forearm', 32, 168, 22, 40, 9], ['hand', 27, 210, 25, 28, 9], ['hip', 71, 176, 28, 30, 8],
  ['front of thigh', 72, 208, 26, 56, 9, 'back of thigh'], ['knee', 73, 266, 24, 24, 9],
  ['shin', 74, 292, 22, 58, 9, 'calf'], ['foot', 67, 352, 29, 22, 9],
];
const shape = ([name, x, y, w, h, r]: Row): Shape => ({ name, x, y, w, h, r });

/** Left and right are the person's own. On the front view, their right is on the left of the picture. */
export function shapes(side: Side): Shape[] {
  const [near, far] = side === 'back' ? ['Left', 'Right'] : ['Right', 'Left'];
  return [
    ...MIDDLE[side].map(shape),
    ...PAIRS.flatMap(([front, x, y, w, h, r, back]) => {
      const part = side === 'back' && back ? back : front;
      return [shape([`${near} ${part}`, x, y, w, h, r]), shape([`${far} ${part}`, 200 - x - w, y, w, h, r])];
    }),
  ];
}
export const ALL_PLACES = [...new Set([...shapes('front'), ...shapes('back')].map((s) => s.name))];

const FRONT = new Set(shapes('front').map((s) => s.name));
/** The view that shows the marked places: the back if any of them is only on the back. */
export const sideFor = (names: string[]): Side => (names.some((n) => !FRONT.has(n)) ? 'back' : 'front');
