import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { ALL_PLACES, shapes, sideFor, type Side } from '../model/body';
import type { Places } from '../model/types';
import { Icon } from './icons';
import { Choice, Segments, Stack, T, Tap, Wrap } from './kit';
import { lift, useColors } from './theme';

const CROP = 22; // empty space either side of the figure

export function BodyMap({ value, onChange }: { value: Places; onChange: (p: Places) => void }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  const names = Object.keys(value);
  const [view, setView] = useState<Side | 'list'>(() => sideFor(names));
  const [rating, setRating] = useState<string | null>(null);
  const k = Math.min(1.4, (Math.min(width, 560) - 36) / 156);

  const toggle = (n: string) => {
    const next = { ...value };
    if (n in next) delete next[n];
    else next[n] = null;
    if (rating === n) setRating(null);
    onChange(next);
  };

  return (
    <Stack gap={16}>
      <Segments value={view} onChange={setView} options={[['front', 'Front'], ['back', 'Back'], ['list', 'List']]} />
      {view === 'list' ? (
        <Wrap>{ALL_PLACES.map((n) => <Choice key={n} label={n} on={n in value} onPress={() => toggle(n)} />)}</Wrap>
      ) : (
        <View style={{ alignSelf: 'center', width: 156 * k }}>
          <View style={{ height: 382 * k }}>
            {shapes(view).map(({ name, x, y, w, h, r }) => {
              const on = name in value;
              return (
                <Tap key={`${view}-${name}`} onPress={() => toggle(name)} accessibilityLabel={name} accessibilityState={{ selected: on }}
                  style={[s.part, { left: (x - CROP) * k, top: y * k, width: w * k, height: h * k, minHeight: 0, borderRadius: r * k,
                    backgroundColor: on ? c.hot : c.card, borderColor: on ? c.ink : c.line, borderWidth: on ? 2.5 : 1.2 }]}>
                  {on ? <Icon name="tick" color={c.onHot} size={Math.min(w, h) * k * 0.6} /> : null}
                </Tap>
              );
            })}
          </View>
          <View style={s.sides}>
            <T as="small">{view === 'back' ? 'Your left' : 'Your right'}</T>
            <T as="small">{view === 'back' ? 'Your right' : 'Your left'}</T>
          </View>
        </View>
      )}
      {names.length === 0 ? <T as="small" style={{ textAlign: 'center' }}>Tap each place that hurts.</T> : (
        <Stack>
          <View><T as="h2">How intense in each place?</T><T as="small">Optional. 0 is no pain, 10 is the worst imaginable.</T></View>
          {names.map((n) => {
            const v = value[n] ?? null;
            const open = rating === n;
            return (
              <View key={n} style={[s.place, lift, { backgroundColor: c.card }]}>
                <View style={s.placeRow}>
                  <Tap style={{ flex: 1 }} onPress={() => setRating(open ? null : n)} accessibilityState={{ expanded: open }}
                    accessibilityLabel={`${n}, ${v === null ? 'not rated' : `${v} of 10`}`}>
                    <T><T as="strong">{n}</T>   {v === null ? <T style={{ textDecorationLine: 'underline' }}>Rate</T> : `${v} of 10`}</T>
                  </Tap>
                  <Tap onPress={() => toggle(n)} accessibilityLabel={`Remove ${n}`} style={s.remove}><Icon name="close" color={c.soft} /></Tap>
                </View>
                {open ? (
                  <View style={s.pad}>
                    {Array.from({ length: 11 }, (_, x) => (
                      <Tap key={x} accessibilityLabel={`${n}, ${x} of 10`} accessibilityState={{ selected: v === x }}
                        onPress={() => { onChange({ ...value, [n]: v === x ? null : x }); setRating(null); }}
                        style={[s.key, { backgroundColor: v === x ? c.btn : c.bg }]}>
                        <T color={v === x ? c.onBtn : c.ink}>{x}</T>
                      </Tap>
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}

/** Small picture of where it hurt, for cards. */
export function MiniBody({ places, height }: { places?: Places; height: number }) {
  const c = useColors();
  const names = Object.keys(places ?? {});
  const k = height / 380;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={names.length ? `Hurts at ${names.join(', ')}` : 'No places marked'} style={{ width: 156 * k, height }}>
      {shapes(sideFor(names)).map(({ name, x, y, w, h, r }) => (
        <View key={name} style={{ position: 'absolute', left: (x - CROP) * k, top: y * k, width: w * k, height: h * k, borderRadius: r * k, backgroundColor: names.includes(name) ? c.hot : c.figure }} />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  part: { position: 'absolute', alignItems: 'center' },
  sides: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -18, marginHorizontal: -26 },
  place: { borderRadius: 26, paddingLeft: 20, paddingRight: 6, paddingVertical: 4 },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  remove: { width: 48, alignItems: 'center' },
  pad: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingRight: 14, paddingBottom: 12 },
  key: { flexBasis: '14%', flexGrow: 1, borderRadius: 18, alignItems: 'center' },
});
