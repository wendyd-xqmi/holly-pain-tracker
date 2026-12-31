import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_500Medium } from '@expo-google-fonts/outfit/500Medium';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiaryProvider, useDiary, type OpenState } from '@/state/diary';
import { Go, T } from '@/ui/kit';
import { clearOldReports } from '@/ui/sharePdf';
import { font, useColors } from '@/ui/theme';

void SplashScreen.preventAutoHideAsync();

export default function Root() {
  const [loaded, fontError] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold });
  useEffect(clearOldReports, []);
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <DiaryProvider>{(open, retry) => <Shell open={open} retry={retry} ready={loaded || !!fontError} />}</DiaryProvider>
    </SafeAreaProvider>
  );
}

function Shell({ open, retry, ready }: { open: OpenState; retry: () => void; ready: boolean }) {
  const c = useColors();
  const { top } = useSafeAreaInsets();
  const show = ready && open.status !== 'opening';
  useEffect(() => { if (show) void SplashScreen.hideAsync(); }, [show]);
  if (!show) return null;
  return (
    <View style={{ flex: 1, backgroundColor: c.tint, paddingTop: top }}>
      {open.status === 'failed' ? <CantOpen reason={open.reason} retry={retry} /> : (
        <>
          <Banner />
          <Stack screenOptions={{ headerShown: false, animation: 'fade_from_bottom', contentStyle: { backgroundColor: c.bg } }} />
        </>
      )}
    </View>
  );
}

function Banner() {
  const c = useColors();
  const demo = useDiary().storage === 'demo';
  return (
    <Text style={{ fontFamily: font.regular, fontSize: 14, lineHeight: 19, color: c.ink, textAlign: 'center', paddingVertical: 7, paddingHorizontal: 16 }}>
      {demo ? "Prototype with made-up data. Entries aren't kept." : 'Prototype. Use made-up entries only for now.'}
    </Text>
  );
}

function CantOpen({ reason, retry }: { reason: string; retry: () => void }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, padding: 22, gap: 18, justifyContent: 'center' }}>
      <T as="h1">Your diary couldn't be opened</T>
      <T>Nothing has been changed or deleted. To keep your entries private, the app won't save anything until it can open the encrypted diary.</T>
      <T as="small">What went wrong: {reason}</T>
      <Go label="Try again" onPress={retry} />
    </View>
  );
}
