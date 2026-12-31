import { useIsFocused } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type PressableProps, type StyleProp, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDiary } from '../state/diary';
import { timing } from '../state/timing';
import { Icon, type IconName } from './icons';
import { font, lift, useColors } from './theme';

const TYPE = {
  h1: { fontSize: 31, lineHeight: 36, fontFamily: font.regular },
  h2: { fontSize: 20, lineHeight: 25, fontFamily: font.medium },
  body: { fontSize: 17, lineHeight: 24, fontFamily: font.regular },
  strong: { fontSize: 17, lineHeight: 24, fontFamily: font.medium },
  small: { fontSize: 15, lineHeight: 21, fontFamily: font.regular },
};
export function T({ as = 'body', color, style, ...p }: TextProps & { as?: keyof typeof TYPE; color?: string }) {
  const c = useColors();
  return (
    <Text accessibilityRole={as === 'h1' || as === 'h2' ? 'header' : undefined} {...p}
      style={[TYPE[as], { color: color ?? (as === 'small' ? c.soft : c.ink) }, style]} />
  );
}

/** Every button in the app goes through this, so a timed entry can count taps. */
export function Tap({ onPress, style, children, ...p }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="button" {...p} onPress={(e) => { timing.tap(); onPress?.(e); }}
      style={({ pressed }) => [s.tap, style, pressed && s.pressed]}>
      {children}
    </Pressable>
  );
}

/** The main action on a screen. */
export function Go({ label, small, disabled, ...p }: { label: string; small?: boolean; disabled?: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Tap {...p} disabled={disabled} accessibilityState={{ disabled: !!disabled }}
      style={[s.go, small && s.goSmall, { backgroundColor: c.btn }, disabled && { opacity: 0.5 }]}>
      <T as="strong" color={c.onBtn} style={s.center}>{label}</T>
    </Tap>
  );
}
export const Link = ({ label, center, onPress }: { label: string; center?: boolean; onPress: () => void }) => (
  <Tap onPress={onPress} style={[s.link, center && { alignSelf: 'center' }]}><T style={{ textDecorationLine: 'underline' }}>{label}</T></Tap>
);

/** A round-ended choice. Selected choices are filled and announced as selected, never shown by colour alone to a screen reader. */
export function Choice({ label, on, wide, grow, onPress }: { label: string; on?: boolean; wide?: boolean; grow?: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Tap onPress={onPress} accessibilityState={on === undefined ? undefined : { selected: on }}
      style={[s.choice, lift, { backgroundColor: on ? c.btn : c.card }, wide && { alignSelf: 'stretch', justifyContent: 'center' }, grow && s.grow]}>
      <T color={on ? c.onBtn : c.ink} style={grow && s.center}>{label}</T>
    </Tap>
  );
}
export function Segments<V extends string | number>({ options, value, onChange }: { options: [V, string][]; value: V; onChange: (v: V) => void }) {
  return <View style={s.segments}>{options.map(([v, label]) => <Choice key={v} label={label} on={v === value} grow onPress={() => onChange(v)} />)}</View>;
}

export function Item({ label, value, middle, onPress }: { label: string; value?: string; middle?: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Tap onPress={onPress} accessibilityLabel={[label, middle, value].filter(Boolean).join(', ')} style={[s.item, lift, { backgroundColor: c.card }]}>
      <T style={{ flexShrink: 1, flexGrow: 1 }}>{label}</T>
      {middle ? <T as="strong">{middle}</T> : null}
      {value ? <T color={c.soft} style={s.itemValue}>{value}</T> : null}
    </Tap>
  );
}

export function Field(p: TextInputProps & { label?: string }) {
  const c = useColors();
  return (
    <View style={{ gap: 6 }}>
      {p.label ? <T>{p.label}</T> : null}
      <TextInput accessibilityLabel={p.label} placeholderTextColor={c.soft} {...p}
        style={[TYPE.body, s.field, { borderColor: c.line, backgroundColor: c.card, color: c.ink }, p.multiline && { minHeight: 130, textAlignVertical: 'top' }]} />
    </View>
  );
}

/** 0 to 10, always in the same order with nothing chosen in advance. */
export function Scale({ value, onChange, low, high }: { value: number | null; onChange: (n: number) => void; low: string; high: string }) {
  const c = useColors();
  return (
    <View style={{ gap: 12 }}>
      <View style={s.scale}>
        {Array.from({ length: 11 }, (_, n) => (
          <Tap key={n} onPress={() => onChange(n)} accessibilityLabel={n === 0 ? `0, ${low}` : n === 10 ? `10, ${high}` : String(n)}
            accessibilityState={{ selected: value === n }}
            style={[s.number, lift, { backgroundColor: value === n ? c.btn : c.card, flexGrow: n === 10 ? 2.3 : 1 }]}>
            <T style={s.numberText} color={value === n ? c.onBtn : c.ink}>{n}</T>
          </Tap>
        ))}
      </View>
      <View style={s.between}>
        <T as="small" style={{ flexShrink: 1 }}>0: {low}</T>
        <T as="small" style={{ flexShrink: 1, textAlign: 'right' }}>10: {high}</T>
      </View>
    </View>
  );
}

export const Round = ({ name, strong, size = 42 }: { name: IconName; strong?: boolean; size?: number }) => {
  const c = useColors();
  return (
    <View style={[s.round, { width: size, height: size, backgroundColor: strong ? c.hot : c.tint }]}>
      <Icon name={name} color={strong ? c.onHot : c.ink} size={size * 0.52} />
    </View>
  );
};

function MessageBar() {
  const c = useColors();
  const { message, undo, clearMessage } = useDiary();
  if (!message) return null;
  return (
    <View accessibilityLiveRegion="polite" role="status" style={[s.message, { backgroundColor: c.btn }]}>
      {message.ok ? <Icon name="tick" color={c.onBtn} /> : null}
      <T as="strong" color={c.onBtn} style={{ flex: 1 }}>{message.text}</T>
      <Tap onPress={message.undo ? undo : clearMessage} style={[s.messageButton, { backgroundColor: c.hot }]}>
        <T as="strong" color={c.onHot}>{message.undo ? 'Undo' : 'OK'}</T>
      </Tap>
    </View>
  );
}

/** Scrolling page. `foot` sits at the bottom, in reach of a thumb. The save message never covers content. */
export function Screen({ children, foot, tab, quiet }: { children: ReactNode; foot?: ReactNode; tab?: boolean; quiet?: boolean }) {
  const c = useColors();
  const focused = useIsFocused();
  const { bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.bg, paddingBottom: tab ? 0 : bottom }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
        <View style={s.column}>{children}</View>
        {foot ? <View style={[s.column, s.foot]}>{foot}</View> : null}
      </ScrollView>
      {focused && !quiet ? <MessageBar /> : null}
    </KeyboardAvoidingView>
  );
}
export const Heading = ({ children, sub }: { children: string; sub?: string }) => (
  <View style={{ gap: 6 }}><T as="h1">{children}</T>{sub ? <T as="small">{sub}</T> : null}</View>
);
export const Stack = ({ children, gap = 10 }: { children: ReactNode; gap?: number }) => <View style={{ gap }}>{children}</View>;
export const Wrap = ({ children }: { children: ReactNode }) => <View style={s.wrap}>{children}</View>;

const s = StyleSheet.create({
  tap: { minHeight: 48, justifyContent: 'center' },
  pressed: { transform: [{ scale: 0.97 }] },
  center: { textAlign: 'center' },
  go: { minHeight: 56, borderRadius: 28, paddingHorizontal: 22, paddingVertical: 10 },
  goSmall: { minHeight: 48, paddingHorizontal: 20 },
  link: { alignSelf: 'flex-start', paddingHorizontal: 6 },
  choice: { borderRadius: 26, paddingHorizontal: 18, paddingVertical: 10, flexDirection: 'row', alignItems: 'center' },
  grow: { flex: 1, justifyContent: 'center', paddingHorizontal: 6 },
  segments: { flexDirection: 'row', gap: 8 },
  item: { minHeight: 58, borderRadius: 26, paddingHorizontal: 20, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  itemValue: { flexShrink: 1, textAlign: 'right' },
  field: { minHeight: 54, borderWidth: 1.5, borderRadius: 24, paddingHorizontal: 20, paddingVertical: 12 },
  scale: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  number: { flexBasis: '20%', minHeight: 66, borderRadius: 28, alignItems: 'center' },
  numberText: { fontSize: 27, lineHeight: 34 },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: 20 },
  round: { borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  message: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 12, marginVertical: 8, borderRadius: 30, padding: 6, paddingLeft: 20, maxWidth: 560 },
  messageButton: { borderRadius: 24, paddingHorizontal: 18 },
  page: { flexGrow: 1, padding: 18, paddingTop: 22, paddingBottom: 28, gap: 18 },
  column: { gap: 18, width: '100%', maxWidth: 560, alignSelf: 'center' },
  foot: { marginTop: 'auto', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
