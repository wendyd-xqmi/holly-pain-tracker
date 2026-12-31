import { useDiary } from '@/state/diary';
import { CheckInForm } from '@/ui/CheckInForm';
import { EntryCard, LogList, QuickLog } from '@/ui/cards';
import { Go, Heading, Screen, T } from '@/ui/kit';

export default function Today() {
  const { today, settings, checkIn, logs, saveSettings } = useDiary();
  const done = checkIn(today);

  if (settings.paused) {
    return (
      <Screen tab>
        <Heading>Tracking is paused</Heading>
        <T>Your diary is safe. Come back whenever you like. There's nothing to catch up on.</T>
        <Go label="Start again" onPress={() => saveSettings({ paused: false })} />
      </Screen>
    );
  }
  return (
    <Screen tab>
      {done ? <><Heading>That's today done</Heading><EntryCard entry={done} /></> : <CheckInForm key={today} day={today} />}
      {done && !logs(today).length ? null : <T as="h2">During the day</T>}
      <QuickLog day={today} />
      <LogList day={today} />
    </Screen>
  );
}
