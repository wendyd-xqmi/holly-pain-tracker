import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { QUESTIONS } from '@/model/questions';
import { leave } from '@/state/nav';
import { Choice, Field, Go, Heading, Link, Screen, Wrap } from '@/ui/kit';

export default function After() {
  const { day } = useLocalSearchParams<{ day?: string }>();
  const [own, setOwn] = useState('');
  const next = (after: string) => router.replace({ pathname: '/rate', params: { after, ...(day ? { day } : {}) } });
  const typed = own.trim();
  return (
    <Screen>
      <Heading>{day ? 'What had you been doing?' : 'What did you just do?'}</Heading>
      <Wrap>{QUESTIONS.after.options!.map((o) => <Choice key={o} label={o} onPress={() => next(o)} />)}</Wrap>
      <Field label="Something else" value={own} onChangeText={setOwn} maxLength={60} returnKeyType="next" onSubmitEditing={() => typed && next(typed)} />
      <Go label="Next" disabled={!typed} onPress={() => next(typed)} />
      <Link label="Cancel" center onPress={leave} />
    </Screen>
  );
}
