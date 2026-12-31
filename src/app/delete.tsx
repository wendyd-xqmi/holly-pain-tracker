import { useLocalSearchParams } from 'expo-router';
import { useDiary } from '@/state/diary';
import { leave, useEntry } from '@/state/nav';
import { Go, Heading, Link, Screen, T } from '@/ui/kit';

export default function Delete() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { remove } = useDiary();
  const entry = useEntry(id); // Once it is deleted, this screen and the entry's own screen both close.
  if (!entry) return null;
  const word = entry.kind === 'day' ? 'entry' : 'log';
  return (
    <Screen>
      <Heading>{`Delete this ${word}?`}</Heading>
      <T>You can undo this straight afterwards.</T>
      <Go label={`Delete ${word}`} onPress={() => remove(id)} />
      <Link label="Keep it" center onPress={leave} />
    </Screen>
  );
}
