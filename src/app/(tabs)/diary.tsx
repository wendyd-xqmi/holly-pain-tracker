import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { addDays, dayKey, fromKey, monthName, shortDate } from '@/model/dates';
import { between, byActivity, byPlace, byTime } from '@/model/stats';
import { useDiary } from '@/state/diary';
import { Bars } from '@/ui/cards';
import { Icon } from '@/ui/icons';
import { Heading, Screen, Segments, Stack, T, Tap } from '@/ui/kit';
import { lift, useColors } from '@/ui/theme';
import { TrendChart } from '@/ui/TrendChart';

export default function Diary() {
  const { entries, treatments, today } = useDiary();
  const [range, setRange] = useState(30);
  const logs = between(entries, addDays(today, 1 - range), today).filter((e) => e.kind === 'log');
  const activities = byActivity(logs);
  const places = byPlace(logs);
  return (
    <Screen tab>
      <Heading>Diary</Heading>
      <Calendar />
      <T as="h2">Over time</T>
      <Segments value={range} onChange={setRange} options={[[7, '7 days'], [30, '30 days'], [90, '90 days']]} />
      <TrendChart entries={entries} treatments={treatments} today={today} days={range} />
      {logs.length ? (
        <>
          <T as="h2">Pain intensity by time of day</T>
          <Bars list={byTime(logs)} />
          {activities.length ? <><T as="h2">Pain intensity after activities</T><Bars list={activities} /></> : null}
          {places.length ? <><T as="h2">Where it hurt most often</T><Bars list={places} /></> : null}
          <T as="small">Averages from logs during the day. They show what happened together, not what caused what. A dash means the intensity wasn't rated.</T>
        </>
      ) : null}
      {treatments.length ? (
        <>
          <T as="h2">Treatments</T>
          <Stack>{treatments.map((t) => <View key={t.name}><T>{t.name}</T><T as="small">Started {shortDate(t.startDay)}</T></View>)}</Stack>
        </>
      ) : null}
    </Screen>
  );
}

function Calendar() {
  const c = useColors();
  const { today, checkIn, logs } = useDiary();
  const now = fromKey(today);
  const [back, setBack] = useState(0);
  const first = new Date(now.getFullYear(), now.getMonth() - back, 1, 12);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const blanks = (first.getDay() + 6) % 7;
  const cells = [...Array<null>(blanks).fill(null), ...Array.from({ length }, (_, i) => dayKey(new Date(first.getFullYear(), first.getMonth(), i + 1, 12)))];
  while (cells.length % 7) cells.push(null);
  const days = cells.filter((d): d is string => d !== null && d <= today);
  const onlyLogs = days.some((d) => !checkIn(d) && logs(d).length);

  const open = (day: string) => {
    if (day === today) router.navigate('/');
    else if (checkIn(day) || logs(day).length) router.push({ pathname: '/day/[day]', params: { day } });
    else router.push({ pathname: '/ask', params: { day } });
  };
  const arrow = (name: 'left' | 'right', label: string, to: number, off: boolean) => (
    <Tap onPress={() => setBack(to)} disabled={off} accessibilityLabel={label} accessibilityState={{ disabled: off }} style={[s.arrow, off && { opacity: 0.3 }]}><Icon name={name} color={c.ink} /></Tap>
  );
  return (
    <Stack gap={6}>
      <View style={s.month}>
        <T as="h2" style={{ flex: 1 }}>{monthName(first)} {first.getFullYear()}</T>
        {arrow('left', 'Previous month', back + 1, false)}
        {arrow('right', 'Next month', back - 1, back === 0)}
      </View>
      <View style={s.week} importantForAccessibility="no-hide-descendants" aria-hidden>{'MTWTFSS'.split('').map((d, i) => <T key={i} as="small" style={s.head}>{d}</T>)}</View>
      {Array.from({ length: cells.length / 7 }, (_, w) => (
        <View key={w} style={s.week}>
          {cells.slice(w * 7, w * 7 + 7).map((day, i) => {
            if (!day) return <View key={i} style={s.cell} />;
            const n = Number(day.slice(8));
            if (day > today) return <View key={i} style={s.cell}><T as="small" style={{ opacity: 0.6 }}>{n}</T></View>;
            const e = checkIn(day), any = e || logs(day).length;
            return (
              <Tap key={i} onPress={() => open(day)} style={[s.cell, any ? [lift, { backgroundColor: c.card }] : [s.gap, { borderColor: c.line }]]}
                accessibilityLabel={`${n} ${monthName(first)}, ${e ? `pain affected your day ${e.affected} out of 10` : any ? 'pain logs only' : 'nothing logged'}`}>
                <T as="small" style={{ fontSize: 13, lineHeight: 16 }}>{n}</T>
                {e ? <T as="strong" style={{ lineHeight: 21 }}>{e.affected}</T> : null}
              </Tap>
            );
          })}
        </View>
      ))}
      <View style={s.legend}>
        <View style={s.key}><View style={[s.swatch, lift, { backgroundColor: c.card }]}><T as="small" color={c.ink}>6</T></View><T as="small">How much pain affected your day</T></View>
        <View style={s.key}><View style={[s.swatch, s.gap, { borderColor: c.line }]} /><T as="small">No entry</T></View>
        {onlyLogs ? <View style={s.key}><View style={[s.swatch, lift, { backgroundColor: c.card }]} /><T as="small">Pain logs only</T></View> : null}
      </View>
    </Stack>
  );
}

const s = StyleSheet.create({
  month: { flexDirection: 'row', alignItems: 'center' },
  arrow: { width: 48, alignItems: 'center' },
  week: { flexDirection: 'row', gap: 4 },
  head: { flex: 1, textAlign: 'center' },
  cell: { flex: 1, minHeight: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  gap: { borderWidth: 1.5, borderStyle: 'dashed' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 8, marginTop: 8 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
});
