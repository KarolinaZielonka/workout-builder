import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Body, { type ExtendedBodyPart, type Slug } from 'react-native-body-highlighter';

import { Colors, Spacing } from '@/constants/theme';

export type Figure = 'female' | 'male';

type Props = {
  primary: Slug[];
  secondary?: Slug[];
  figure: Figure;
  onPress?: (slug: Slug) => void;
  maxScale?: number;
};

const FIGURE_WIDTH = 200;

export function BodyMap({ primary, secondary = [], figure, onPress, maxScale = 0.9 }: Props) {
  const { width } = useWindowDimensions();
  const available = width - Spacing.md * 4 - Spacing.sm;
  const scale = Math.min(maxScale, available / (FIGURE_WIDTH * 2));

  const data: ExtendedBodyPart[] = [
    ...secondary.map((slug) => ({ slug, color: Colors.accentDim })),
    ...primary.map((slug) => ({ slug, color: Colors.accent })),
  ];

  const handlePress = onPress
    ? (part: ExtendedBodyPart) => {
        if (part.slug) onPress(part.slug);
      }
    : undefined;

  return (
    <View style={styles.row}>
      {(['front', 'back'] as const).map((side) => (
        <Body
          key={side}
          data={data}
          side={side}
          gender={figure}
          scale={scale}
          border={Colors.bodyBorder}
          defaultFill={Colors.bodyFill}
          onBodyPartPress={handlePress}
        />
      ))}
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
