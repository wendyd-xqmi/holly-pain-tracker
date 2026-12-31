import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { clock, longDate } from '@/model/dates';
import { DAY_QUESTIONS, LOG_QUESTIONS, MORE_DAY_QUESTIONS, QUESTIONS, type QuestionKey } from '@/model/questions';
import type { Entry } from '@/model/types';
import { useDiary } from '@/state/diary';
import { leave, useEntry } from '@/state/nav';
import { Go, Heading, Item, Link, Screen, Stack, T } from '@/ui/kit';
import { TimeField } from '@/ui/TimeField';

export default function EntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { update } = useDiary();
  const entry = useEntry(id);
  const [more, setMore] = useState(false);
  const [future, setFuture] = useState(false);
  if (!entry) return null;
  const daily = entry.kind === 'day';

  const setTime = (h: number, m: number) => {
    const occurredAt = new Date(entry.occurredAt).setHours(h, m, 0, 0);
    setFuture(occurredAt > Date.now());
    if (occurredAt <= Date.now() && occurredAt !== entry.occurredAt) void update(id, { occurredAt }, 'Time saved');
  };
  const list = (keys: QuestionKey[]) => keys.map((k) => <Question key={k} entry={entry} name={k} />);
  return (
    <Screen foot={<><Go label="Done" onPress={leave} /><Link label={daily ? 'Delete this entry' : 'Delete this log'} center onPress={() => router.push({ pathname: '/delete', params: { id } })} /></>}>
      <Heading sub={longDate(entry.day) + (daily ? '' : `, ${clock(entry.occurredAt)}`)}>{daily ? 'Daily check-in' : 'Pain log'}</Heading>
      <Stack>
        <Item label={daily ? 'Pain affected your day' : 'Pain intensity'} middle={`${daily ? entry.affected : entry.intensity} of 10`} value="Change"
          onPress={() => router.push({ pathname: daily ? '/ask' : '/rate', params: { id } })} />
        {daily ? <>{list(DAY_QUESTIONS)}{more ? list(MORE_DAY_QUESTIONS) : <Link label="Show more questions" center onPress={() => setMore(true)} />}</> : list(LOG_QUESTIONS)}
        {daily ? null : <TimeField value={entry.occurredAt} onChange={setTime} />}
        {future ? <T accessibilityLiveRegion="polite">That time hasn't happened yet, so the time wasn't changed.</T> : null}
      </Stack>
    </Screen>
  );
}
const Question = ({ entry, name }: { entry: Entry; name: QuestionKey }) => (
  <Item label={QUESTIONS[name].label} value={entry[name] === undefined ? 'Add' : 'Change'} onPress={() => router.push({ pathname: '/question', params: { id: entry.id, q: name } })} />
);
