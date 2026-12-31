import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { clock, shortDate } from '../model/dates';
import { barNote } from '../model/report';
import { DAY_PARTS, one, type Bar } from '../model/stats';
import type { Entry } from '../model/types';
import { useDiary } from '../state/diary';
import { MiniBody } from './BodyMap';
import { Icon, type IconName } from './icons';
import { Round, Stack, T, Tap } from './kit';
import { lift, paper, useColors } from './theme';

export function EntryCard({ entry }: { entry: Entry }) {
  const c = useColors();
  const daily = entry.kind === 'day';
  const score = daily ? entry.affected : entry.intensity;
  const title = daily ? 'Pain affected your day' : entry.after ? `After ${entry.after[0]!.toLowerCase()}${entry.after.slice(1)}` : 'Pain log';
  return (
    <View style={[s.card, lift, { backgroundColor: c.card }]}>
      <View style={{ flex: 1, gap: 10, justifyContent: 'space-between' }}>
        <View style={s.tags}>
          <View style={[s.tag, { backgroundColor: c.tint }]}><Icon name="pulse" color={c.ink} size={16} /><T as="small" color={c.ink}>{score} of 10</T></View>
          <View style={[s.tag, { backgroundColor: c.bg }]}>
            {daily ? null : <Icon name="clock" color={c.ink} size={16} />}
            <T as="small" color={c.ink}>{daily ? 'Whole day' : clock(entry.occurredAt)}</T>
          </View>
        </View>
        {daily ? null : <T as="h2">{title}</T>}
        <Tap onPress={() => router.push({ pathname: '/entry/[id]', params: { id: entry.id } })} accessibilityLabel={`Add or change ${title}, ${score} out of 10`}
          style={[s.button, { backgroundColor: c.btn }]}>
          <T as="strong" color={c.onBtn} style={{ textAlign: 'center' }}>Add or change</T>
        </Tap>
      </View>
      <MiniBody places={entry.where} height={daily ? 116 : 140} />
    </View>
  );
}

export function QuickLog({ day }: { day: string }) {
  const c = useColors();
  const { today } = useDiary();
  const params = day === today ? {} : { day };
  const button = (icon: IconName, label: string, strong: boolean, onPress: () => void) => (
    <Tap onPress={onPress} style={[s.quick, lift, { backgroundColor: c.card }]}>
      <Round name={icon} strong={strong} />
      <T as="strong" style={s.quickText}>{label}</T>
    </Tap>
  );
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {button('plus', day === today ? 'Log pain right now' : 'Add a pain log', true, () => router.push({ pathname: '/rate', params }))}
      {button('pulse', 'Log after an activity', false, () => router.push({ pathname: '/after', params }))}
    </View>
  );
}

export const LogList = ({ day }: { day: string }) => {
  const list = useDiary().logs(day);
  return list.length ? <Stack>{list.map((e) => <EntryCard key={e.id} entry={e} />)}</Stack> : null;
};

/** Labelled bars. The number is always printed, so nothing depends on colour or length. */
export function Bars({ list, onPaper }: { list: Bar[]; onPaper?: boolean }) {
  const theme = useColors();
  const c = onPaper ? paper : theme;
  return (
    <Stack>
      {list.map((b) => (
        <View key={b.name} accessible accessibilityLabel={`${b.name}, average ${b.mean === null ? 'not rated' : one(b.mean)}, ${barNote(b)}`} style={s.bar}>
          <View style={s.barName}>
            {(DAY_PARTS as readonly string[]).includes(b.name) ? <Icon name={b.name as IconName} color={c.ink} /> : null}
            <View style={{ flex: 1 }}><T as="small" color={c.ink}>{b.name}</T><T as="small" color={c.soft} style={{ fontSize: 14 }}>{barNote(b)}</T></View>
          </View>
          <Track value={b.mean} onPaper={onPaper} />
        </View>
      ))}
    </Stack>
  );
}
export function Track({ value, onPaper }: { value: number | null; onPaper?: boolean }) {
  const theme = useColors();
  const c = onPaper ? paper : theme;
  return (
    <>
      <View style={[s.track, { backgroundColor: c.hair }]}><View style={{ width: `${(value ?? 0) * 10}%`, height: 14, borderRadius: 7, backgroundColor: c.mark }} /></View>
      <T as="strong" color={c.ink} style={{ width: 36, textAlign: 'right' }}>{one(value)}</T>
    </>
  );
}
export const WeekBar = ({ start, mean }: { start: string; mean: number | null }) => (
  <View accessible accessibilityLabel={`Week from ${shortDate(start)}, ${mean === null ? 'nothing logged' : one(mean)}`} style={s.bar}>
    <T as="small" color={paper.ink} style={{ width: 64 }}>{shortDate(start)}</T><Track value={mean} onPaper />
  </View>
);

const s = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, borderRadius: 28, padding: 14 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 12, paddingHorizontal: 11, paddingVertical: 5 },
  button: { borderRadius: 24, paddingHorizontal: 16 },
  quick: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 28, padding: 10 },
  quickText: { flex: 1, fontSize: 16, lineHeight: 20 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barName: { width: 150, flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: { flex: 1, height: 14, borderRadius: 7, overflow: 'hidden' },
});
