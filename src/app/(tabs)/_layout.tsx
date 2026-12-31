import { Tabs } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/ui/icons';
import { T, Tap } from '@/ui/kit';
import { lift, useColors } from '@/ui/theme';

const TABS: Record<string, [string, IconName]> = {
  index: ['Today', 'today'], diary: ['Diary', 'diary'], report: ['Report', 'report'], settings: ['Settings', 'settings'],
};
const GAP = 4;

type BarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

function Menu({ state, navigateToTab }: BarProps) {
  const c = useColors();
  const { bottom } = useSafeAreaInsets();
  const width = useSharedValue(0);
  const at = useSharedValue(state.index);
  useEffect(() => { at.value = withTiming(state.index, { duration: 260 }); }, [at, state.index]);
  const pill = useAnimatedStyle(() => {
    const w = (width.value - 12 - GAP * 3) / 4;
    return { width: Math.max(0, w), transform: [{ translateX: at.value * (w + GAP) }] };
  });
  return (
    <View style={{ backgroundColor: c.bg, paddingHorizontal: 12, paddingTop: 4, paddingBottom: bottom + 12 }}>
      <View accessibilityRole="tablist" onLayout={(e) => { width.value = e.nativeEvent.layout.width; }} style={[s.bar, lift, { backgroundColor: c.card }]}>
        <Animated.View style={[s.pill, { backgroundColor: c.btn }, pill]} />
        {state.routes.map((r, i) => {
          const on = i === state.index;
          const [label, icon] = TABS[r.name] ?? [r.name, 'today'];
          return (
            <Tap key={r.key} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={() => navigateToTab(r.key)} style={s.tab}>
              <Icon name={icon} color={on ? c.onBtn : c.soft} />
              <T style={s.label} maxFontSizeMultiplier={1.3} color={on ? c.onBtn : c.soft}>{label}</T>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs tabBar={(p) => <Menu {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.bg } }}>
      {Object.entries(TABS).map(([name, [title]]) => <Tabs.Screen key={name} name={name} options={{ title }} />)}
    </Tabs>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', gap: GAP, padding: 6, borderRadius: 40, width: '100%', maxWidth: 380, alignSelf: 'center' },
  pill: { position: 'absolute', top: 6, bottom: 6, left: 6, borderRadius: 34 },
  tab: { flex: 1, minHeight: 58, alignItems: 'center', gap: 2 },
  label: { fontSize: 14, lineHeight: 18 },
});
