import { router, useLocalSearchParams } from 'expo-router';
import { longDate } from '@/model/dates';
import { useDiary } from '@/state/diary';
import { leave } from '@/state/nav';
import { EntryCard, LogList, QuickLog } from '@/ui/cards';
import { Go, Heading, Item, Screen, T } from '@/ui/kit';

export default function DayScreen() {
  const { day } = useLocalSearchParams<{ day: string }>();
  const e = useDiary().checkIn(day);
  return (
    <Screen foot={<Go label="Back to calendar" onPress={leave} />}>
      <Heading>{longDate(day)}</Heading>
      <T as="h2">Whole day</T>
      {e ? <EntryCard entry={e} /> : <Item label="Daily check-in" value="Add" onPress={() => router.push({ pathname: '/ask', params: { day } })} />}
      <T as="h2">During the day</T>
      <LogList day={day} />
      <QuickLog day={day} />
    </Screen>
  );
}
