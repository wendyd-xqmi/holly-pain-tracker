import { createElement } from 'react';
import { View } from 'react-native';
import { hhmm } from '../model/dates';
import { T } from './kit';
import { useColors } from './theme';

export function TimeField({ value, onChange }: { value: number; onChange: (hours: number, minutes: number) => void }) {
  const c = useColors();
  return (
    <View style={{ gap: 6 }}>
      <T>Time</T>
      {createElement('input', {
        type: 'time', 'aria-label': 'Time', value: hhmm(value),
        onChange: (e: { target: { value: string } }) => {
          const [h, m] = e.target.value.split(':').map(Number);
          if (h !== undefined && m !== undefined) onChange(h, m);
        },
        style: { font: 'inherit', fontSize: 17, minHeight: 54, borderRadius: 24, padding: '0 20px', border: `1.5px solid ${c.line}`, background: c.card, color: c.ink },
      })}
    </View>
  );
}
