import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { longDate } from '@/model/dates';
import { useDiary } from '@/state/diary';
import { leave, useEntry } from '@/state/nav';
import { CheckInForm } from '@/ui/CheckInForm';
import { Go, Heading, Link, Scale, Screen } from '@/ui/kit';

/** Fills in an earlier day (`day`), or changes the score of an entry (`id`). */
export default function Ask() {
  const { day, id } = useLocalSearchParams<{ day?: string; id?: string }>();
  const { today } = useDiary();
  return id ? <Change id={id} /> : (
    <Screen><CheckInForm day={day ?? today} replace /><Link label="Cancel" center onPress={leave} /></Screen>
  );
}
function Change({ id }: { id: string }) {
  const { update } = useDiary();
  const entry = useEntry(id);
  const [n, setN] = useState(entry?.affected ?? null);
  if (!entry) return null;
  return (
    <Screen>
      <Heading sub={longDate(entry.day)}>How much did pain affect your day?</Heading>
      <Scale value={n} onChange={setN} low="not at all" high="completely" />
      <Go label={`Save ${n} of 10`} disabled={n === null} onPress={async () => { if (await update(id, { affected: n! })) leave(); }} />
      <Link label="Cancel" center onPress={leave} />
    </Screen>
  );
}
