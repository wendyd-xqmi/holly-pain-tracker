import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { lastDays, shortDate } from '../model/dates';
import type { Entry, Treatment } from '../model/types';
import { T } from './kit';
import { font, useColors } from './theme';

const H = 230, LEFT = 26, BOTTOM = 26, TOP = 48, RIGHT = 10;

export function TrendChart({ entries, treatments, today, days }: { entries: Entry[]; treatments: Treatment[]; today: string; days: number }) {
  const c = useColors();
  const [W, setW] = useState(0);
  const keys = lastDays(today, days);
  const daily = new Map(entries.filter((e) => e.kind === 'day').map((e) => [e.day, e]));
  const x = (i: number) => LEFT + (i / (days - 1)) * (W - LEFT - RIGHT);
  const y = (v: number) => TOP + ((10 - v) / 10) * (H - TOP - BOTTOM);
  const logged = keys.filter((k) => daily.has(k)).length;

  const series = ([
    { key: 'intensity', color: c.ink, width: 1.8, dash: '5 4', fill: c.bg, r: 4.5, opacity: 0.75 },
    { key: 'affected', color: c.mark, width: 3.2, dash: undefined, fill: c.mark, r: 3.6, opacity: 1 },
  ] as const).map((s) => {
    const points = keys.map((k, i) => ({ i, v: daily.get(k)?.[s.key] }));
    // A missing day lifts the pen, so a gap is never drawn as zero or joined up.
    let d = '', down = false;
    for (const p of points) {
      if (p.v === undefined) { down = false; continue; }
      d += `${down ? 'L' : 'M'}${x(p.i).toFixed(1)} ${y(p.v).toFixed(1)}`;
      down = true;
    }
    const alone = (i: number) => points[i - 1]?.v === undefined && points[i + 1]?.v === undefined;
    return { ...s, d, dots: points.filter((p) => p.v !== undefined && (days <= 30 || alone(p.i))) };
  });

  return (
    <View style={{ gap: 12 }}>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: H }} accessible accessibilityRole="image"
        accessibilityLabel={`Chart of how much pain affected your day, and pain intensity, over ${days} days. ${logged} days logged. Gaps are days not logged.`}>
        {W > 0 ? (
          <Svg width={W} height={H}>
            {[0, 5, 10].map((v) => (
              <G key={v}>
                <Line x1={LEFT} x2={W} y1={y(v)} y2={y(v)} stroke={c.line} strokeWidth={0.7} />
                <SvgText x={0} y={y(v) + 4} fontSize={13} fontFamily={font.regular} fill={c.ink}>{v}</SvgText>
              </G>
            ))}
            {treatments.map((t, j) => {
              const i = keys.indexOf(t.startDay);
              if (i < 0) return null;
              const X = x(i), end = X > W * 0.55;
              return (
                <G key={t.name}>
                  <Line x1={X} x2={X} y1={TOP - 8 - j * 17} y2={y(0)} stroke={c.ink} strokeDasharray="2 4" />
                  <SvgText x={X} y={TOP - 12 - j * 17} fontSize={13} fontFamily={font.regular} fill={c.ink} textAnchor={end ? 'end' : 'start'}>{`${t.name.split(',')[0]} started`}</SvgText>
                </G>
              );
            })}
            {series.map((s) => (
              <G key={s.key} opacity={s.opacity}>
                {s.d ? <Path d={s.d} fill="none" stroke={s.color} strokeWidth={s.width} strokeDasharray={s.dash} strokeLinejoin="round" /> : null}
                {s.dots.map((p) => <Circle key={p.i} cx={x(p.i)} cy={y(p.v!)} r={s.r} fill={s.fill} stroke={s.color} />)}
              </G>
            ))}
            <SvgText x={LEFT} y={H - 4} fontSize={13} fontFamily={font.regular} fill={c.ink}>{shortDate(keys[0]!)}</SvgText>
            <SvgText x={W} y={H - 4} fontSize={13} fontFamily={font.regular} fill={c.ink} textAnchor="end">Today</SvgText>
          </Svg>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 6 }}>
        {[series[1]!, series[0]!].map((s) => (
          <View key={s.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Svg width={38} height={14}><Path d="M1 7h36" stroke={s.color} strokeWidth={s.width} strokeDasharray={s.dash} /><Circle cx={19} cy={7} r={s.r} fill={s.fill} stroke={s.color} /></Svg>
            <T as="small">{s.key === 'affected' ? 'How much pain affected your day' : 'Pain intensity'}</T>
          </View>
        ))}
      </View>
    </View>
  );
}
