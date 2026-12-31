/** Body places marked on the map. null means marked but not rated. */
export type Places = Record<string, number | null>;

/** Answers that can be added to an entry. Every one is optional. */
export type Details = {
  where?: Places;
  intensity?: number;
  sleep?: string;
  mood?: string;
  managed?: string[];
  after?: string;
  type?: string[];
  triggers?: string[];
  activity?: string[];
  note?: string;
};

/**
 * One record in the diary.
 * - "day": the daily check-in. `affected` is how much pain affected the day.
 * - "log": pain at one moment. `intensity` is always set. It never changes the daily score.
 */
export type Entry = {
  id: string;
  kind: 'day' | 'log';
  /** The local day it describes, as YYYY-MM-DD. */
  day: string;
  /** When the pain occurred, in ms. */
  occurredAt: number;
  /** When it was recorded and last edited, in ms. */
  createdAt: number;
  updatedAt: number;
  affected?: number;
} & Details;

export type Treatment = { name: string; startDay: string };
/** Weekly PEG function check, 0 to 10, lower is better. */
export type Peg = { day: string; score: number };

export type Settings = {
  paused: boolean;
  extraTimes: string[];
  extraFor: string;
  /** True while the diary holds made-up entries, so sample treatments and PEG scores show too. */
  sample: boolean;
};

export const DEFAULT_SETTINGS: Settings = { paused: false, extraTimes: [], extraFor: '1 week', sample: false };
