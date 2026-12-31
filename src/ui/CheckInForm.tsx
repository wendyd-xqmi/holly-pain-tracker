import { router } from 'expo-router';
import { useState } from 'react';
import { longDate } from '../model/dates';
import { useDiary } from '../state/diary';
import { Go, Heading, Scale } from './kit';

/** The daily question. One number is a complete entry. */
export function CheckInForm({ day, replace }: { day: string; replace?: boolean }) {
  const { today, addCheckIn } = useDiary();
  const [n, setN] = useState<number | null>(null);
  const save = async () => {
    const e = await addCheckIn(day, n!);
    if (!e) return;
    setN(null);
    router[replace ? 'replace' : 'push']({ pathname: '/question', params: { id: e.id, q: 'where', just: '1' } });
  };
  return (
    <>
      <Heading sub={longDate(day)}>{day === today ? 'How much is pain affecting your day?' : 'How much did pain affect your day?'}</Heading>
      <Scale value={n} onChange={setN} low="not at all" high="completely" />
      <Go label={n === null ? 'Choose a number to save' : `Save ${n} of 10`} disabled={n === null} onPress={save} />
    </>
  );
}
