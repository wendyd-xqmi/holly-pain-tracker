import { leave } from '@/state/nav';
import { Go, Heading, Screen, Stack, T } from '@/ui/kit';

const URGENT = ['chest pain or trouble breathing', 'new weakness, numbness or trouble walking', 'loss of bladder or bowel control', 'a serious fall or injury', 'a high fever, or feeling very unwell'];

export default function Help() {
  return (
    <Screen foot={<Go label="Back" onPress={leave} />}>
      <Heading>When to get help</Heading>
      <T><T as="strong">In an emergency, call 000.</T> Don't wait to finish an entry.</T>
      <Stack gap={6}><T>Get urgent medical care if pain comes with:</T>{URGENT.map((u) => <T key={u}>•  {u}</T>)}</Stack>
      <T>For anything new, or getting worse, talk to your doctor.</T>
      <T>This app keeps a record. It doesn't diagnose or treat, and nobody is watching your entries.</T>
      <T as="small">Draft wording. A clinician must review it before anyone else uses the app.</T>
    </Screen>
  );
}
