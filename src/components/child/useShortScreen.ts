import { useWindowDimensions } from 'react-native';

/** Small phones, and bigger phones with large text: less room for pictures. */
export function isShortScreen(height: number, fontScale: number): boolean {
  return height / Math.max(1, fontScale) < 760;
}

export function useShortScreen(): boolean {
  const { height, fontScale } = useWindowDimensions();
  return isShortScreen(height, fontScale);
}
