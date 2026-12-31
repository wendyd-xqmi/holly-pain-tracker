import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { isEmptyAnswer, isQuestion, QUESTIONS, type QuestionKey } from '@/model/questions';
import type { Entry, Places } from '@/model/types';
import { useDiary } from '@/state/diary';
import { leave, useEntry } from '@/state/nav';
import { BodyMap } from '@/ui/BodyMap';
import { Choice, Field, Go, Heading, Link, Round, Scale, Screen, Stack, T, Wrap } from '@/ui/kit';
import { useColors } from '@/ui/theme';

/** One optional question. `just` means the entry was saved a moment ago, so it can be left with one tap. */
export default function QuestionScreen() {
  const { id, q, just } = useLocalSearchParams<{ id: string; q: string; just?: string }>();
  const entry = useEntry(id);
  if (!entry || !isQuestion(q)) return null;
  return <Form key={`${id}-${q}`} entry={entry} name={q} just={!!just} />;
}

function Form({ entry, name, just }: { entry: Entry; name: QuestionKey; just: boolean }) {
  const { update } = useDiary();
  const q = QUESTIONS[name];
  const options = q.options ?? [];
  const old = entry[name];
  const [value, setValue] = useState<unknown>(() => (Array.isArray(old) ? old.filter((x) => options.includes(x)) : q.kind === 'one' && !options.includes(old as string) ? null : (old ?? null)));
  const [own, setOwn] = useState(() => (Array.isArray(old) ? old.filter((x) => !options.includes(x)).join(', ') : q.kind === 'one' && old && !options.includes(old as string) ? (old as string) : ''));
  const many = Array.isArray(value) ? (value as string[]) : [];

  const save = async () => {
    const typed = own.trim();
    const answer = q.kind === 'many' ? [...many, ...(typed ? [typed] : [])] : q.kind === 'one' ? typed || value : q.kind === 'text' ? ((value as string) ?? '').trim() : value;
    const empty = isEmptyAnswer(answer);
    if (empty && old === undefined) return leave();
    if (await update(entry.id, { [name]: empty ? undefined : answer }, empty ? 'Answer removed' : undefined)) leave();
  };
  return (
    <Screen quiet={just} foot={<><Go label="Save" onPress={save} />{just ? null : <Link label="Cancel" center onPress={leave} />}</>}>
      {just ? <JustSaved entry={entry} /> : null}
      <Heading>{q.title}</Heading>
      {q.kind === 'body' ? <BodyMap value={(value as Places) ?? {}} onChange={setValue} /> : null}
      {q.kind === 'scale' ? <Scale value={value as number | null} onChange={(n) => setValue(n === value ? null : n)} low="no pain" high="worst imaginable" /> : null}
      {q.kind === 'one' ? <Stack>{options.map((o) => <Choice key={o} label={o} wide on={!own && value === o} onPress={() => { setOwn(''); setValue(value === o && !own ? null : o); }} />)}</Stack> : null}
      {q.kind === 'many' ? <Wrap>{options.map((o) => <Choice key={o} label={o} on={many.includes(o)} onPress={() => setValue(many.includes(o) ? many.filter((x) => x !== o) : [...many, o])} />)}</Wrap> : null}
      {q.own ? <Field label="Something else" value={own} onChangeText={setOwn} maxLength={120} /> : null}
      {q.kind === 'text' ? <><Field accessibilityLabel="Private note" multiline value={(value as string) ?? ''} onChangeText={setValue} /><T as="small">Left out of reports unless you choose to include it.</T></> : null}
    </Screen>
  );
}

function JustSaved({ entry }: { entry: Entry }) {
  const c = useColors();
  const { undo } = useDiary();
  return (
    <View accessibilityLiveRegion="polite" role="status" style={[s.saved, { backgroundColor: c.tint }]}>
      <Round name="tick" strong size={36} />
      <T as="strong" style={{ flex: 1 }}>Saved {entry.kind === 'day' ? entry.affected : entry.intensity} of 10</T>
      <Link label="Undo" onPress={undo} />
      <Go small label="Done" onPress={leave} />
    </View>
  );
}
const s = StyleSheet.create({ saved: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, borderRadius: 32 } });
