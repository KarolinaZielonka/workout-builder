import { useWindowDimensions } from 'react-native';
import type { Slug } from 'react-native-body-highlighter';

import { Spacing } from '@/constants/theme';

export type Figure = 'female' | 'male';

export type BodyMapProps = {
  primary: Slug[];
  secondary?: Slug[];
  figure: Figure;
  onPress?: (slug: Slug) => void;
  maxScale?: number;
};

export const FIGURE_WIDTH = 200;
export const FIGURE_HEIGHT = 400;
export const SIDES = ['front', 'back'] as const;

export function useFigureScale(maxScale: number): number {
  const { width } = useWindowDimensions();
  const available = width - Spacing.md * 4 - Spacing.sm;
  return Math.min(maxScale, available / (FIGURE_WIDTH * 2));
}
