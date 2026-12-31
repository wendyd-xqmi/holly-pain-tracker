import type { Details } from './types';

export type QuestionKey = keyof Details;
export type Question = {
  title: string;
  label: string;
  kind: 'body' | 'scale' | 'one' | 'many' | 'text';
  options?: string[];
  /** Lets the person type their own answer as well. */
  own?: boolean;
};

export const QUESTIONS: Record<QuestionKey, Question> = {
  where: { title: 'Where does it hurt?', label: 'Where it hurts', kind: 'body' },
  intensity: { title: 'How intense is the pain?', label: 'Pain intensity', kind: 'scale' },
  sleep: { title: 'How did you sleep?', label: 'Sleep', kind: 'one', options: ['Very badly', 'Badly', 'Okay', 'Well', 'Very well'] },
  mood: { title: 'How has your mood been?', label: 'Mood', kind: 'one', options: ['Very low', 'Low', 'Okay', 'Good', 'Very good'] },
  managed: { title: 'What did you manage today?', label: 'Something I managed', kind: 'many', own: true, options: ['Made a meal', 'Short walk', 'Saw a friend', 'Did some work', 'Rested when I needed to'] },
  after: { title: 'What had you been doing?', label: 'After an activity', kind: 'one', own: true, options: ['Short walk', 'Desk work', 'Housework', 'Physio exercises', 'Driving', 'Lifting'] },
  type: { title: 'What does it feel like?', label: 'What it feels like', kind: 'many', own: true, options: ['Aching', 'Sharp', 'Burning', 'Throbbing', 'Tingling', 'Stiff'] },
  triggers: { title: 'Did anything seem to set it off?', label: 'Possible triggers', kind: 'many', own: true, options: ['Sitting a long time', 'Lifting', 'Poor sleep', 'Stress', 'Not sure'] },
  activity: { title: 'What were you doing today?', label: 'Activity', kind: 'many', own: true, options: ['Desk work', 'Housework', 'Exercise', 'Driving', 'Resting'] },
  note: { title: 'Anything else?', label: 'Private note', kind: 'text' },
};

export const DAY_QUESTIONS: QuestionKey[] = ['where', 'intensity', 'sleep', 'mood', 'managed'];
export const MORE_DAY_QUESTIONS: QuestionKey[] = ['type', 'triggers', 'activity', 'note'];
export const LOG_QUESTIONS: QuestionKey[] = ['after', 'where', 'note'];

export const isQuestion = (k: string | undefined): k is QuestionKey => !!k && k in QUESTIONS;

export function isEmptyAnswer(v: unknown): boolean {
  if (v === null || v === undefined || v === '') return true;
  return typeof v === 'object' && Object.keys(v).length === 0;
}
