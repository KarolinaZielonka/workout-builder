import { StyleSheet } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Colors } from '@/constants/theme';

export function GlowBackground() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <RadialGradient id="glowTop" cx="88%" cy="6%" rx="85%" ry="42%" gradientUnits="objectBoundingBox">
          <Stop offset="0" stopColor={Colors.accent} stopOpacity={0.6} />
          <Stop offset="1" stopColor={Colors.accent} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="glowSide" cx="0%" cy="46%" rx="75%" ry="34%" gradientUnits="objectBoundingBox">
          <Stop offset="0" stopColor={Colors.accentDim} stopOpacity={0.55} />
          <Stop offset="1" stopColor={Colors.accentDim} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#glowTop)" />
      <Rect width="100%" height="100%" fill="url(#glowSide)" />
    </Svg>
  );
}
