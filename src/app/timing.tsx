import { router } from 'expo-router';
import { View } from 'react-native';
import { useDiary } from '@/state/diary';
import { leave } from '@/state/nav';
import { timing, useRuns } from '@/state/timing';
import { Go, Heading, Link, Screen, Stack, T } from '@/ui/kit';

export default function Timing() {
  const runs = useRuns();
  const { checkIn, today } = useDiary();
  const done = !!checkIn(today);
  return (
    <Screen foot={<><Go label="Start a timed entry" onPress={() => { timing.start(); router.dismissTo('/'); }} /><Link label="Back" center onPress={leave} /></>}>
      <Heading>Time an entry</Heading>
      <T>Try it one-handed, ideally on a tired or sore day. The target for a daily check-in is 30 seconds or less and 3 taps or fewer. Timing stops when you save the number.</T>
      {done ? <T as="small">Today's check-in is already done, so this will time a pain log. To time a check-in, delete today's entry first.</T> : null}
      <Stack>
        {runs.map((r, i) => (
          <View key={i}>
            <T as="strong">{i + 1}. {r.kind}: {r.seconds.toFixed(1)} seconds, {r.taps} {r.taps === 1 ? 'tap' : 'taps'}</T>
            <T as="small">{r.seconds <= 30 && (r.kind === 'Pain log' || r.taps <= 3) ? 'Met the target' : 'Missed the target'}</T>
          </View>
        ))}
      </Stack>
    </Screen>
  );
}
