import { router } from 'expo-router';
import { useDiary } from '@/state/diary';
import { leave } from '@/state/nav';
import { Go, Heading, Link, Screen, T } from '@/ui/kit';

export default function Pause() {
  const { saveSettings } = useDiary();
  return (
    <Screen>
      <Heading>Take a break from tracking?</Heading>
      <T>Some people find that tracking keeps their mind on pain. You can stop for as long as you like, and nothing is lost.</T>
      <Go label="Pause tracking" onPress={async () => { if (await saveSettings({ paused: true })) router.dismissTo('/'); }} />
      <Link label="Keep tracking" center onPress={leave} />
    </Screen>
  );
}
