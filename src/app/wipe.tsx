import { router } from 'expo-router';
import { useDiary } from '@/state/diary';
import { leave } from '@/state/nav';
import { Go, Heading, Link, Screen, T } from '@/ui/kit';

export default function Wipe() {
  const { wipe, entries } = useDiary();
  return (
    <Screen>
      <Heading>Delete everything?</Heading>
      <T>This permanently deletes {entries.length === 1 ? 'your 1 entry' : `all ${entries.length} entries`}, their edit history and your settings. You can't undo it.</T>
      <Go label="Delete everything" onPress={async () => { if (await wipe()) router.dismissTo('/'); }} />
      <Link label="Keep my diary" center onPress={leave} />
    </Screen>
  );
}
