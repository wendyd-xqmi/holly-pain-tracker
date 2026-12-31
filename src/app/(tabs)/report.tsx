import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { buildReport, DISCLAIMER, period, reportHtml } from '@/model/report';
import { useDiary } from '@/state/diary';
import { Bars, WeekBar } from '@/ui/cards';
import { Go, Heading, Item, Screen, Segments, Stack, T } from '@/ui/kit';
import { sharePdf } from '@/ui/sharePdf';
import { lift, paper } from '@/ui/theme';

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={{ gap: 6 }}><T as="strong" color={paper.ink} accessibilityRole="header">{title}</T>{children}</View>
);
const P = ({ children, soft }: { children: ReactNode; soft?: boolean }) => <T as="small" color={soft ? paper.soft : paper.ink}>{children}</T>;

export default function ReportScreen() {
  const { entries, treatments, peg, today, settings } = useDiary();
  const [weeks, setWeeks] = useState(4);
  const [notes, setNotes] = useState(false);
  const [state, setState] = useState<'idle' | 'making' | 'failed'>('idle');
  const r = useMemo(() => buildReport({ entries, treatments, peg, today, weeks, notes, sample: settings.sample }), [entries, treatments, peg, today, weeks, notes, settings.sample]);

  const share = async () => {
    setState('making');
    try { await sharePdf(reportHtml(r)); setState('idle'); } catch { setState('failed'); }
  };
  return (
    <Screen tab>
      <Heading>Report for your clinician</Heading>
      <Segments value={weeks} onChange={setWeeks} options={[[4, '4 weeks'], [12, '12 weeks']]} />
      <Item label="Include private notes" value={notes ? 'Yes' : 'No'} onPress={() => setNotes(!notes)} />
      <View style={[s.paper, lift]}>
        <View>
          <T as="h1" color={paper.ink} style={{ fontSize: 26, lineHeight: 32 }}>Pain diary summary</T>
          <P>{period(r)}</P>
          <P soft>{r.sample ? 'Made-up data. ' : ''}Self-reported.</P>
        </View>
        {r.summary ? (
          <>
            <View style={s.keys}>
              {([[r.summary.average, 'average for how much pain affected the day, 0 to 10'], [r.summary.range, 'lowest to highest day'], [r.summary.days, 'days logged']] as const).map(([n, label]) => (
                <View key={label} accessible style={s.key}><T color={paper.ink} style={{ fontSize: 23, lineHeight: 30 }}>{n}</T><P>{label}</P></View>
              ))}
            </View>
            <Section title="How much pain affected the day, weekly average">
              {r.weeks.map((w) => <WeekBar key={w.start} {...w} />)}
              <P soft>Each date is the start of a week. A dash means nothing was logged.</P>
            </Section>
          </>
        ) : <P>No daily check-ins in this period.</P>}
        <Section title="Pain intensity"><P>{r.intensity}</P></Section>
        {r.peg ? <Section title="Weekly function check (PEG score, 0 to 10, lower is better)"><P>{r.peg}</P></Section> : null}
        {r.treatments.length ? <Section title="Treatments">{r.treatments.map((t) => <P key={t}>•  {t}</P>)}</Section> : null}
        {r.logs ? (
          <>
            {r.logs.places.length ? <Section title="Where it hurt most often, average intensity"><Bars list={r.logs.places} onPaper /></Section> : null}
            <Section title="Average intensity by time of day"><Bars list={r.logs.times} onPaper /></Section>
            {r.logs.activities.length ? <Section title="Average intensity after activities"><Bars list={r.logs.activities} onPaper /></Section> : null}
            <P soft>From {r.logs.count} logs made during the day. A dash means not rated.</P>
          </>
        ) : null}
        {r.sleepMood ? <Section title="Sleep and mood"><P>{r.sleepMood}</P></Section> : null}
        {r.managed ? <Section title="Things managed most often"><P>{r.managed}</P></Section> : null}
        {r.notes ? <Section title="Private notes">{r.notes.length ? r.notes.map((n, i) => <P key={i}>{n.date}: {n.text}</P>) : <P>No notes in this period.</P>}</Section> : null}
        <P soft>{DISCLAIMER}</P>
      </View>
      <Stack>
        {state === 'failed' ? <T accessibilityLiveRegion="polite">The PDF couldn't be made. Your diary is safe. Try again.</T> : null}
        <Go label={state === 'making' ? 'Making the PDF' : 'Share as PDF'} disabled={state === 'making'} onPress={share} />
      </Stack>
    </Screen>
  );
}

const s = StyleSheet.create({
  paper: { backgroundColor: '#fff', borderRadius: 28, padding: 20, gap: 20 },
  keys: { flexDirection: 'row', gap: 12 },
  key: { flex: 1 },
});
