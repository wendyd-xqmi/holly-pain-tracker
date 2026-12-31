import { router } from 'expo-router';
import { useDiary } from '@/state/diary';
import { Heading, Item, Screen, Stack, T } from '@/ui/kit';

export default function SettingsScreen() {
  const { settings, storage, entries, saveSettings, loadSample } = useDiary();
  return (
    <Screen tab>
      <Heading>Settings</Heading>
      <Stack>
        <Item label="When to get help" value="Open" onPress={() => router.push('/help')} />
        <Item label="Extra check-ins" value={settings.extraTimes.join(', ') || 'Off'} onPress={() => router.push('/times')} />
        {settings.paused
          ? <Item label="Tracking is paused" value="Start again" onPress={async () => { if (await saveSettings({ paused: false })) router.navigate('/'); }} />
          : <Item label="Pause tracking" value="Open" onPress={() => router.push('/pause')} />}
      </Stack>
      <T as="h2">Your diary</T>
      <T as="small">
        {storage === 'encrypted' ? 'Encrypted and saved on this phone only. It is not backed up yet.' : 'This preview keeps entries in memory only. They are gone when you close or reload it.'}
      </T>
      <Stack>
        {entries.length === 0 ? <Item label="Add made-up entries" value="90 days" onPress={loadSample} /> : null}
        <Item label="Delete everything" value="Open" onPress={() => router.push('/wipe')} />
      </Stack>
      <T as="h2">Testing</T>
      <Item label="Time an entry" value="Open" onPress={() => router.push('/timing')} />
    </Screen>
  );
}
