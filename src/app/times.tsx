import { useDiary } from '@/state/diary';
import { leave } from '@/state/nav';
import { Choice, Go, Heading, Screen, T, Wrap } from '@/ui/kit';

const TIMES = ['Morning', 'Midday', 'Evening'];

export default function Times() {
  const { settings, saveSettings } = useDiary();
  const { extraTimes: on, extraFor } = settings;
  return (
    <Screen foot={<Go label="Done" onPress={leave} />}>
      <Heading>Extra check-ins</Heading>
      <T>Get a reminder to log how intense the pain is at set times. This is off unless you turn it on.</T>
      <T as="h2">When?</T>
      <Wrap>{TIMES.map((t) => <Choice key={t} label={t} on={on.includes(t)} onPress={() => saveSettings({ extraTimes: TIMES.filter((x) => (x === t) !== on.includes(x)) })} />)}</Wrap>
      <T as="h2">For how long?</T>
      <Wrap>{['1 week', '2 weeks', 'As long as I like'].map((t) => <Choice key={t} label={t} on={extraFor === t} onPress={() => saveSettings({ extraFor: t })} />)}</Wrap>
      <T as="small">A short burst before an appointment is often enough, and rating pain often can keep your mind on it. The prototype saves your choice but doesn't send reminders.</T>
    </Screen>
  );
}
