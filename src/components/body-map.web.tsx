import { StyleSheet, View } from 'react-native';
import type { BodyPart, Slug } from 'react-native-body-highlighter';
import { bodyBack } from 'react-native-body-highlighter/dist/assets/bodyBack';
import { bodyFemaleBack } from 'react-native-body-highlighter/dist/assets/bodyFemaleBack';
import { bodyFemaleFront } from 'react-native-body-highlighter/dist/assets/bodyFemaleFront';
import { bodyFront } from 'react-native-body-highlighter/dist/assets/bodyFront';

import {
  FIGURE_HEIGHT,
  FIGURE_WIDTH,
  SIDES,
  useFigureScale,
  type BodyMapProps,
  type Figure,
} from '@/components/body-map-layout';
import { Colors, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { useLanguage } from '@/lib/language';

type Side = (typeof SIDES)[number];

const DRAWINGS: Record<Figure, Record<Side, { viewBox: string; parts: BodyPart[] }>> = {
  female: {
    front: { viewBox: '-50 -40 734 1538', parts: bodyFemaleFront },
    back: { viewBox: '756 0 774 1448', parts: bodyFemaleBack },
  },
  male: {
    front: { viewBox: '0 0 724 1448', parts: bodyFront },
    back: { viewBox: '724 0 724 1448', parts: bodyBack },
  },
};

// react-native-svg leaks native-only props onto DOM nodes on web, so the web build draws the same paths with plain SVG.
export function BodyMap({
  primary,
  secondary = [],
  figure,
  onPress,
  maxScale = 0.9,
}: BodyMapProps) {
  const { t } = useLanguage();
  const { accent, accentDim } = useAccent();
  const scale = useFigureScale(maxScale);

  const fillFor = (slug: Slug | undefined) => {
    if (slug && primary.includes(slug)) return accent;
    if (slug && secondary.includes(slug)) return accentDim;
    return Colors.bodyFill;
  };

  return (
    <View style={styles.row}>
      {SIDES.map((side) => {
        const { viewBox, parts } = DRAWINGS[figure][side];
        return (
          <svg
            key={side}
            role="img"
            aria-label={t.body(side)}
            viewBox={viewBox}
            width={FIGURE_WIDTH * scale}
            height={FIGURE_HEIGHT * scale}>
            {parts.map((part) => {
              const { slug } = part;
              const paths = [
                ...(part.path?.common ?? []),
                ...(part.path?.left ?? []),
                ...(part.path?.right ?? []),
              ];
              return paths.map((d) => (
                <path
                  key={d}
                  d={d}
                  fill={fillFor(slug)}
                  onClick={onPress && slug ? () => onPress(slug) : undefined}
                  style={onPress ? { cursor: 'pointer' } : undefined}
                />
              ));
            })}
          </svg>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
});
