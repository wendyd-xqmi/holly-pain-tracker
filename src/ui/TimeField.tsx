import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { clock } from '../model/dates';
import { Item } from './kit';

/** Opens Android's own time picker. */
export const TimeField = ({ value, onChange }: { value: number; onChange: (hours: number, minutes: number) => void }) => (
  <Item label="Time" middle={clock(value)} value="Change"
    onPress={() => DateTimePickerAndroid.open({ value: new Date(value), mode: 'time', onValueChange: (_, d) => onChange(d.getHours(), d.getMinutes()) })} />
);
