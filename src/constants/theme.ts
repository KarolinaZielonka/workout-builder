export const Colors = {
  background: '#050506',
  card: '#1A1A1D',
  cardRaised: '#26262B',
  border: '#2C2C31',
  text: '#FFFFFF',
  textDim: '#8E8E93',
  onAccent: '#0A0A0A',
  danger: '#E5484D',
  bodyFill: '#2E2E34',
  bodyBorder: '#45454D',
  scrim: 'rgba(0, 0, 0, 0.6)',
} as const;

export const Accents = {
  pink: { accent: '#F7C6D9', accentDim: '#8C5F74' },
  coral: { accent: '#FFC2A8', accentDim: '#9A6450' },
  yellow: { accent: '#F5E3A1', accentDim: '#8F7F45' },
  green: { accent: '#C5EBB0', accentDim: '#5F8A4E' },
  turquoise: { accent: '#A8E6DC', accentDim: '#4A857C' },
  blue: { accent: '#B3D9FF', accentDim: '#4F7699' },
  purple: { accent: '#D3C4FA', accentDim: '#73629E' },
  silver: { accent: '#E8E8ED', accentDim: '#7C7C85' },
} as const;

export type AccentId = keyof typeof Accents;

export const ACCENT_IDS = Object.keys(Accents) as AccentId[];

export const DEFAULT_ACCENT: AccentId = 'pink';

export function isAccentId(value: string | null): value is AccentId {
  return value !== null && value in Accents;
}

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radius = {
  card: 28,
  pill: 999,
} as const;
