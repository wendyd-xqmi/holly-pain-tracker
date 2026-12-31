import Svg, { Circle, Path, Rect } from 'react-native-svg';

const ICONS = {
  plus: <Path d="M12 5v14M5 12h14" />,
  pulse: <Path d="M3 12h4l3-8 4 16 3-8h4" />,
  today: <Path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM9.5 16h5" />,
  diary: <><Rect x={4} y={5} width={16} height={15} rx={3} /><Path d="M4 10h16M8 3v4M16 3v4" /></>,
  report: <Path d="M4 4v16h16M8 15l3-4 3 2 5-6" />,
  settings: <><Path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><Circle cx={16} cy={7} r={3} /><Circle cx={8} cy={17} r={3} /></>,
  tick: <Path d="M5 12.5l4.5 4.5L19 7.5" />,
  close: <Path d="M7 7l10 10M17 7L7 17" />,
  left: <Path d="M14.5 6l-6 6 6 6" />,
  right: <Path d="M9.5 6l6 6-6 6" />,
  clock: <><Circle cx={12} cy={12} r={8} /><Path d="M12 8v4l3 2" /></>,
  Morning: <Path d="M2.5 17.5h19M7 21h10M7.5 17.5a4.5 4.5 0 0 1 9 0M12 10V6.5M16.9 12.4l2.3-2.3M7.1 12.4l-2.3-2.3" />,
  'Middle of the day': <><Circle cx={12} cy={12} r={4} /><Path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" /></>,
  'Evening and night': <Path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z" />,
};
export type IconName = keyof typeof ICONS;

/** Decorative: whatever holds the icon carries the label. */
export const Icon = ({ name, color, size = 22 }: { name: IconName; color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    {ICONS[name]}
  </Svg>
);
