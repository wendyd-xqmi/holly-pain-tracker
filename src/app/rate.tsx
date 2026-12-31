import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { longDate } from '@/model/dates';
import { useDiary } from '@/state/diary';
import { leave } from '@/state/nav';
import { Go, Heading, Item, Link, Scale, Screen } from '@/ui/kit';

/** Pain at one moment. New by default, or a change to the log with this `id`. */
export default function Rate() {
  const { day, id, after } = useLocalSearchParams<{ day?: string; id?: string; after?: string }>();
  const { today, entries, addLog, update } = useDiary();
  const old = entries.find((e) => e.id === id);
  const [n, setN] = useState<number | null>(old?.intensity ?? null);
  const when = old?.day ?? day ?? today;

  const save = async () => {
    if (id) { if (await update(id, { intensity: n! })) leave(); return; }
    const e = await addLog(when, n!, after);
    if (e) router.replace({ pathname: '/question', params: { id: e.id, q: 'where', just: '1' } });
  };
  return (
    <Screen>
      <Heading sub={longDate(when)}>{id || when !== today ? 'How intense was the pain?' : 'How intense is the pain right now?'}</Heading>
      {after && !id ? <Item label="After" middle={after} value="Change" onPress={() => router.replace({ pathname: '/after', params: day ? { day } : {} })} /> : null}
      <Scale value={n} onChange={setN} low="no pain" high="worst imaginable" />
      <Go label={n === null ? 'Choose a number to save' : `Save ${n} of 10`} disabled={n === null} onPress={save} />
      <Link label="Cancel" center onPress={leave} />
    </Screen>
  );
}
