import { useColorScheme } from 'react-native';

const light = {
  bg: '#fafaf9', ink: '#121716', card: '#ffffff', soft: '#5c615f', line: '#8f9492', hair: '#e3e3e1',
  tint: '#ffe5da', hot: '#f96b35', onHot: '#121716', mark: '#dd4f17', btn: '#121716', onBtn: '#ffffff', figure: '#e6e6e3',
};
const dark: typeof light = {
  bg: '#121414', ink: '#f4f4f2', card: '#202423', soft: '#adb2b0', line: '#7b8280', hair: '#343a38',
  tint: '#4b2618', hot: '#f96b35', onHot: '#121716', mark: '#ff8a5c', btn: '#f4f4f2', onBtn: '#121716', figure: '#3b4240',
};
export type Colors = typeof light;
/** The report always looks like paper, so it uses the light colours in dark mode too. */
export const paper = light;
export const useColors = (): Colors => (useColorScheme() === 'dark' ? dark : light);

export const font = { regular: 'Outfit_400Regular', medium: 'Outfit_500Medium', bold: 'Outfit_600SemiBold' };
export const lift = { boxShadow: '0 4px 18px rgba(18, 23, 22, 0.07)' } as const;
